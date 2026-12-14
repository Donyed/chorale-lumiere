import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DateField } from '@/components/DateField';
import { PointCard } from '@/components/PointCard';
import { Button, Card, Choice, DateBox, Empty, H, Input, Screen, T, Tag } from '@/components/ui';
import { fmtDate, todayIso, weekdayLabel } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { COMMISSIONS, commissionById } from '@/data/organisation';
import { actions, Meeting } from '@/data/store';
import { colors } from '@/theme/tokens';

const KINDS: Meeting['kind'][] = ['Comité', 'Générale', 'Commission'];

export default function Reunions() {
  const params = useLocalSearchParams<{ commission?: string }>();
  const { member: me, state } = useMe();
  const [tab, setTab] = useState<'reunions' | 'points'>('reunions');
  const [creating, setCreating] = useState(!!params.commission);
  const [title, setTitle] = useState(params.commission ? `Réunion ${commissionById(params.commission)?.name ?? ''}` : '');
  const [date, setDate] = useState<string | undefined>();
  const [time, setTime] = useState('18:00');
  const [kind, setKind] = useState<Meeting['kind']>(params.commission ? 'Commission' : 'Comité');
  const [commissionId, setCommissionId] = useState<string | undefined>(params.commission);
  const today = todayIso();
  const meetings = [...state.meetings].sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = meetings.filter((m) => m.date >= today).reverse();
  const past = meetings.filter((m) => m.date < today);
  const openPoints = state.meetings
    .flatMap((m) => m.points.map((p) => ({ p, m })))
    .filter(({ p }) => !['realise', 'abandonne'].includes(p.status))
    .sort((a, b) => (a.p.due ?? '9999').localeCompare(b.p.due ?? '9999'));

  const create = () => {
    if (!date) return;
    const id = actions.newMeeting({ title: title.trim(), date, time, kind, commissionId: kind === 'Commission' ? commissionId : undefined, attendees: [me.id] });
    setCreating(false);
    router.push(`/reunion/${id}`);
  };

  return (
    <Screen title="Réunions" subtitle="Ordre du jour, décisions et faisabilité">
      <View style={styles.segment}>
        {(['reunions', 'points'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k)} style={[styles.segBtn, tab === k && styles.segOn]}>
            <T weight="semibold" style={{ color: tab === k ? colors.ink : colors.muted }}>{k === 'reunions' ? 'Réunions' : `Points en suivi (${openPoints.length})`}</T>
          </Pressable>
        ))}
      </View>

      {tab === 'reunions' ? (
        <>
          {creating ? (
            <Card>
              <H size={18}>Nouvelle réunion</H>
              <Choice options={KINDS.map((k) => ({ key: k, label: k }))} value={kind} onChange={setKind} color={colors.ember} />
              {kind === 'Commission' ? <Choice options={COMMISSIONS.map((c) => ({ key: c.id, label: c.name }))} value={commissionId} onChange={setCommissionId} /> : null}
              <Input label="Titre" value={title} onChangeText={setTitle} placeholder="Ex. : Réunion du comité de décembre" />
              <DateField label="Date" value={date} onChange={setDate} />
              <Input label="Heure" value={time} onChangeText={setTime} placeholder="18:00" />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setCreating(false)} />
                <Button label="Créer" style={{ flex: 1 }} disabled={!title.trim() || !date} onPress={create} />
              </View>
            </Card>
          ) : (
            <Button label="Planifier une réunion" icon="plus" onPress={() => setCreating(true)} />
          )}

          <H size={18}>À venir</H>
          {upcoming.length ? upcoming.map((m) => <MeetingRow key={m.id} m={m} />) : <T style={{ color: colors.muted }}>Aucune réunion planifiée.</T>}
          {past.length ? <H size={18}>Passées</H> : null}
          {past.map((m) => <MeetingRow key={m.id} m={m} />)}
        </>
      ) : openPoints.length ? (
        <>
          <T style={{ color: colors.muted, fontSize: 13 }}>Tous les points non terminés de toutes les réunions, par échéance. Évaluez leur faisabilité au fil des semaines.</T>
          {openPoints.map(({ p, m }) => <PointCard key={p.id} meetingId={m.id} point={p} meetingTitle={`${m.title} · ${fmtDate(m.date)}`} onOpenMeeting={() => router.push(`/reunion/${m.id}`)} />)}
        </>
      ) : (
        <Empty icon="check" title="Aucun point en suivi" text="Les points de l’ordre du jour apparaîtront ici jusqu’à leur réalisation." />
      )}
    </Screen>
  );
}

function MeetingRow({ m }: { m: Meeting }) {
  const done = m.points.filter((p) => p.status === 'realise').length;
  return (
    <Card onPress={() => router.push(`/reunion/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center' }}>
      <DateBox day={weekdayLabel(m.date)} date={fmtDate(m.date)} />
      <View style={{ flex: 1, gap: 4 }}>
        <T weight="bold">{m.title}</T>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Tag label={m.kind === 'Commission' ? commissionById(m.commissionId)?.name ?? 'Commission' : m.kind} tone="ember" />
          <Tag label={`${m.points.length} point${m.points.length > 1 ? 's' : ''} · ${done} réalisé${done > 1 ? 's' : ''}`} tone="chip" />
          {m.example ? <Tag label="Exemple" tone="warn" /> : null}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: colors.chip, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.surface },
});
