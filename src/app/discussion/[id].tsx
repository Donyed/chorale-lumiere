import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Card, IconButton, MAX_W, Screen, T, Tag } from '@/components/ui';
import { fmtDate } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { memberById } from '@/data/members';
import { actions } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

export default function Discussion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { member: ME, state } = useMe();
  const thread = state.threads.find((t) => t.id === id);
  const [text, setText] = useState('');

  if (!thread) return <Screen title="Discussion introuvable"><T>Cette discussion n’existe plus.</T></Screen>;
  const a = memberById(thread.author);

  const send = () => {
    if (!text.trim()) return;
    actions.reply(thread.id, ME.id, text.trim());
    setText('');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Screen title={thread.category} subtitle={`${thread.replies.length} réponse${thread.replies.length > 1 ? 's' : ''}`}>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {a ? <Avatar initials={a.initials} color={a.color} size={40} /> : null}
            <View style={{ flex: 1 }}>
              <T weight="semibold">{a?.name ?? '—'}</T>
              <T style={{ fontSize: 12, color: colors.muted }}>{fmtDate(thread.date, { weekday: true, long: true })}</T>
            </View>
          </View>
          <T weight="bold" style={{ fontSize: 18 }}>{thread.title}</T>
          <T style={{ color: colors.inkSoft, lineHeight: 22 }}>{thread.body}</T>
          <Tag label={`Amen · ${thread.amen}`} tone="ember" icon="heart" />
        </Card>
        {thread.replies.map((r, i) => {
          const m = memberById(r.author);
          if (!m) return null;
          const mine = r.author === ME.id;
          return (
            <View key={i} style={{ flexDirection: mine ? 'row-reverse' : 'row', gap: 8, alignItems: 'flex-end' }}>
              <Avatar initials={m.initials} color={m.color} size={30} />
              <View style={[styles.bubble, mine && { backgroundColor: colors.ember }]}>
                {!mine ? <T weight="semibold" style={{ fontSize: 12, color: m.color }}>{m.name}</T> : null}
                <T style={{ color: mine ? '#FFFFFF' : colors.ink, lineHeight: 21 }}>{r.text}</T>
                <T style={{ fontSize: 11, color: mine ? colors.emberSoft : colors.muted, alignSelf: 'flex-end' }}>{fmtDate(r.date)}</T>
              </View>
            </View>
          );
        })}
      </Screen>
      <SafeAreaView edges={['bottom']} style={styles.bar}>
        <View style={styles.barInner}>
          <TextInput value={text} onChangeText={setText} placeholder="Répondre avec amour…" placeholderTextColor={colors.muted} accessibilityLabel="Ta réponse" onSubmitEditing={send} style={styles.input} />
          <IconButton icon="send" label="Envoyer" tone="primary" onPress={send} />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: '78%', backgroundColor: colors.surface, borderRadius: 18, padding: 12, gap: 4, borderWidth: 1, borderColor: colors.line },
  bar: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  barInner: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', flexDirection: 'row', gap: 8, padding: 10 },
  input: { flex: 1, height: 44, borderRadius: 14, backgroundColor: colors.ground, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
});
