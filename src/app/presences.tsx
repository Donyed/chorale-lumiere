import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { TrendLines } from '@/components/charts';
import { Avatar, Card, Chip, H, Screen, T } from '@/components/ui';
import { fmtDate, sessionsAround, weekdayLabel } from '@/data/calendar';
import { SECTIONS } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { MEMBERS } from '@/data/members';
import { actions, attendanceOf, Mark, MARKS } from '@/data/store';
import { colors } from '@/theme/tokens';

const ORDER: Mark[] = ['present', 'distance', 'retard', 'excuse', 'absent'];

export default function Presences() {
  const { state: s, isComite, role } = useMe();
  const canMark = isComite || role.id === 'chef-pupitre';
  const list = sessionsAround(42, 0).reverse();
  const [sid, setSid] = useState(list[0].id);
  const session = list.find((x) => x.id === sid)!;
  const marks = s.marks[sid] ?? {};
  const counts = ORDER.map((m) => Object.values(marks).filter((x) => x === m).length);
  const marked = counts.reduce((a, b) => a + b, 0);
  const came = counts[0] + counts[1] + counts[2];

  // Tendance : séances pointées, de la plus ancienne à la plus récente.
  const trend = [...list].reverse().filter((x) => Object.keys(s.marks[x.id] ?? {}).length).map((x) => {
    const v = Object.values(s.marks[x.id]);
    const c = v.filter((m) => m === 'present' || m === 'distance' || m === 'retard').length;
    const onTime = v.filter((m) => m === 'present' || m === 'distance').length;
    return { label: fmtDate(x.date), values: [Math.round((c / v.length) * 100), c ? Math.round((onTime / c) * 100) : 0] };
  });
  const late = MEMBERS.map((m) => ({ m, a: attendanceOf(s, m.id) })).filter((x) => x.a.counts.retard > 0).sort((a, b) => b.a.counts.retard - a.a.counts.retard).slice(0, 5);

  return (
    <Screen title="Présences" subtitle="Lundi, jeudi, samedi · culte du dimanche">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {list.map((x) => (
          <Chip key={x.id} label={`${weekdayLabel(x.date).slice(0, 3)}. ${fmtDate(x.date)}${x.kind === 'Culte' ? ' · culte' : ''}${x.status === 'aujourdhui' ? ' · aujourd’hui' : ''}${Object.keys(s.marks[x.id] ?? {}).length ? ' ✓' : ''}`} active={sid === x.id} onPress={() => setSid(x.id)} />
        ))}
      </ScrollView>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <T weight="display" style={{ fontSize: 30 }}>{came}/{MEMBERS.length}</T>
          <T style={{ color: colors.muted }}>présents · {session.kind.toLowerCase()} de {session.time}</T>
        </View>
        {marked ? (
          <>
            <View style={styles.stack} accessibilityLabel={ORDER.map((m, i) => `${MARKS[m].label} ${counts[i]}`).join(', ')}>
              {ORDER.map((m, i) => (counts[i] ? <View key={m} style={{ flex: counts[i], backgroundColor: MARKS[m].color }} /> : null))}
              {MEMBERS.length - marked ? <View style={{ flex: MEMBERS.length - marked, backgroundColor: colors.chip }} /> : null}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {ORDER.map((m, i) => (
                <View key={m} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: MARKS[m].color }} />
                  <T style={{ fontSize: 12, color: colors.inkSoft }}>{MARKS[m].label} {counts[i]}</T>
                </View>
              ))}
              <T style={{ fontSize: 12, color: colors.muted }}>Non pointés {MEMBERS.length - marked}</T>
            </View>
          </>
        ) : (
          <T style={{ color: colors.muted, fontSize: 14 }}>Séance pas encore pointée.</T>
        )}
      </Card>

      <H size={17}>Pointage</H>
      <T style={{ color: colors.muted, marginTop: -8, fontSize: 13 }}>
        {canMark ? 'Touche un statut ; touche-le encore pour l’enlever. Les membres à distance pointent eux-mêmes depuis la salle en direct.' : 'Le pointage est fait par le secrétaire, le comité et les chefs de pupitre.'}
      </T>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {MEMBERS.map((m, i) => {
          const sec = SECTIONS.find((x) => x.id === s.profiles[m.id]?.section);
          return (
            <View key={m.id} style={[styles.row, i < MEMBERS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.line }]}>
              <Pressable accessibilityRole="button" onPress={() => router.push(`/membre/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <Avatar initials={m.initials} color={m.color} size={34} />
                <View style={{ flex: 1 }}>
                  <T weight="semibold" style={{ fontSize: 14 }} numberOfLines={1}>{m.name}</T>
                  <T style={{ fontSize: 11, color: colors.muted }}>{sec?.label ?? '—'}</T>
                </View>
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {ORDER.map((k) => {
                  const on = marks[m.id] === k;
                  return (
                    <Pressable key={k} disabled={!canMark} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: !canMark }} accessibilityLabel={`${m.name} : ${MARKS[k].label}`} hitSlop={2} onPress={() => actions.setMark(sid, m.id, on ? null : k)} style={[styles.mark, { backgroundColor: on ? MARKS[k].color : colors.ground }]}>
                      <T weight="bold" style={{ fontSize: 12, color: on ? '#FFFFFF' : colors.muted }}>{MARKS[k].short}</T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </Card>

      <Card>
        <H size={17}>Évolution de la chorale</H>
        {trend.length >= 2 ? (
          <TrendLines data={trend} series={['Présence', 'Ponctualité']} />
        ) : (
          <T style={{ color: colors.muted, fontSize: 14 }}>La courbe présence / ponctualité apparaît dès que deux séances sont pointées.</T>
        )}
      </Card>

      {late.length ? (
        <Card>
          <H size={17}>À encourager sur la ponctualité</H>
          {late.map(({ m, a }) => (
            <Pressable key={m.id} accessibilityRole="button" onPress={() => router.push(`/membre/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar initials={m.initials} color={m.color} size={32} />
              <T style={{ flex: 1 }}>{m.name}</T>
              <T weight="semibold" style={{ color: colors.warn }}>{a.counts.retard} retard{a.counts.retard > 1 ? 's' : ''}</T>
            </Pressable>
          ))}
          <T style={{ fontSize: 12, color: colors.muted }}>La commission Discipline suit ce résumé chaque semaine.</T>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  mark: { width: 30, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
