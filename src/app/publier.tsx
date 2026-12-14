import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Chip, H, IconButton, MAX_W, T } from '@/components/ui';
import { useMe } from '@/data/hooks';
import { actions, Announcement } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

const KINDS: Announcement['kind'][] = ['Priorité', 'Communiqué', 'Annonce', 'Rappel'];
const AUDIENCES = ['Toute la chorale', 'Sopranos', 'Altos', 'Ténors', 'Basses', 'Musiciens', 'Comité', 'Responsables de commission'];

/** Feuille de publication d'une annonce, d'un communiqué ou d'un rappel. */
export default function Publier() {
  const { member: ME } = useMe();
  const [kind, setKind] = useState<Announcement['kind']>('Annonce');
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/accueil'));

  const publish = () => {
    actions.publish({ kind, title: title.trim(), body: body.trim() + (audience !== AUDIENCES[0] ? `\n— Pour : ${audience}` : ''), author: ME.id, pinned });
    close();
  };

  return (
    <View style={styles.backdrop}>
      <Pressable style={{ flex: 1 }} accessibilityLabel="Fermer" onPress={close} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <ScrollView contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <H size={21} style={{ flex: 1 }}>Publier</H>
              <IconButton icon="close" label="Fermer" tone="chip" onPress={close} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {KINDS.map((k) => <Chip key={k} label={k} active={kind === k} color={colors.ember} onPress={() => setKind(k)} />)}
            </View>
            <TextInput value={title} onChangeText={setTitle} placeholder="Titre" placeholderTextColor={colors.muted} accessibilityLabel="Titre" style={styles.input} />
            <TextInput value={body} onChangeText={setBody} placeholder="Message aux membres…" placeholderTextColor={colors.muted} accessibilityLabel="Message" multiline style={[styles.input, { minHeight: 110, textAlignVertical: 'top' }]} />
            <T weight="semibold" style={{ fontSize: 13 }}>Destinataires</T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {AUDIENCES.map((a) => <Chip key={a} label={a} active={audience === a} onPress={() => setAudience(a)} />)}
            </ScrollView>
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: pinned }} onPress={() => setPinned(!pinned)} style={styles.pin}>
              <View style={{ flex: 1 }}>
                <T weight="semibold">Épingler en haut de l’accueil</T>
                <T style={{ fontSize: 12, color: colors.muted }}>Pour les priorités et communiqués de la semaine</T>
              </View>
              <View style={[styles.toggle, pinned && { backgroundColor: colors.ember }]}><View style={[styles.knob, pinned && { alignSelf: 'flex-end' }]} /></View>
            </Pressable>
            <Button label="Publier" icon="send" height={52} disabled={!title.trim() || !body.trim()} onPress={publish} />
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(26,11,8,0.55)' },
  sheet: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', maxHeight: 640, backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  input: { backgroundColor: colors.ground, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  pin: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggle: { width: 46, height: 28, borderRadius: 14, backgroundColor: colors.lineStrong, padding: 3 },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF' },
});
