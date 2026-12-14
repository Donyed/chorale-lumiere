import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Card, DateBox, H, IconButton, layout, Progress, SectionTitle, T, Tag, VoiceBadge } from '@/components/ui';
import { fmtDate, sessionsAround, weekdayLabel } from '@/data/calendar';
import { CHOIR } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { memberById } from '@/data/members';
import { songs } from '@/data/songs';
import { colors, formatTime, Voice, voices } from '@/theme/tokens';

const STATUS = { pret: { label: 'Prêt', tone: 'success' }, travail: { label: 'En travail', tone: 'warn' }, nouveau: { label: 'Nouveau', tone: 'ember' } } as const;
const SOURCE = { youtube: 'YouTube', facebook: 'Facebook', studio: 'Studio Lumière' } as const;

export default function Repetitions() {
  const [tab, setTab] = useState<'chants' | 'seances'>('chants');
  const { profile, state: st } = useMe();
  const imports = st.imports;
  const sec = profile.section;
  const myVoice: Voice = sec && sec !== 'M' ? sec : 'S';
  const all = sessionsAround(35, 14);
  const past = all.filter((s) => s.status === 'passee' && s.kind === 'Répétition').reverse();
  const next = all.filter((s) => s.status !== 'passee').slice(0, 6);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[layout.page, { paddingBottom: 32 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 8 }}>
          <View style={{ flex: 1 }}>
            <H size={28}>Répéter</H>
            <T style={{ color: colors.muted }}>{sec ? `Ton pupitre : ${sec === 'M' ? 'Musicien' : voices[myVoice].label}` : 'Choisis ton pupitre dans « Mon espace »'} · Lundi, jeudi, samedi</T>
          </View>
          <IconButton icon="plus" label="Importer un chant" tone="primary" onPress={() => router.push('/importer')} />
        </View>

        <View style={styles.segment}>
          {(['chants', 'seances'] as const).map((k) => (
            <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => setTab(k)} style={[styles.segBtn, tab === k && styles.segOn]}>
              <T weight="semibold" style={{ color: tab === k ? colors.ink : colors.muted }}>{k === 'chants' ? 'Chants & pistes' : 'Séances passées'}</T>
            </Pressable>
          ))}
        </View>

        {tab === 'chants' ? (
          <>
            <Card onPress={() => router.push('/importer')} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.night, borderColor: colors.night }}>
              <View style={styles.importIcon}><Icon name="sparkle" size={22} color={colors.gold} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <T weight="bold" style={{ color: '#FFFFFF' }}>Décortiquer un chant en voix</T>
                <T style={{ color: colors.onNight, fontSize: 13 }}>Colle un lien YouTube ou Facebook : soprano, alto, ténor, basse et instruments séparés.</T>
              </View>
              <Icon name="chevron" size={18} color={colors.gold} />
            </Card>

            {imports.map((i) => (
              <Card key={i.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="sparkle" size={20} color={colors.ember} />
                <View style={{ flex: 1 }}>
                  <T weight="semibold">{i.title}</T>
                  <T style={{ fontSize: 12, color: colors.muted }}>{i.step >= 4 ? 'Pistes prêtes · en attente de validation du chef de chœur' : 'Séparation des voix en cours…'}</T>
                </View>
              </Card>
            ))}

            {songs.map((s) => (
              <Card key={s.id} onPress={() => router.push(`/chant/${s.id}`)}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={styles.cover}><Icon name="music" size={22} color={colors.gold} /></View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <T weight="bold" style={{ fontSize: 16 }}>{s.title}</T>
                    <T style={{ fontSize: 13, color: colors.muted }}>{s.author}</T>
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                      {s.example ? <Tag label="Exemple" tone="info" /> : null}
                      <Tag label={STATUS[s.status].label} tone={STATUS[s.status].tone} />
                      {s.forDate ? <Tag label={`Pour le ${s.forDate}`} tone="gold" icon="calendar" /> : null}
                      <Tag label={SOURCE[s.source.kind]} tone="chip" />
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 14 }}>
                  <Meta label="Tonalité" value={s.key} />
                  <Meta label="Tempo" value={`${s.tempo} bpm`} />
                  <Meta label="Mesure" value={s.meter} />
                  <Meta label="Durée" value={formatTime(s.duration)} />
                </View>
                <View style={{ gap: 6 }}>
                  {(Object.keys(voices) as Voice[]).map((v) => (
                    <View key={v} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <VoiceBadge voice={v} size={22} />
                      <View style={{ flex: 1 }}><Progress value={s.mastery[v]} color={voices[v].color} height={6} /></View>
                      <T weight={v === myVoice ? 'bold' : 'medium'} style={{ fontSize: 12, width: 38, textAlign: 'right', color: v === myVoice ? colors.ink : colors.muted }}>{Math.round(s.mastery[v] * 100)} %</T>
                    </View>
                  ))}
                  <T style={{ fontSize: 11, color: colors.muted }}>Maîtrise moyenne par pupitre (auto-évaluations + validation des chefs de pupitre)</T>
                </View>
              </Card>
            ))}
          </>
        ) : (
          <>
            <SectionTitle title="À venir" />
            {next.map((s) => {
              const live = s.status === 'aujourdhui' && s.kind === 'Répétition';
              const sharer = memberById(s.sharer);
              return (
                <Card key={s.id} onPress={() => router.push(live ? `/direct/${s.id}` : `/seance/${s.id}`)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <DateBox day={weekdayLabel(s.date)} date={fmtDate(s.date)} live={live} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <T weight="bold">{s.kind}{live ? ' · aujourd’hui' : ''}</T>
                    <T style={{ fontSize: 13, color: colors.muted }}>{s.time} · {CHOIR.place}{sharer ? ` · partage : ${sharer.name}` : ''}</T>
                  </View>
                  <Icon name="chevron" size={18} color={colors.muted} />
                </Card>
              );
            })}
            <SectionTitle title="Rattraper une séance" />
            <T style={{ color: colors.muted, marginTop: -6 }}>Absent ? Tout ce qui a été dit, chanté et demandé est ici.</T>
            {past.map((s) => {
              const n = st.notes[s.id];
              return (
                <Card key={s.id} onPress={() => router.push(`/seance/${s.id}`)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <DateBox day={weekdayLabel(s.date)} date={fmtDate(s.date)} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <T weight="bold">Répétition du {weekdayLabel(s.date).toLowerCase()} {fmtDate(s.date)}</T>
                    {n ? (
                      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                        <Tag label={`${n.summary.length} points clés`} tone="chip" />
                        <Tag label={`${n.homework.length} devoirs`} tone="gold" />
                      </View>
                    ) : (
                      <T style={{ fontSize: 12, color: colors.muted }}>Compte rendu pas encore saisi</T>
                    )}
                  </View>
                  <Icon name="chevron" size={18} color={colors.muted} />
                </Card>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 1 }}>
      <T style={{ fontSize: 11, color: colors.muted }}>{label}</T>
      <T weight="semibold" style={{ fontSize: 13 }}>{value}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: colors.chip, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.surface },
  importIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.nightSoft, alignItems: 'center', justifyContent: 'center' },
  cover: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.night, alignItems: 'center', justifyContent: 'center' },
});
