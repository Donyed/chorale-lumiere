import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, IconName } from '@/components/Icon';
import { Avatar, Button, H, IconButton, MAX_W, T, VoiceBadge } from '@/components/ui';
import { fmtDate, sessionFromId } from '@/data/calendar';
import { CHOIR } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { MEMBERS, memberById } from '@/data/members';
import { actions } from '@/data/store';
import { colors, Voice, voices } from '@/theme/tokens';

export default function Direct() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = sessionFromId(id ?? '');
  const { member: ME, profile, state: st } = useMe();
  const [checked, setChecked] = useState<string | null>(null);
  const [mic, setMic] = useState(false);
  const [cam, setCam] = useState(false);
  const [hand, setHand] = useState(false);
  const [guide, setGuide] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const myVoice: Voice = profile.section && profile.section !== 'M' ? profile.section : 'S';

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  if (!s) return null;
  const conductor = memberById(st.leads['musique']) ?? MEMBERS.find((m) => st.profiles[m.id]?.roleId === 'chef-choeur');
  const marks = st.marks[s.id] ?? {};
  const remote = MEMBERS.filter((m) => marks[m.id] === 'distance');
  const inRoom = MEMBERS.filter((m) => marks[m.id] === 'present' || marks[m.id] === 'retard');
  const notes = st.notes[s.id];
  const already = marks[ME.id] === 'distance';

  const checkIn = () => {
    const now = new Date();
    setChecked(`${now.getHours()}h${String(now.getMinutes()).padStart(2, '0')}`);
    actions.setMark(s.id, ME.id, 'distance');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.night }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={styles.top}>
          <IconButton icon="close" label="Quitter la salle" tone="night" onPress={() => (router.canGoBack() ? router.back() : router.replace('/accueil'))} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={styles.dot} />
              <T weight="bold" style={{ color: '#FFFFFF', fontSize: 13 }}>SALLE DE RÉPÉTITION · {fmtDate(s.date, { weekday: true })} {s.time}</T>
            </View>
            <T style={{ color: colors.onNight, fontSize: 12 }}>{CHOIR.place} · connecté depuis {Math.floor(elapsed / 60)} min</T>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          {/* Caméra du chef */}
          <View style={styles.stage}>
            <View style={styles.stageGlow} />
            {conductor ? <Avatar initials={conductor.initials} color={conductor.color} size={84} ring={colors.gold} /> : <Icon name="music" size={48} color={colors.gold} />}
            <T weight="semibold" style={{ color: '#FFFFFF' }}>{conductor ? `${conductor.name} dirige` : 'Le chef de chœur dirige'}</T>
            <View style={styles.badge}><Icon name="video" size={14} color={colors.night} /><T weight="bold" style={{ fontSize: 11, color: colors.night }}>CAMÉRA DU CHEF</T></View>
          </View>

          <Pressable accessibilityRole="button" onPress={() => router.push('/repetitions')} style={styles.sync}>
            <View style={{ flex: 1, gap: 2 }}>
              <T style={{ color: colors.onNight, fontSize: 12 }}>Chants et pistes par voix</T>
              <H size={18} color="#FFFFFF">Ouvrir le répertoire</H>
            </View>
            <Icon name="chevron" size={20} color={colors.gold} />
          </Pressable>

          <Pressable accessibilityRole="switch" accessibilityState={{ checked: guide }} onPress={() => setGuide(!guide)} style={[styles.guide, guide && { borderColor: voices[myVoice].color }]}>
            <VoiceBadge voice={myVoice} size={34} />
            <View style={{ flex: 1 }}>
              <T weight="semibold" style={{ color: '#FFFFFF' }}>Ma voix-guide dans l’oreille</T>
              <T style={{ color: colors.onNight, fontSize: 12 }}>La piste {voices[myVoice].label.toLowerCase()} suit le direct, à bas volume, pour ne pas te perdre.</T>
            </View>
            <View style={[styles.toggle, guide && { backgroundColor: colors.gold }]}><View style={[styles.knob, guide && { alignSelf: 'flex-end' }]} /></View>
          </Pressable>

          {/* Pointage */}
          {checked || already ? (
            <View style={[styles.sync, { backgroundColor: colors.success }]}>
              <Icon name="check" size={20} color="#FFFFFF" strokeWidth={3} />
              <T weight="semibold" style={{ color: '#FFFFFF', flex: 1 }}>Présence à distance enregistrée{checked ? ` à ${checked}` : ''}</T>
            </View>
          ) : (
            <Button label="Je suis là — pointer ma présence" icon="check" variant="gold" height={52} onPress={checkIn} />
          )}

          {/* Participants */}
          <T weight="semibold" style={{ color: colors.onNight, fontSize: 12, letterSpacing: 1 }}>À DISTANCE · {remote.length}</T>
          <View style={styles.people}>
            {remote.map((m) => (
              <View key={m.id} style={styles.person}>
                <Avatar initials={m.initials} color={m.color} size={44} ring={m.id === ME.id && mic ? colors.success : undefined} />
                <T style={{ color: '#FFFFFF', fontSize: 11 }} numberOfLines={1}>{m.id === ME.id ? 'Toi' : m.name.split(' ')[0]}</T>
              </View>
            ))}
          </View>
          <T weight="semibold" style={{ color: colors.onNight, fontSize: 12, letterSpacing: 1 }}>DANS LA SALLE · {inRoom.length}</T>
          <View style={styles.people}>
            {inRoom.filter((m) => m.id !== ME.id).map((m) => (
              <View key={m.id} style={styles.person}>
                <Avatar initials={m.initials} color={m.color} size={36} />
                <T style={{ color: colors.onNight, fontSize: 11 }} numberOfLines={1}>{m.name.split(' ')[0]}</T>
              </View>
            ))}
          </View>

          <T weight="semibold" style={{ color: colors.onNight, fontSize: 12, letterSpacing: 1 }}>NOTES DU SECRÉTARIAT</T>
          {notes?.summary.length ? notes.summary.map((n, i) => (
            <View key={i} style={styles.note}>
              <T weight="bold" style={{ color: colors.gold, fontSize: 12, width: 20 }}>{i + 1}</T>
              <T style={{ color: '#FFFFFF', flex: 1, lineHeight: 20, fontSize: 14 }}>{n}</T>
            </View>
          )) : <T style={{ color: colors.onNight, fontSize: 13 }}>Le secrétaire ajoute ici ce qui est dit pendant la séance (depuis la page de la séance).</T>}
          <T style={{ color: colors.onNight, fontSize: 11, textAlign: 'center' }}>Simulation : la vidéo et le son en direct seront branchés sur un service de visioconférence.</T>
        </ScrollView>

        <View style={styles.controls}>
          <Ctrl icon={mic ? 'mic' : 'mute'} label={mic ? 'Micro ouvert' : 'Micro coupé'} on={mic} onPress={() => setMic(!mic)} />
          <Ctrl icon="video" label={cam ? 'Caméra' : 'Caméra off'} on={cam} onPress={() => setCam(!cam)} />
          <Ctrl icon="star" label={hand ? 'Main levée' : 'Lever la main'} on={hand} onPress={() => setHand(!hand)} />
          <Ctrl icon="heart" label="Amen" onPress={() => undefined} />
        </View>
      </SafeAreaView>
    </View>
  );
}

