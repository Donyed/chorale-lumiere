import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DateField } from '@/components/DateField';
import { Icon } from '@/components/Icon';
import { MemberPicker } from '@/components/MemberPicker';
import { Avatar, Button, Card, Choice, Empty, H, Input, Screen, T, Tag } from '@/components/ui';
import { academyStatus } from '@/data/academy';
import { addDays, daysBetween, fmtDate, todayIso } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { displayName, MEMBERS, memberById } from '@/data/members';
import { ROLES } from '@/data/organisation';
import { actions, FollowUp, lastEvaluation, State } from '@/data/store';
import { colors } from '@/theme/tokens';

const KINDS: FollowUp['kind'][] = ['Appel', 'Visite', 'Entretien', 'Prière', 'Message'];

/** Raisons de suivre un membre en priorité (calculées à partir des données saisies). */
function reasons(s: State, memberId: string) {
  const out: string[] = [];
  const today = todayIso();
  const last = s.followups.filter((f) => f.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date))[0];
  if (!last) out.push('Jamais contacté');
  else if (daysBetween(last.date, today) > 30) out.push(`Pas de contact depuis ${daysBetween(last.date, today)} jours`);
  const marked = Object.entries(s.marks).filter(([, m]) => m[memberId]).sort(([a], [b]) => b.slice(2).localeCompare(a.slice(2))).slice(0, 4);
  const abs = marked.filter(([, m]) => m[memberId] === 'absent').length;
  if (abs >= 2) out.push(`${abs} absences sur les 4 dernières séances`);
  const ev = lastEvaluation(s, memberId);
  if (!ev) out.push('Grille jamais évaluée');
  else if (daysBetween(ev.date, today) > 35) out.push('Grille à réévaluer');
  if (!academyStatus(s.academy[memberId] ?? {}).total) out.push('Academy pas commencée');
  return out;
}

