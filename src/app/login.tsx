import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Avatar, Button, Logo, MAX_W, T } from '@/components/ui';
import { CHOIR } from '@/data/choir';
import { displayName, MEMBERS } from '@/data/members';
import { actions } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/**
 * Connexion : numéro + code SMS (envoi réel à brancher côté serveur), puis « Qui es-tu ? ».
 * Espace réservé aux membres de la chorale.
 */
export default function Login() {
  const [step, setStep] = useState<'phone' | 'code' | 'who'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [q, setQ] = useState('');
  const phoneOk = phone.replace(/\D/g, '').length >= 9;
  const list = MEMBERS.filter((m) => displayName(m).toLowerCase().includes(q.toLowerCase()));

  const choose = (id: string) => {
    actions.login(id);
    router.replace('/accueil');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.night }}>
      <View style={styles.glow} />
      <View style={styles.glow2} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <SafeAreaView edges={['top']} style={styles.top}>
            <Logo variant="full" height={step === 'who' ? 120 : 210} />
            <T weight="semibold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 2, marginTop: 8 }}>
              {CHOIR.church.toUpperCase()} · {CHOIR.city.toUpperCase()}
            </T>
            <T style={styles.motto}>{CHOIR.motto}</T>
            <T style={{ color: colors.onNight, fontFamily: fonts.serifItalic, fontSize: 18 }}>{CHOIR.mottoLine}</T>
          </SafeAreaView>
          <View style={{ flex: 1 }} />
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            {step === 'phone' ? (
              <>
                <T weight="semibold" style={{ fontSize: 13 }} nativeID="tel-label">Ton numéro de téléphone</T>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={styles.prefix}><T weight="semibold" style={{ fontSize: 16 }}>+243</T></View>
                  <TextInput accessibilityLabelledBy="tel-label" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="97 123 45 67" placeholderTextColor={colors.muted} style={styles.input} />
                </View>
                <Button label="Recevoir mon code" height={54} disabled={!phoneOk} onPress={() => setStep('code')} />
                <Pressable onPress={() => setStep('who')} accessibilityRole="button" style={{ alignSelf: 'center', padding: 6 }}>
                  <T weight="semibold" style={{ color: colors.muted, fontSize: 13 }}>Version de démonstration : choisir directement mon nom →</T>
                </Pressable>
              </>
            ) : step === 'code' ? (
              <>
                <T weight="semibold" style={{ fontSize: 13 }} nativeID="code-label">Code envoyé au +243 {phone}</T>
                <TextInput accessibilityLabelledBy="code-label" value={code} onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" placeholder="• • • • • •" placeholderTextColor={colors.muted} style={[styles.input, { flex: 0, textAlign: 'center', letterSpacing: 8, fontSize: 22 }]} />
                <Button label="Continuer" height={54} disabled={code.length !== 6} onPress={() => setStep('who')} />
                <Pressable onPress={() => setStep('phone')} accessibilityRole="button" style={{ alignSelf: 'center', padding: 8 }}>
                  <T weight="semibold" style={{ color: colors.ember, fontSize: 14 }}>Changer de numéro</T>
                </Pressable>
              </>
            ) : (
              <>
                <T style={{ fontFamily: fonts.serif, fontSize: 22 }}>Qui es-tu ?</T>
                <View style={styles.search}>
                  <Icon name="search" size={18} color={colors.muted} />
                  <TextInput value={q} onChangeText={setQ} placeholder="Ton prénom" placeholderTextColor={colors.muted} accessibilityLabel="Rechercher ton prénom" style={{ flex: 1, height: 44, fontFamily: fonts.regular, fontSize: 15, color: colors.ink }} />
                </View>
                <View style={styles.names}>
                  {list.map((m) => (
                    <Pressable key={m.id} accessibilityRole="button" onPress={() => choose(m.id)} style={({ pressed }) => [styles.name, pressed && { backgroundColor: colors.emberSoft }]}>
                      <Avatar initials={m.initials} color={m.color} size={30} />
                      <T weight="semibold" style={{ fontSize: 14 }} numberOfLines={1}>{displayName(m)}</T>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
            <T style={{ fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center' }}>
              Espace privé de la Chorale Lumière. Seuls les membres inscrits peuvent se connecter.
            </T>
          </SafeAreaView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', right: -90, top: -90, width: 320, height: 320, borderRadius: 160, backgroundColor: colors.flame, opacity: 0.16 },
  glow2: { position: 'absolute', left: -80, top: 260, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.gold, opacity: 0.08 },
  top: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 28, paddingTop: 32, gap: 6, alignItems: 'center' },
  motto: { color: '#FFFFFF', fontFamily: fonts.serif, fontSize: 40, lineHeight: 48, marginTop: 6 },
  sheet: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', marginTop: 28, backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 16, gap: 14 },
  prefix: { height: 54, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.ground, justifyContent: 'center' },
  input: { flex: 1, height: 54, borderRadius: 14, borderWidth: 2, borderColor: colors.ember, paddingHorizontal: 14, fontFamily: fonts.semibold, fontSize: 17, color: colors.ink },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 46, borderRadius: 14, backgroundColor: colors.ground, paddingHorizontal: 12 },
  names: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 6, paddingRight: 12, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, maxWidth: '100%' },
});
