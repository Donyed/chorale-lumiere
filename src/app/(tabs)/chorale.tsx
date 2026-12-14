import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, IconName } from '@/components/Icon';
import { H, layout, T, Tag } from '@/components/ui';
import { todayIso } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { MEMBERS } from '@/data/members';
import { COMMISSIONS } from '@/data/organisation';
import { colors, fonts } from '@/theme/tokens';

export default function Chorale() {
  const { state, isComite } = useMe();
  const today = todayIso();
  const openPoints = state.meetings.flatMap((m) => m.points).filter((p) => !['realise', 'abandonne'].includes(p.status)).length;
  const nextMeetings = state.meetings.filter((m) => m.date >= today).length;
  const dueFollow = state.followups.filter((f) => !f.done && f.nextDate && f.nextDate <= today).length;

  const tiles: { title: string; text: string; icon: IconName; href: string; color: string; badge?: string }[] = [
    { title: 'Réunions', text: `${nextMeetings} à venir · ${openPoints} points en suivi`, icon: 'users', href: '/reunions', color: colors.ember },
    { title: 'Carnet de suivi', text: `${state.carnet.length} activité${state.carnet.length > 1 ? 's' : ''} notée${state.carnet.length > 1 ? 's' : ''}`, icon: 'book', href: '/carnet', color: '#0E7490' },
    { title: 'Commissions', text: `${COMMISSIONS.length} commissions et leurs rôles`, icon: 'grid', href: '/commissions', color: '#7C3AED' },
    { title: 'Membres', text: `${MEMBERS.length} membres · rôles et suivi`, icon: 'user', href: '/membres', color: '#1F8A5B' },
    { title: 'Présences', text: 'Pointage, retards, absences', icon: 'clock', href: '/presences', color: colors.alert },
    { title: 'Finances', text: 'Caisse, cotisations, projets', icon: 'wallet', href: '/finances', color: colors.warn },
    { title: 'Partage biblique', text: 'Calendrier lundi et samedi', icon: 'sun', href: '/partage', color: colors.goldInk },
    { title: 'Publier', text: 'Annonce, communiqué, priorité', icon: 'megaphone', href: '/publier', color: colors.info },
  ];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[layout.page, { paddingBottom: 32 }]}>
        <View style={{ paddingTop: 8 }}>
          <H size={28}>La chorale</H>
          <T style={{ color: colors.muted }}>Gérer, suivre et faire avancer ensemble.</T>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/comite')} style={styles.comite}>
          <View style={styles.comiteGlow} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.comiteIcon}><Icon name="target" size={22} color={colors.night} /></View>
            <View style={{ flex: 1 }}>
              <T style={{ color: '#FFFFFF', fontFamily: fonts.serif, fontSize: 21 }}>Comité de suivi</T>
              <T style={{ color: colors.onNight, fontSize: 13 }}>Veiller sur chaque membre, un par un</T>
            </View>
            <Tag label={isComite ? 'Accès comité' : 'Réservé'} tone={isComite ? 'gold' : 'chip'} icon={isComite ? 'check' : 'clock'} />
          </View>
          {isComite ? <T style={{ color: colors.gold, fontSize: 13 }}>{dueFollow ? `${dueFollow} action${dueFollow > 1 ? 's' : ''} de suivi à faire aujourd’hui` : 'Tableau de bord, membres à suivre, contacts et évaluations'}</T> : null}
        </Pressable>

        <View style={styles.grid}>
          {tiles.map((t) => (
            <Pressable key={t.title} accessibilityRole="button" onPress={() => router.push(t.href as never)} style={({ pressed }) => [styles.tile, { opacity: pressed ? 0.85 : 1 }]}>
              <View style={[styles.tileIcon, { backgroundColor: t.color + '1A' }]}><Icon name={t.icon} size={22} color={t.color} /></View>
              <T weight="bold" style={{ fontSize: 15 }}>{t.title}</T>
              <T style={{ fontSize: 12, color: colors.muted, lineHeight: 17 }}>{t.text}</T>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  comite: { backgroundColor: colors.night, borderRadius: 22, padding: 16, gap: 10, overflow: 'hidden' },
  comiteGlow: { position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: colors.flame, opacity: 0.18 },
  comiteIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '45%', backgroundColor: colors.surface, borderRadius: 20, padding: 14, gap: 6, borderWidth: 1, borderColor: colors.line },
  tileIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
});
