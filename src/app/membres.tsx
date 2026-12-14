import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Avatar, Card, Chip, Screen, T, Tag } from '@/components/ui';
import { academyStatus } from '@/data/academy';
import { SECTIONS } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { lumiereIndex } from '@/data/indices';
import { displayName, MEMBERS } from '@/data/members';
import { roleById } from '@/data/organisation';
import { attendanceOf } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

type Filter = 'Tous' | 'S' | 'A' | 'T' | 'B' | 'M' | 'Sans pupitre';

export default function Membres() {
  const { state: s } = useMe();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('Tous');
  const section = (id: string) => s.profiles[id]?.section;

  const list = MEMBERS.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase())).filter((m) => {
    if (filter === 'Tous') return true;
    if (filter === 'Sans pupitre') return !section(m.id);
    return section(m.id) === filter;
  });
  const noSection = MEMBERS.filter((m) => !section(m.id)).length;

  return (
    <Screen title="Membres" subtitle={`${MEMBERS.length} membres · Chorale Lumière`}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {SECTIONS.map((x) => (
          <View key={x.id} style={styles.desk}>
            <T weight="display" style={{ fontSize: 20 }}>{MEMBERS.filter((m) => section(m.id) === x.id).length}</T>
            <T weight="semibold" style={{ fontSize: 11, color: colors.muted }}>{x.label}</T>
          </View>
        ))}
      </View>
      {noSection ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }} onPress={() => setFilter('Sans pupitre')}>
          <Icon name="users" size={20} color={colors.goldInk} />
          <T style={{ flex: 1, color: colors.inkSoft, fontSize: 14 }}><T weight="bold" style={{ color: colors.goldInk, fontSize: 14 }}>{noSection} membres</T> n’ont pas encore de pupitre. Chacun peut le choisir dans « Mon espace », ou le comité depuis la fiche.</T>
        </Card>
      ) : null}

      <View style={styles.search}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput value={q} onChangeText={setQ} placeholder="Rechercher un membre" placeholderTextColor={colors.muted} accessibilityLabel="Rechercher un membre" style={styles.input} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {(['Tous', 'S', 'A', 'T', 'B', 'M', 'Sans pupitre'] as Filter[]).map((f) => (
          <Chip key={f} label={SECTIONS.find((x) => x.id === f)?.label ?? f} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {list.map((m, i) => {
          const idx = lumiereIndex(s, m.id);
          const att = attendanceOf(s, m.id);
          const aca = academyStatus(s.academy[m.id] ?? {});
          const role = roleById(s.profiles[m.id]?.roleId ?? m.defaultRole);
          const sec = SECTIONS.find((x) => x.id === section(m.id));
          return (
            <Pressable key={m.id} accessibilityRole="button" onPress={() => router.push(`/membre/${m.id}`)} style={[styles.row, i < list.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.line }]}>
              <Avatar initials={m.initials} color={m.color} size={42} />
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <T weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>{displayName(m)}</T>
                  {role.id !== 'choriste' ? <Tag label={role.title} tone="gold" /> : null}
                </View>
                <T style={{ fontSize: 12, color: colors.muted }} numberOfLines={1}>
                  {sec ? sec.label : 'Pupitre à préciser'} · {aca.total ? `${aca.current.level}` : 'Academy à commencer'}{att.rate != null ? ` · présence ${Math.round(att.rate * 100)} %` : ''}
                </T>
              </View>
              <View style={[styles.idx, { backgroundColor: idx == null ? colors.chip : idx >= 80 ? colors.successSoft : idx >= 65 ? colors.goldSoft : colors.warnSoft }]}>
                <T weight="display" style={{ fontSize: 15, color: idx == null ? colors.muted : idx >= 80 ? colors.success : idx >= 65 ? colors.goldInk : colors.warn }}>{idx ?? '—'}</T>
              </View>
            </Pressable>
          );
        })}
        {!list.length ? <T style={{ color: colors.muted, padding: 12 }}>Aucun membre trouvé.</T> : null}
      </Card>
      <T style={{ fontSize: 12, color: colors.muted }}>À droite : l’Indice Lumière (présence, grille de suivi, Academy), sur 100. « — » tant que rien n’est saisi.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  desk: { flex: 1, borderRadius: 14, paddingVertical: 10, alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 46, borderRadius: 14, backgroundColor: colors.surface, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.line },
  input: { flex: 1, height: 44, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  idx: { width: 40, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
