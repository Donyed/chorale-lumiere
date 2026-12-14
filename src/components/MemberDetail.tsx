import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Radar, Ring, Spark } from '@/components/charts';
import { Icon } from '@/components/Icon';
import { MemberPicker } from '@/components/MemberPicker';
import { Avatar, Button, Card, Choice, Empty, H, Input, Progress, Stars, T, Tag } from '@/components/ui';
import { academyStatus, TOTAL_LESSONS } from '@/data/academy';
import { fmtDate, todayIso } from '@/data/calendar';
import { SECTIONS } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { lumiereIndex } from '@/data/indices';
import { displayName, Member, memberById } from '@/data/members';
import { commissionById, COMMISSIONS, roleById, ROLES } from '@/data/organisation';
import { actions, attendanceOf, Grid, GRID_LABELS, gridAverage, lastEvaluation, Mark, MARKS, Section } from '@/data/store';
import { colors, formatUsd } from '@/theme/tokens';

const SHORT: Record<keyof Grid, string> = { priere: 'Prière', vocal: 'Voix', instrumental: 'Instrument', meditation: 'Parole', programme: 'Programme', service: 'Service' };
const EMPTY_GRID: Grid = { priere: 3, vocal: 3, instrumental: 3, meditation: 3, programme: 3, service: 3 };

/** Les critères de la grille qui s'appliquent : la voix pour les chantres, l'instrument pour les musiciens. */
const gridKeys = (section?: Section) => (Object.keys(GRID_LABELS) as (keyof Grid)[]).filter((k) => (section === 'M' ? k !== 'vocal' : k !== 'instrumental'));

