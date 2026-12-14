import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Waveform } from '@/components/charts';
import { Icon } from '@/components/Icon';
import { Button, Card, Chip, H, IconButton, MAX_W, T, Tag, VoiceBadge } from '@/components/ui';
import { useMe } from '@/data/hooks';
import { songById } from '@/data/songs';
import { colors, formatTime, Voice, voices } from '@/theme/tokens';

type TrackId = Voice | 'I';
const TRACKS: TrackId[] = ['S', 'A', 'T', 'B', 'I'];
const SPEEDS = [0.5, 0.75, 0.9, 1];

const trackInfo = (t: TrackId) =>
  t === 'I' ? { label: 'Musique', short: '♪', color: colors.inkSoft, soft: colors.chip } : voices[t];

export default function Chant() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const song = songById(id ?? '');
  const { profile } = useMe();
  const myVoice: Voice = profile.section && profile.section !== 'M' ? profile.section : 'S';

  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState<number | null>(null);
  const [mute, setMute] = useState<Record<TrackId, boolean>>({ S: false, A: false, T: false, B: false, I: false });
  const [solo, setSolo] = useState<TrackId | null>(null);
  const [pane, setPane] = useState<'paroles' | 'musiciens' | 'structure'>('paroles');
  const [selfScore, setSelfScore] = useState(0);
  const [presetOn, setPresetOn] = useState<'seule' | 'sans' | 'tutti' | 'accomp' | null>('tutti');
  const [waveW, setWaveW] = useState(200);
  const [scrubW, setScrubW] = useState(300);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!song || !playing) return;
    timer.current = setInterval(() => {
      setTime((t) => {
        const next = t + 0.25 * speed;
        if (loop !== null) {
          const sec = song.sections[loop];
          return next >= sec.end ? sec.start : next;
        }
        if (next >= song.duration) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 250);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, speed, loop, song]);

  if (!song) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <T>Chant introuvable.</T>
        <Button label="Retour" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const audible = (t: TrackId) => (solo ? solo === t : !mute[t]);
  const progress = time / song.duration;
  const currentSection = song.sections.findIndex((s) => time >= s.start && time < s.end);
  const currentLine = [...song.lyrics].reverse().find((l) => l.t <= time);

  const preset = (name: 'seule' | 'sans' | 'tutti' | 'accomp') => {
    setPresetOn(name);
    setSolo(null);
    if (name === 'seule') setSolo(myVoice);
    if (name === 'tutti') setMute({ S: false, A: false, T: false, B: false, I: false });
    if (name === 'sans') setMute({ S: false, A: false, T: false, B: false, I: false, [myVoice]: true });
    if (name === 'accomp') setMute({ S: true, A: true, T: true, B: true, I: false, [myVoice]: false });
  };

  const seek = (e: { nativeEvent: { locationX: number } }) => {
    const x = e.nativeEvent.locationX;
    setTime(Math.max(0, Math.min(song.duration - 1, (x / scrubW) * song.duration)));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.ground }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Lecteur (fond nuit) */}
        <View style={styles.player}>
          <SafeAreaView edges={['top']} style={styles.inner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconButton icon="back" label="Retour" tone="night" onPress={() => (router.canGoBack() ? router.back() : router.replace('/repetitions'))} />
              <View style={{ flex: 1 }}>
                <H size={21} color="#FFFFFF">{song.title}</H>
                <T style={{ color: colors.onNight, fontSize: 13 }}>{song.key} · {song.tempo} bpm · {song.meter} · {song.language}</T>
              </View>
            </View>

            {/* Ligne de temps avec sections */}
            <View style={{ gap: 6 }}>
              <View
                onLayout={(e: LayoutChangeEvent) => setScrubW(e.nativeEvent.layout.width)}
                onStartShouldSetResponder={() => true}
                onResponderGrant={seek}
                onResponderMove={seek}
                accessibilityRole="adjustable"
                accessibilityLabel="Position dans le chant"
                accessibilityValue={{ text: formatTime(time) }}
                style={styles.scrub}>
                {song.sections.map((s, i) => (
                  <View key={s.name} style={{ position: 'absolute', left: (s.start / song.duration) * scrubW, width: ((s.end - s.start) / song.duration) * scrubW - 2, top: 0, bottom: 0, borderRadius: 4, backgroundColor: loop === i ? 'rgba(242,179,61,0.35)' : 'rgba(255,255,255,0.08)' }} />
                ))}
                <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: progress * scrubW, backgroundColor: 'rgba(242,179,61,0.55)', borderRadius: 4 }} />
                <View style={{ position: 'absolute', left: progress * scrubW - 1, top: -4, bottom: -4, width: 3, borderRadius: 2, backgroundColor: colors.gold }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T weight="semibold" style={{ color: '#FFFFFF', fontSize: 12 }}>{formatTime(time)}</T>
                <T weight="semibold" style={{ color: colors.gold, fontSize: 12 }}>{currentSection >= 0 ? song.sections[currentSection].name : ''}{loop !== null ? ' · en boucle' : ''}</T>
                <T style={{ color: colors.onNight, fontSize: 12 }}>{formatTime(song.duration)}</T>
              </View>
            </View>

            {/* Transport */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
              <IconButton icon="skipBack" label="Reculer de 5 secondes" tone="night" onPress={() => setTime((t) => Math.max(0, t - 5))} />
              <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Lecture'} onPress={() => setPlaying((p) => !p)} style={styles.play}>
                <Icon name={playing ? 'pause' : 'play'} size={30} color={colors.night} />
              </Pressable>
              <IconButton icon="skipFwd" label="Avancer de 5 secondes" tone="night" onPress={() => setTime((t) => Math.min(song.duration - 1, t + 5))} />
            </View>

            {/* Parole en cours */}
            <View style={styles.nowLine}>
              {currentLine ? (
                <>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {(currentLine.voices === 'tutti' ? (['S', 'A', 'T', 'B'] as Voice[]) : currentLine.voices).map((v) => <VoiceBadge key={v} voice={v} size={20} />)}
                  </View>
                  <T weight="semibold" style={{ color: '#FFFFFF', fontSize: 16, flex: 1 }}>{currentLine.text}</T>
                </>
              ) : (
                <T style={{ color: colors.onNight }}>Introduction…</T>
              )}
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.page}>
          {/* Préréglages */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label={`Ma voix seule (${voices[myVoice].label})`} active={presetOn === 'seule'} color={voices[myVoice].color} onPress={() => preset('seule')} />
            <Chip label="Chanter avec (sans ma voix)" active={presetOn === 'sans'} onPress={() => preset('sans')} />
            <Chip label="Ma voix + instruments" active={presetOn === 'accomp'} onPress={() => preset('accomp')} />
            <Chip label="Tutti" active={presetOn === 'tutti'} onPress={() => preset('tutti')} />
          </ScrollView>

          {/* Table de mixage */}
          <Card style={{ gap: 4, paddingVertical: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <H size={17}>Pistes séparées</H>
              <Tag label={song.example ? "Exemple · pistes simulées" : "Séparation IA · validée"} tone={song.example ? "info" : "success"} icon="check" />
            </View>
            {TRACKS.map((t) => {
              const info = trackInfo(t);
              const on = audible(t);
              return (
                <View key={t} style={styles.track}>
                  <View style={{ width: 104, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: info.soft, alignItems: 'center', justifyContent: 'center' }}>
                      <T weight="bold" style={{ fontSize: 12, color: info.color }}>{info.short}</T>
                    </View>
                    <T weight={t === myVoice ? 'bold' : 'medium'} style={{ fontSize: 13 }} numberOfLines={1}>{info.label}</T>
                  </View>
                  <View style={{ flex: 1 }} onLayout={(e) => setWaveW(e.nativeEvent.layout.width)}>
                    <Waveform seed={TRACKS.indexOf(t) + 1} width={waveW} height={30} color={info.color} progress={progress} muted={!on} />
                  </View>
                  <Pressable accessibilityRole="switch" accessibilityState={{ checked: solo === t }} accessibilityLabel={`Solo ${info.label}`} onPress={() => { setPresetOn(null); setSolo(solo === t ? null : t); }} style={[styles.sm, solo === t && { backgroundColor: colors.gold }]}>
                    <T weight="bold" style={{ fontSize: 12, color: solo === t ? colors.night : colors.muted }}>S</T>
                  </Pressable>
                  <Pressable accessibilityRole="switch" accessibilityState={{ checked: mute[t] }} accessibilityLabel={`Couper ${info.label}`} onPress={() => { setPresetOn(null); setMute({ ...mute, [t]: !mute[t] }); }} style={[styles.sm, mute[t] && { backgroundColor: colors.alert }]}>
                    <Icon name={mute[t] ? 'mute' : 'volume'} size={15} color={mute[t] ? '#FFFFFF' : colors.muted} />
                  </Pressable>
                </View>
              );
            })}
          </Card>

          {/* Tempo et boucle */}
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="tempo" size={18} color={colors.ember} />
              <T weight="bold" style={{ flex: 1 }}>Vitesse</T>
              <T style={{ color: colors.muted, fontSize: 13 }}>{Math.round(song.tempo * speed)} bpm · même tonalité</T>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {SPEEDS.map((s) => <Chip key={s} label={`${Math.round(s * 100)} %`} active={speed === s} onPress={() => setSpeed(s)} />)}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <Icon name="loop" size={18} color={colors.ember} />
              <T weight="bold" style={{ flex: 1 }}>Boucler une section</T>
              {loop !== null ? <Pressable onPress={() => setLoop(null)} hitSlop={8}><T weight="semibold" style={{ color: colors.ember, fontSize: 13 }}>Arrêter</T></Pressable> : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {song.sections.map((s, i) => (
                <Chip key={s.name} label={s.name} active={loop === i} color={colors.ember} onPress={() => { setLoop(loop === i ? null : i); setTime(s.start); }} />
              ))}
            </View>
          </Card>

          {/* Onglets de contenu */}
          <View style={styles.segment}>
            {(['paroles', 'musiciens', 'structure'] as const).map((k) => (
              <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: pane === k }} onPress={() => setPane(k)} style={[styles.segBtn, pane === k && styles.segOn]}>
                <T weight="semibold" style={{ color: pane === k ? colors.ink : colors.muted, fontSize: 14 }}>{{ paroles: 'Paroles', musiciens: 'Musiciens', structure: 'Ma voix' }[k]}</T>
              </Pressable>
            ))}
          </View>

          {pane === 'paroles' && (
            <Card style={{ gap: 4 }}>
              {song.lyrics.map((l) => {
                const active = l === currentLine;
                const vs = l.voices === 'tutti' ? null : l.voices;
                const mine = !vs || vs.includes(myVoice);
                return (
                  <Pressable key={l.t} accessibilityRole="button" onPress={() => setTime(l.t)} style={[styles.lyric, active && { backgroundColor: colors.goldSoft }]}>
                    <T style={{ width: 40, fontSize: 12, color: colors.muted }}>{formatTime(l.t)}</T>
                    <View style={{ flex: 1, gap: 4 }}>
                      <T weight={mine ? 'semibold' : 'regular'} style={{ color: mine ? colors.ink : colors.muted, fontSize: 15 }}>{l.text}</T>
                      <View style={{ flexDirection: 'row', gap: 4 }}>
                        {vs ? vs.map((v) => <VoiceBadge key={v} voice={v} size={18} />) : <Tag label="Tutti" tone="chip" />}
                      </View>
                    </View>
                  </Pressable>
                );
              })}
              <T style={{ fontSize: 12, color: colors.muted }}>En gras : ce que chante ton pupitre. Touche une ligne pour y aller.</T>
            </Card>
          )}

          {pane === 'musiciens' && (
            <>
              <Card>
                <H size={17}>Grille d’accords</H>
                {song.chords.map((c) => (
                  <View key={c.section} style={{ gap: 4 }}>
                    <T weight="semibold" style={{ fontSize: 13, color: colors.ember }}>{c.section}</T>
                    <View style={styles.chords}><T weight="semibold" style={{ fontSize: 15, letterSpacing: 0.5 }}>{c.progression}</T></View>
                  </View>
                ))}
              </Card>
              <Card>
                <H size={17}>Notes d’entrée & intervalles</H>
                {(Object.keys(voices) as Voice[]).map((v) => (
                  <View key={v} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                    <VoiceBadge voice={v} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <T weight="semibold">{song.entries[v].note} <T style={{ color: colors.muted, fontSize: 13 }}>· {song.entries[v].interval}</T></T>
                      <T style={{ fontSize: 13, color: colors.inkSoft }}>{song.entries[v].tip}</T>
                    </View>
                  </View>
                ))}
              </Card>
              <Card>
                <H size={17}>Coupures, respirations, nuances</H>
                {song.cuts.map((c, i) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={styles.cutNum}><T weight="bold" style={{ fontSize: 12, color: colors.goldInk }}>{i + 1}</T></View>
                    <T style={{ flex: 1, color: colors.inkSoft, lineHeight: 21 }}>{c}</T>
                  </View>
                ))}
              </Card>
            </>
          )}

          {pane === 'structure' && (
            <>
              <Card>
                <H size={17}>Structure du chant</H>
                {song.sections.map((s, i) => (
                  <Pressable key={s.name} accessibilityRole="button" onPress={() => setTime(s.start)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 4 }}>
                    <View style={[styles.cutNum, { backgroundColor: currentSection === i ? colors.gold : colors.emberSoft }]}><T weight="bold" style={{ fontSize: 12, color: colors.emberDeep }}>{i + 1}</T></View>
                    <View style={{ flex: 1 }}>
                      <T weight="semibold">{s.name} <T style={{ fontSize: 12, color: colors.muted }}>{formatTime(s.start)}–{formatTime(s.end)}</T></T>
                      {s.note ? <T style={{ fontSize: 13, color: colors.inkSoft }}>{s.note}</T> : null}
                    </View>
                  </Pressable>
                ))}
              </Card>
              <Card>
                <H size={17}>Où en es-tu sur ce chant ?</H>
                <T style={{ color: colors.muted, fontSize: 13 }}>Ton chef de pupitre voit ton auto-évaluation et peut t’écouter.</T>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n} sur 5`} onPress={() => setSelfScore(n)} hitSlop={4}>
                      <Icon name="star" size={30} color={n <= selfScore ? colors.gold : colors.lineStrong} />
                    </Pressable>
                  ))}
                </View>
                <Button label="M'enregistrer et l'envoyer à mon chef de pupitre" icon="mic" variant="outline" />
              </Card>
            </>
          )}
          <T style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }}>
            Démo : la lecture est simulée. Les pistes audio réelles arrivent avec le serveur de séparation des voix.
          </T>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  player: { backgroundColor: colors.night, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, paddingBottom: 20 },
  inner: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8, gap: 18 },
  scrub: { height: 26, borderRadius: 6, backgroundColor: colors.nightSoft },
  play: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  nowLine: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.nightSoft, borderRadius: 16, padding: 12, minHeight: 52 },
  page: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 16, gap: 14 },
  track: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  sm: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', backgroundColor: colors.chip, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.surface },
  lyric: { flexDirection: 'row', gap: 8, padding: 8, borderRadius: 12 },
  chords: { backgroundColor: colors.ground, borderRadius: 12, padding: 12 },
  cutNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
});