function Ctrl({ icon, label, on, onPress }: { icon: IconName; label: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} onPress={onPress} style={{ alignItems: 'center', gap: 4, flex: 1 }}>
      <View style={[styles.ctrl, on && { backgroundColor: colors.gold }]}><Icon name={icon} size={22} color={on ? colors.night : '#FFFFFF'} /></View>
      <T style={{ color: colors.onNight, fontSize: 11 }}>{label}</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.alert },
  body: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 24, gap: 14 },
  stage: { height: 220, borderRadius: 24, backgroundColor: colors.nightSoft, alignItems: 'center', justifyContent: 'center', gap: 10, overflow: 'hidden' },
  stageGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: colors.gold, opacity: 0.08 },
  badge: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.gold, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  sync: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.nightSoft, borderRadius: 18, padding: 14 },
  guide: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 14, borderWidth: 1.5, borderColor: colors.nightLine },
  toggle: { width: 46, height: 28, borderRadius: 14, backgroundColor: colors.nightLine, padding: 3 },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF' },
  people: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  person: { width: 62, alignItems: 'center', gap: 4 },
  note: { flexDirection: 'row', gap: 8, backgroundColor: colors.nightSoft, borderRadius: 14, padding: 12 },
  controls: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.nightLine },
  ctrl: { width: 52, height: 52, borderRadius: 18, backgroundColor: colors.nightSoft, alignItems: 'center', justifyContent: 'center' },
});