/** Fiche de suivi d'un membre : identité, rôle, présence, grille, Academy, cotisations, et (comité) contacts. */
export function MemberDetail({ member }: { member: Member }) {
  const { member: me, state: s, isComite } = useMe();
  const profile = s.profiles[member.id] ?? {};
  const role = roleById(profile.roleId ?? member.defaultRole);
  const commission = commissionById(profile.commissionId);
  const mentor = memberById(profile.mentorId);
  const follower = memberById(profile.followerId);
  const [editing, setEditing] = useState(false);
  const [grid, setGrid] = useState<Grid>(lastEvaluation(s, member.id)?.grid ?? EMPTY_GRID);
  const [note, setNote] = useState('');
  const [assign, setAssign] = useState(false);

  const att = attendanceOf(s, member.id);
  const evals = s.evaluations.filter((e) => e.memberId === member.id).sort((a, b) => a.date.localeCompare(b.date));
  const last = evals[evals.length - 1];
  const keys = gridKeys(profile.section);
  const aca = academyStatus(s.academy[member.id] ?? {});
  const paid = s.transactions.filter((t) => t.memberId === member.id && t.kind === 'in').reduce((n, t) => n + t.amount, 0);
  const contacts = s.followups.filter((f) => f.memberId === member.id);
  const canSee = isComite || me.id === member.id;

  const index = lumiereIndex(s, member.id);

  const saveEval = () => {
    actions.addEvaluation({ memberId: member.id, date: todayIso(), grid, by: me.id, note: note.trim() || undefined });
    setEditing(false);
    setNote('');
  };

  return (
    <>
      <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar initials={member.initials} color={member.color} size={64} ring={colors.gold} />
          <View style={{ flex: 1, gap: 4 }}>
            <H size={21} color="#FFFFFF">{displayName(member)}</H>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Tag label={role.title} tone="gold" />
              {profile.section ? <Tag label={SECTIONS.find((x) => x.id === profile.section)!.label} tone="ember" /> : null}
              {commission ? <Tag label={commission.name} tone="info" /> : null}
            </View>
            {profile.birthday ? <T style={{ color: colors.onNight, fontSize: 12 }}>Anniversaire : {profile.birthday}</T> : null}
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.nightSoft, borderRadius: 16, padding: 12 }}>
          <Ring value={(index ?? 0) / 100} size={64} label={index == null ? '—' : `${index}`} />
          <View style={{ flex: 1, gap: 2 }}>
            <T weight="bold" style={{ color: '#FFFFFF' }}>Indice Lumière</T>
            <T style={{ color: colors.onNight, fontSize: 12, lineHeight: 17 }}>{index == null ? 'Se calcule dès les premières présences, évaluations ou leçons.' : 'Moyenne de la présence, de la grille de suivi et de l’Academy, sur 100.'}</T>
          </View>
          {evals.length > 1 ? <Spark values={evals.map((e) => gridAverage(e.grid, profile.section))} color={colors.gold} width={70} height={26} /> : null}
        </View>
      </Card>

      <Card>
        <T weight="bold" style={{ color: colors.ember, fontSize: 12, letterSpacing: 1 }}>SON RÔLE · {role.title.toUpperCase()}</T>
        {role.quoi.map((q) => <T key={q} style={{ fontSize: 14, color: colors.inkSoft }}>• {q}</T>)}
        <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
          <T style={{ fontSize: 12, color: colors.muted }}>Mentor Academy : {mentor ? mentor.name : '—'}</T>
          {isComite ? <T style={{ fontSize: 12, color: colors.muted }}>Suivi par : {follower ? follower.name : '—'}</T> : null}
        </View>
        {isComite ? (
          assign ? (
            <View style={{ gap: 10 }}>
              <T weight="semibold" style={styles.label}>Rôle</T>
              <Choice options={ROLES.map((r) => ({ key: r.id, label: r.title }))} value={role.id} onChange={(k) => actions.setProfile(member.id, { roleId: k })} />
              <T weight="semibold" style={styles.label}>Pupitre</T>
              <Choice options={SECTIONS.map((x) => ({ key: x.id as Section, label: x.label }))} value={profile.section} onChange={(k) => actions.setProfile(member.id, { section: k })} />
              <T weight="semibold" style={styles.label}>Commission</T>
              <Choice options={COMMISSIONS.map((c) => ({ key: c.id, label: c.name }))} value={profile.commissionId} onChange={(k) => actions.setProfile(member.id, { commissionId: k })} />
              <MemberPicker label="Mentor Academy" value={profile.mentorId} allowNone onChange={(id) => actions.setProfile(member.id, { mentorId: id })} />
              <MemberPicker label="Membre du comité qui le suit" value={profile.followerId} allowNone onChange={(id) => actions.setProfile(member.id, { followerId: id })} />
              <Button label="Terminé" variant="outline" onPress={() => setAssign(false)} />
            </View>
          ) : (
            <Button label="Attribuer rôle, pupitre, commission…" variant="outline" height={42} onPress={() => setAssign(true)} />
          )
        ) : null}
      </Card>

      <Card>
        <H size={17}>Fréquence & ponctualité</H>
        {att.total ? (
          <>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Metric label="Présence" value={att.rate} />
              <Metric label="Ponctualité" value={att.punctuality} />
            </View>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(Object.keys(MARKS) as Mark[]).map((k) => (
                <View key={k} style={[styles.count, { backgroundColor: MARKS[k].soft }]}>
                  <T weight="display" style={{ fontSize: 18, color: MARKS[k].color }}>{att.counts[k]}</T>
                  <T weight="medium" style={{ fontSize: 10, color: MARKS[k].color }} numberOfLines={1}>{MARKS[k].label}</T>
                </View>
              ))}
            </View>
            <T style={{ fontSize: 12, color: colors.muted }}>Sur {att.total} séance{att.total > 1 ? 's' : ''} pointée{att.total > 1 ? 's' : ''}. À distance compte comme présent.</T>
          </>
        ) : (
          <T style={{ color: colors.muted, fontSize: 14 }}>Aucune séance pointée pour le moment.</T>
        )}
      </Card>

      {canSee ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <H size={17} style={{ flex: 1 }}>Grille de suivi</H>
            {isComite && !editing ? <Button label="Évaluer" variant="outline" height={38} onPress={() => setEditing(true)} /> : null}
          </View>
          {editing ? (
            <View style={{ gap: 10 }}>
              {keys.map((k) => <Stars key={k} label={GRID_LABELS[k]} value={grid[k]} onChange={(v) => setGrid({ ...grid, [k]: v })} />)}
              <Input label="Observation (facultatif)" value={note} onChangeText={setNote} multiline placeholder="Progrès remarqués, encouragement, sujet de prière…" />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setEditing(false)} />
                <Button label="Enregistrer" style={{ flex: 1 }} onPress={saveEval} />
              </View>
            </View>
          ) : last ? (
            <>
              <View style={{ alignItems: 'center' }}>
                <Radar axes={keys.map((k) => SHORT[k])} values={keys.map((k) => last.grid[k])} compare={evals.length > 1 ? keys.map((k) => evals[evals.length - 2].grid[k]) : undefined} labels={[`Le ${fmtDate(last.date)}`, evals.length > 1 ? `Le ${fmtDate(evals[evals.length - 2].date)}` : '']} />
              </View>
              {keys.map((k) => (
                <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <T style={{ flex: 1, fontSize: 14 }}>{GRID_LABELS[k]}</T>
                  <T weight="bold" style={{ fontSize: 14 }}>{last.grid[k]}/5</T>
                </View>
              ))}
              <T style={{ fontSize: 12, color: colors.muted }}>Évalué le {fmtDate(last.date, { year: true })} par {memberById(last.by)?.name ?? '—'}{last.note ? ` · « ${last.note} »` : ''}</T>
            </>
          ) : (
            <T style={{ color: colors.muted, fontSize: 14 }}>Pas encore évalué. {isComite ? 'Le comité évalue chaque membre une fois par mois.' : ''}</T>
          )}
        </Card>
      ) : null}

      <Card onPress={() => router.push('/academy')}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H size={17} style={{ flex: 1 }}>Lumière Academy</H>
          <Tag label={aca.current.level} tone="ember" />
        </View>
        <Progress value={aca.ratio} color={aca.current.color} />
        <T style={{ fontSize: 13, color: colors.muted }}>{aca.total} leçon{aca.total > 1 ? 's' : ''} sur {TOTAL_LESSONS}{aca.next ? ` · prochaine : « ${aca.next.title} »` : ''}</T>
      </Card>

      {canSee ? (
        <Card>
          <H size={17}>Cotisations</H>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <T weight="display" style={{ fontSize: 26 }}>{formatUsd(paid)}</T>
            <T style={{ color: colors.muted, fontSize: 13 }}>versés · {s.monthlyDue ? Math.floor(paid / s.monthlyDue) : 0} mois couverts ({formatUsd(s.monthlyDue)}/mois)</T>
          </View>
          {s.transactions.filter((t) => t.memberId === member.id).slice(0, 5).map((t) => (
            <View key={t.id} style={{ flexDirection: 'row' }}>
              <T style={{ flex: 1, fontSize: 13 }}>{fmtDate(t.date)} · {t.label}</T>
              <T weight="semibold" style={{ fontSize: 13 }}>{formatUsd(t.amount)}</T>
            </View>
          ))}
        </Card>
      ) : null}

      {isComite ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="target" size={16} color={colors.ember} />
            <H size={17} style={{ flex: 1 }}>Contacts du comité</H>
          </View>
          {contacts.length ? contacts.map((f) => (
            <View key={f.id} style={{ gap: 2, borderTopWidth: 1, borderColor: colors.line, paddingTop: 8 }}>
              <T weight="semibold" style={{ fontSize: 13 }}>{f.kind} · {fmtDate(f.date, { year: true })} · {memberById(f.by)?.name}</T>
              <T style={{ fontSize: 14, color: colors.inkSoft }}>{f.note}</T>
              {f.nextAction ? <T style={{ fontSize: 12, color: colors.muted }}>Prochaine action : {f.nextAction}{f.nextDate ? ` (${fmtDate(f.nextDate)})` : ''}{f.done ? ' ✓' : ''}</T> : null}
            </View>
          )) : <Empty icon="chat" title="Aucun contact noté" text="Notez appels, visites et entretiens depuis l’espace du comité." action="Ouvrir le comité de suivi" onAction={() => router.push('/comite')} />}
        </Card>
      ) : null}
    </>
  );
}

function Metric({ label, value }: { label: string; value: number | null }) {
  const pct = value == null ? null : Math.round(value * 100);
  const color = pct == null ? colors.muted : pct >= 85 ? colors.success : pct >= 70 ? colors.warn : colors.alert;
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <T weight="display" style={{ fontSize: 26, color }}>{pct == null ? '—' : `${pct} %`}</T>
        <T style={{ fontSize: 13, color: colors.muted }}>{label}</T>
      </View>
      <Progress value={value ?? 0} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  count: { flex: 1, borderRadius: 12, paddingVertical: 8, alignItems: 'center', gap: 2 },
  label: { fontSize: 13, color: colors.muted },
});
