import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Avatar, T } from '@/components/ui';
import { displayName, MEMBERS, memberById } from '@/data/members';
import { colors, fonts } from '@/theme/tokens';

/** Choisir un membre dans la liste (recherche intégrée). */
export function MemberPicker({ label, value, onChange, placeholder = 'Choisir un membre', allowNone }: { label?: string; value?: string; onChange: (id: string | undefined) => void; placeholder?: string; allowNone?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const m = memberById(value);
  const list = MEMBERS.filter((x) => displayName(x).toLowerCase().includes(q.toLowerCase()));
  return (
    <View style={{ gap: 6 }}>
      {label ? <T weight="semibold" style={{ fontSize: 13, color: colors.inkSoft }}>{label}</T> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={label ?? placeholder} onPress={() => setOpen(!open)} style={styles.field}>
        {m ? <Avatar initials={m.initials} color={m.color} size={28} /> : <Icon name="user" size={18} color={colors.muted} />}
        <T style={{ flex: 1, color: m ? colors.ink : colors.muted }}>{m ? displayName(m) : placeholder}</T>
        <Icon name={open ? 'close' : 'chevron'} size={16} color={colors.muted} />
      </Pressable>
      {open ? (
        <View style={styles.list}>
          <TextInput value={q} onChangeText={setQ} placeholder="Rechercher…" placeholderTextColor={colors.muted} accessibilityLabel="Rechercher un membre" style={styles.search} autoFocus />
          <ScrollView style={{ maxHeight: 260 }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
          {allowNone ? (
            <Pressable accessibilityRole="button" onPress={() => { onChange(undefined); setOpen(false); }} style={styles.item}>
              <T style={{ color: colors.muted }}>Personne (à désigner)</T>
            </Pressable>
          ) : null}
          {list.map((x) => (
            <Pressable key={x.id} accessibilityRole="button" onPress={() => { onChange(x.id); setOpen(false); setQ(''); }} style={[styles.item, x.id === value && { backgroundColor: colors.emberSoft }]}>
              <Avatar initials={x.initials} color={x.color} size={28} />
              <T style={{ flex: 1 }}>{displayName(x)}</T>
              {x.id === value ? <Icon name="check" size={16} color={colors.ember} /> : null}
            </Pressable>
          ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderRadius: 14, backgroundColor: colors.ground, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12 },
  list: { borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: 'hidden' },
  search: { height: 44, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: colors.line, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, minHeight: 44 },
});
