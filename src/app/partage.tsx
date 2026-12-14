import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, Input, Screen, T, Tag } from '@/components/ui';
import { fmtDate, todayIso } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { displayName, memberById, SHARING } from '@/data/members';
import { actions } from '@/data/store';
import { colors } from '@/theme/tokens';

/** Calendrier du partage biblique : chaque membre partage la Parole à son tour, lundi et samedi. */
export default function Partage() {
  const { member: me, state: s, isComite } = useMe();
  const today = todayIso();
  const [editing, setEditing] = useState<number | null>(null);
  const [ref, setRef] = useState('');
  const next = SHARING.find((x) => x.date >= today);
  const done = SHARING.filter((x) => s.sharing[x.n]?.done).length;

  return (
    <Screen title="Partage biblique" subtitle={`${SHARING.length} tours · lundi et samedi · ${done} faits`}>
      {next ? (
        <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
          <T weight="bold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1 }}>{next.date === today ? 'AUJOURD’HUI' : 'PROCHAIN PARTAGE'}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {(() => {
              const m = memberById(next.memberId)!;
              return (
                <>
                  <Avatar initials={m.initials} color={m.color} size={50} ring={colors.gold} />
                  <View style={{ flex: 1 }}>
                    <T weight="display" style={{ color: '#FFFFFF', fontSize: 20 }}>{displayName(m)}</T>
                    <T style={{ color: colors.onNight }}>{fmtDate(next.date, { weekday: true, long: true })} · tour n° {next.n}</T>
                  </View>
                </>
              );
            })()}
          </View>
        </Card>
      ) : null}

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {SHARING.map((x, i) => {
          const m = memberById(x.memberId)!;
          const st = s.sharing[x.n];
          const past = x.date < today;
          const mineOrComite = isComite || x.memberId === me.id;
          return (
            <View key={x.n} style={[styles.row, i < SHARING.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.line }, x === next && { backgroundColor: colors.emberSoft }]}>
              <T weight="bold" style={{ width: 26, color: colors.muted, fontSize: 12 }}>{x.n}</T>
              <View style={{ flex: 1, gap: 2 }}>
                <T weight="semibold" style={{ fontSize: 14 }}>{m.name}{x.memberId === me.id ? ' (moi)' : ''}</T>
                <T style={{ fontSize: 12, color: colors.muted }}>{fmtDate(x.date, { weekday: true, year: x.date.slice(0, 4) !== today.slice(0, 4) })}{st?.ref ? ` · ${st.ref}` : ''}</T>
                {editing === x.n ? (
                  <View style={{ gap: 8, marginTop: 6 }}>
                    <Input value={ref} onChangeText={setRef} placeholder="Passage partagé (ex. Psaume 23)" />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Button label="Annuler" variant="outline" height={40} style={{ flex: 1 }} onPress={() => setEditing(null)} />
                      <Button label="Marquer fait" height={40} style={{ flex: 1 }} onPress={() => { actions.setSharing(x.n, { done: true, ref: ref.trim() || undefined }); setEditing(null); }} />
                    </View>
                  </View>
                ) : null}
              </View>
              {st?.done ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Annuler « fait »" disabled={!mineOrComite} onPress={() => actions.setSharing(x.n, { done: false })}>
                  <Tag label="Fait" tone="success" icon="check" />
                </Pressable>
              ) : mineOrComite && editing !== x.n && (past || x.date === today) ? (
                <Button label="Fait ?" variant="outline" height={34} onPress={() => { setRef(''); setEditing(x.n); }} />
              ) : past ? (
                <Tag label="Non noté" tone="chip" />
              ) : (
                <Icon name="calendar" size={16} color={colors.muted} />
              )}
            </View>
          );
        })}
      </Card>
      <T style={{ fontSize: 12, color: colors.muted }}>Calendrier transmis par la chorale (décembre 2026 – avril 2027). Celui qui ne peut pas partager s’arrange avec un autre membre et prévient le secrétaire.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 10 },
});