export default function Comite() {
  const { member: me, state: s, isComite } = useMe();
  const [adding, setAdding] = useState(false);
  const [memberId, setMemberId] = useState<string | undefined>();
  const [kind, setKind] = useState<FollowUp['kind']>('Appel');
  const [note, setNote] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [nextDate, setNextDate] = useState<string | undefined>();
  const [view, setView] = useState<'priorites' | 'groupe' | 'journal'>('priorites');
  const today = todayIso();

  if (!isComite) {
    return (
      <Screen title="Comité de suivi" subtitle="Espace confidentiel">
        <Empty icon="target" title="Espace réservé au comité" text={`Accessible aux rôles : ${ROLES.filter((r) => r.comite).map((r) => r.title).join(', ')}, et aux membres de la commission « Comité de suivi ».`} action="Voir le rôle du comité" onAction={() => router.push('/commission/comite-suivi')} />
      </Screen>
    );
  }

  const contacted30 = new Set(s.followups.filter((f) => daysBetween(f.date, today) <= 30).map((f) => f.memberId)).size;
  const evaluated30 = new Set(s.evaluations.filter((e) => daysBetween(e.date, today) <= 30).map((e) => e.memberId)).size;
  const todo = s.followups.filter((f) => !f.done && f.nextAction && f.nextDate && f.nextDate <= addDays(today, 7)).sort((a, b) => (a.nextDate ?? '').localeCompare(b.nextDate ?? ''));
  const late = todo.filter((f) => (f.nextDate ?? '') < today).length;
  const priority = MEMBERS.map((m) => ({ m, r: reasons(s, m.id) })).filter((x) => x.r.length).sort((a, b) => b.r.length - a.r.length);
  const group = MEMBERS.filter((m) => s.profiles[m.id]?.followerId === me.id);

  const save = () => {
    if (!memberId) return;
    actions.addFollowUp({ memberId, date: today, kind, by: me.id, note: note.trim(), nextAction: nextAction.trim() || undefined, nextDate });
    setAdding(false);
    setNote('');
    setNextAction('');
    setNextDate(undefined);
    setMemberId(undefined);
  };

  return (
    <Screen title="Comité de suivi" subtitle="Connais bien chacune de tes brebis — Pr 27.23">
      <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="target" size={18} color={colors.gold} />
          <T weight="bold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1, flex: 1 }}>ESPACE CONFIDENTIEL DU COMITÉ</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Kpi value={`${contacted30}/${MEMBERS.length}`} label="contactés en 30 j" />
          <Kpi value={`${evaluated30}/${MEMBERS.length}`} label="grilles évaluées" />
          <Kpi value={`${late}`} label="actions en retard" warn={late > 0} />
        </View>
        <T style={{ color: colors.onNight, fontSize: 12 }}>Ce qui est noté ici reste au comité.</T>
      </Card>

      {adding ? (
        <Card>
          <H size={17}>Noter un contact</H>
          <MemberPicker label="Membre" value={memberId} onChange={setMemberId} />
          <Choice options={KINDS.map((k) => ({ key: k, label: k }))} value={kind} onChange={setKind} color={colors.ember} />
          <Input label="Ce qui s’est dit" value={note} onChangeText={setNote} placeholder="Nouvelles, sujets de prière, difficultés…" multiline />
          <Input label="Prochaine action" value={nextAction} onChangeText={setNextAction} placeholder="Ex. : visite à domicile, appel du chef de pupitre…" />
          <DateField label="Pour quand" value={nextDate} onChange={setNextDate} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setAdding(false)} />
            <Button label="Enregistrer" style={{ flex: 1 }} disabled={!memberId || !note.trim()} onPress={save} />
          </View>
        </Card>
      ) : (
        <Button label="Noter un contact" icon="plus" onPress={() => setAdding(true)} />
      )}

      {todo.length ? (
        <Card>
          <H size={17}>Actions de la semaine</H>
          {todo.map((f) => {
            const m = memberById(f.memberId)!;
            const isLate = (f.nextDate ?? '') < today;
            return (
              <Pressable key={f.id} accessibilityRole="checkbox" accessibilityState={{ checked: !!f.done }} onPress={() => actions.toggleFollowUp(f.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.check} />
                <View style={{ flex: 1 }}>
                  <T weight="semibold" style={{ fontSize: 14 }}>{f.nextAction}</T>
                  <T style={{ fontSize: 12, color: isLate ? colors.alert : colors.muted }}>{m.name} · {isLate ? 'en retard depuis le ' : 'le '}{fmtDate(f.nextDate!)}</T>
                </View>
              </Pressable>
            );
          })}
        </Card>
      ) : null}

      <Choice options={[{ key: 'priorites', label: `À suivre (${priority.length})` }, { key: 'groupe', label: `Mon groupe (${group.length})` }, { key: 'journal', label: `Journal (${s.followups.length})` }]} value={view} onChange={(k) => setView(k as typeof view)} />

      {view === 'priorites' ? (
        priority.map(({ m, r }) => (
          <Card key={m.id} onPress={() => router.push(`/membre/${m.id}`)} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar initials={m.initials} color={m.color} size={36} />
              <T weight="semibold" style={{ flex: 1 }}>{displayName(m)}</T>
              <Tag label={`${r.length} signal${r.length > 1 ? 'aux' : ''}`} tone={r.length >= 3 ? 'alert' : 'warn'} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{r.map((x) => <Tag key={x} label={x} tone="chip" />)}</View>
            {s.profiles[m.id]?.followerId ? <T style={{ fontSize: 12, color: colors.muted }}>Suivi par {memberById(s.profiles[m.id]?.followerId)?.name}</T> : null}
          </Card>
        ))
      ) : view === 'groupe' ? (
        <>
          <MemberPicker onChange={(x) => x && actions.setProfile(x, { followerId: me.id })} placeholder="Ajouter un membre à mon groupe de suivi" />
          {group.map((m) => {
            const last = s.followups.filter((f) => f.memberId === m.id).sort((a, b) => b.date.localeCompare(a.date))[0];
            return (
              <Card key={m.id} onPress={() => router.push(`/membre/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Avatar initials={m.initials} color={m.color} size={36} />
                <View style={{ flex: 1 }}>
                  <T weight="semibold">{displayName(m)}</T>
                  <T style={{ fontSize: 12, color: colors.muted }}>{last ? `Dernier contact : ${last.kind.toLowerCase()} le ${fmtDate(last.date)}` : 'Pas encore contacté'}</T>
                </View>
                <Icon name="chevron" size={18} color={colors.muted} />
              </Card>
            );
          })}
          {!group.length ? <T style={{ color: colors.muted, fontSize: 13 }}>Chaque membre du comité suit un petit groupe de 5 à 7 membres.</T> : null}
        </>
      ) : s.followups.length ? (
        s.followups.map((f) => {
          const m = memberById(f.memberId)!;
          return (
            <Card key={f.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Avatar initials={m.initials} color={m.color} size={28} />
                <T weight="semibold" style={{ flex: 1 }}>{m.name}</T>
                <Tag label={f.kind} tone="ember" />
              </View>
              <T style={{ fontSize: 12, color: colors.muted }}>{fmtDate(f.date, { year: true })} · par {memberById(f.by)?.name}</T>
              <T style={{ color: colors.inkSoft, lineHeight: 21 }}>{f.note}</T>
              {f.nextAction ? <T style={{ fontSize: 13 }}><T weight="semibold" style={{ fontSize: 13 }}>Prochaine action : </T>{f.nextAction}{f.nextDate ? ` (${fmtDate(f.nextDate)})` : ''}{f.done ? ' ✓' : ''}</T> : null}
            </Card>
          );
        })
      ) : (
        <Empty icon="chat" title="Aucun contact noté" text="Chaque appel, visite ou entretien est noté ici avec la prochaine action." />
      )}
    </Screen>
  );
}

function Kpi({ value, label, warn }: { value: string; label: string; warn?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.nightSoft, borderRadius: 14, padding: 10 }}>
      <T weight="display" style={{ fontSize: 20, color: warn ? colors.flame : '#FFFFFF' }}>{value}</T>
      <T style={{ fontSize: 11, color: colors.onNight }}>{label}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  check: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: colors.lineStrong },
});
