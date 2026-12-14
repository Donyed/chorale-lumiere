import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Icon, IconName } from '@/components/Icon';
import { Button, Card, H, Screen, T, Tag, VoiceBadge } from '@/components/ui';
import { actions } from '@/data/store';
import { colors, fonts, Voice } from '@/theme/tokens';

const STEPS: { label: string; detail: string; icon: IconName }[] = [
  { label: 'Récupération de l\'audio', detail: 'Le serveur télécharge la bande-son du lien.', icon: 'download' },
  { label: 'Analyse musicale', detail: 'Tonalité, tempo, mesure et structure (couplets, refrain).', icon: 'tempo' },
  { label: 'Séparation des voix', detail: 'Soprano, alto, ténor, basse isolés par IA.', icon: 'sparkle' },
  { label: 'Instruments & accords', detail: 'Piste d\'accompagnement et grille d\'accords pour les musiciens.', icon: 'music' },
];

function detect(url: string) {
  const u = url.toLowerCase();
  if (u.includes('youtu')) return 'YouTube';
  if (u.includes('facebook') || u.includes('fb.watch')) return 'Facebook';
  if (u.startsWith('http')) return 'Lien web';
  return null;
}

export default function Importer() {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [step, setStep] = useState(-1);
  const [importId, setImportId] = useState<string | null>(null);
  const source = detect(url.trim());

  useEffect(() => {
    if (step < 0 || step >= STEPS.length) return;
    const t = setTimeout(() => {
      setStep((s) => s + 1);
      if (importId) actions.advanceImport(importId);
    }, 1300);
    return () => clearTimeout(t);
  }, [step, importId]);

  const start = () => {
    const id = actions.addImport(url.trim(), title.trim() || `Chant importé depuis ${source}`);
    setImportId(id);
    setStep(0);
  };

  const done = step >= STEPS.length;

  return (
    <Screen title="Importer un chant" subtitle="YouTube, Facebook ou fichier audio">
      <Card>
        <H size={17}>Lien du chant</H>
        <View style={styles.field}>
          <Icon name="link" size={18} color={colors.muted} />
          <TextInput value={url} onChangeText={setUrl} editable={step < 0} placeholder="https://youtube.com/watch?v=…" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="url" accessibilityLabel="Lien YouTube ou Facebook" style={styles.input} />
        </View>
        {source ? <Tag label={`Source détectée : ${source}`} tone="success" icon="check" /> : null}
        <View style={styles.field}>
          <Icon name="music" size={18} color={colors.muted} />
          <TextInput value={title} onChangeText={setTitle} editable={step < 0} placeholder="Titre du chant (facultatif)" placeholderTextColor={colors.muted} accessibilityLabel="Titre du chant" style={styles.input} />
        </View>
        {step < 0 ? <Button label="Décortiquer en voix" icon="sparkle" disabled={!source} onPress={start} /> : null}
        <T style={{ fontSize: 12, color: colors.muted }}>À utiliser pour des chants que la chorale a le droit d’apprendre et d’interpréter. Les pistes restent privées à la chorale.</T>
      </Card>

      {step >= 0 ? (
        <Card>
          <H size={17}>{done ? 'Pistes prêtes ✦' : 'Traitement en cours…'}</H>
          {STEPS.map((s, i) => {
            const state = i < step ? 'done' : i === step ? 'now' : 'next';
            return (
              <View key={s.label} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', opacity: state === 'next' ? 0.45 : 1 }}>
                <View style={[styles.stepIcon, { backgroundColor: state === 'done' ? colors.success : state === 'now' ? colors.gold : colors.chip }]}>
                  <Icon name={state === 'done' ? 'check' : s.icon} size={16} color={state === 'done' ? '#FFFFFF' : colors.night} strokeWidth={state === 'done' ? 3 : 2} />
                </View>
                <View style={{ flex: 1 }}>
                  <T weight="semibold">{s.label}</T>
                  <T style={{ fontSize: 12, color: colors.muted }}>{s.detail}</T>
                </View>
              </View>
            );
          })}
          {done ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                {(['S', 'A', 'T', 'B'] as Voice[]).map((v) => <VoiceBadge key={v} voice={v} size={30} />)}
                <T style={{ fontSize: 13, color: colors.inkSoft, flex: 1 }}>+ instruments · Sol majeur · 98 bpm</T>
              </View>
              <T style={{ fontSize: 13, color: colors.inkSoft }}>Le chef de chœur reçoit les pistes pour validation avant de les publier aux pupitres.</T>
              <Button label="Voir dans mes chants" onPress={() => router.replace('/repetitions')} />
            </>
          ) : null}
        </Card>
      ) : null}
      <T style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }}>Démo : le traitement est simulé. La séparation réelle tournera sur le serveur.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: 14, backgroundColor: colors.ground, paddingHorizontal: 12 },
  input: { flex: 1, height: 46, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  stepIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
