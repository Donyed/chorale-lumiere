import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, H, layout, Logo, SectionTitle, T, Tag } from '@/components/ui';
import { daysBetween, fmtDate, sessionsAround, todayIso, weekdayLabel } from '@/data/calendar';
import { CHOIR } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { displayName, memberById, MEMBERS, SHARING } from '@/data/members';
import { commissionById } from '@/data/organisation';
import { colors, fonts } from '@/theme/tokens';

export default function Accueil() {
  const { member: me, profile, role, state } = useMe();
  const today = todayIso();
  const hour = new Date().getHours();
  const sessions = sessionsAround(0, 14);
  const todaySession = sessions.find((s) => s.status === 'aujourdhui' && s.kind === 'Répétition');
  const next = sessions.find((s) => s.status === 'a-venir');
  const nextShare = SHARING.find((s) => s.date >= today);
  const sharer = memberById(nextShare?.memberId);
  const myShare = SHARING.find((s) => s.memberId === me.id);
  const birthdays = MEMBERS.filter((m) => {
    const b = state.profiles[m.id]?.birthday; // JJ/MM
    if (!b) return false;
    const [d, mo] = b.split('/').map(Number);
    const y = new Date().getFullYear();
    const iso = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const diff = daysBetween(today, iso);
    return diff >= 0 && diff <= 7;
  });
  const myPoints = state.meetings.flatMap((m) => m.points.filter((p) => p.ownerId === me.id && !['realise', 'abandonne'].includes(p.status)).map((p) => ({ p, m })));
  const upcomingActs = state.carnet.filter((a) => a.date >= today && a.status !== 'annulee').sort((a, b) => a.date.localeCompare(b.date));
  const commission = commissionById(profile.commissionId);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <SafeAreaView edges={['top']} style={[layout.page, { paddingTop: 8, gap: 16 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Logo height={40} />
            <View style={{ flex: 1 }}>
              <T weight="bold" style={{ color: '#FFFFFF', fontSize: 15 }}>{CHOIR.name}</T>
              <T style={{ color: colors.onNight, fontSize: 12 }}>{CHOIR.church} · {CHOIR.city}</T>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Mon espace" onPress={() => router.push('/moi')}>
              <Avatar initials={me.initials} color={me.color} size={42} ring={colors.gold} />
            </Pressable>
          </View>
          <View style={{ gap: 2 }}>
            <T style={{ color: colors.onNight, fontSize: 15 }}>{fmtDate(today, { weekday: true, long: true })}</T>
            <H size={30} color="#FFFFFF">{hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'} {me.name}</H>
            <T style={{ color: colors.gold, fontFamily: fonts.serifItalic, fontSize: 16 }}>{CHOIR.motto} — {CHOIR.mottoLine.toLowerCase()}</T>
          </View>

          {todaySession ? (
            <Pressable accessibilityRole="button" onPress={() => router.push(`/direct/${todaySession.id}`)} style={styles.live}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={styles.liveDot} />
                <T weight="bold" style={{ color: colors.night, fontSize: 12, letterSpacing: 1 }}>AUJOURD’HUI · {todaySession.time}</T>
              </View>
              <H size={21} color={colors.night}>Répétition du {weekdayLabel(today).toLowerCase()}</H>
              <T style={{ color: colors.night, opacity: 0.8, fontSize: 14 }}>
                {CHOIR.place}{todaySession.sharer ? ` · Parole : ${memberById(todaySession.sharer)?.name}` : ''}
              </T>
              <View style={styles.join}><Icon name="video" size={18} color="#FFFFFF" /><T weight="semibold" style={{ color: '#FFFFFF' }}>Rejoindre la salle</T></View>
            </Pressable>
          ) : next ? (
            <Pressable accessibilityRole="button" onPress={() => router.push(`/seance/${next.id}`)} style={[styles.live, { backgroundColor: colors.nightSoft }]}>
              <T weight="bold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1 }}>PROCHAINE SÉANCE</T>
              <H size={21} color="#FFFFFF">{next.kind} · {fmtDate(next.date, { weekday: true })}</H>
              <T style={{ color: colors.onNight, fontSize: 14 }}>{next.time} · {CHOIR.place}</T>
            </Pressable>
          ) : null}
        </SafeAreaView>
      </View>

      <View style={[layout.page, { marginTop: 18 }]}>
        {/* Partage biblique */}
        {nextShare && sharer ? (
          <Card onPress={() => router.push('/partage')} style={{ backgroundColor: colors.emberDeep, borderColor: colors.emberDeep }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="book" size={18} color={colors.gold} />
              <T weight="semibold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1, flex: 1 }}>PARTAGE BIBLIQUE · {fmtDate(nextShare.date, { weekday: true }).toUpperCase()}</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar initials={sharer.initials} color={sharer.color} size={44} ring={colors.gold} />
              <View style={{ flex: 1 }}>
                <T style={{ color: '#FFFFFF', fontFamily: fonts.serif, fontSize: 20 }}>{sharer.id === me.id ? 'C’est ton tour !' : displayName(sharer)}</T>
                <T style={{ color: '#FBD9C4', fontSize: 13 }}>{sharer.id === me.id ? 'Prépare la Parole à partager à la chorale.' : 'partage la Parole à la répétition'}</T>
              </View>
            </View>
            {myShare && myShare.memberId === me.id && sharer.id !== me.id ? (
              <T style={{ color: '#FBD9C4', fontSize: 13 }}>Ton tour : {fmtDate(myShare.date, { weekday: true, year: true })}</T>
            ) : null}
          </Card>
        ) : null}

        {birthdays.length ? (
          <Card style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.goldSoft, borderColor: '#F5DDA6' }} onPress={() => router.push('/famille')}>
            <Icon name="cake" size={22} color={colors.goldInk} />
            <T style={{ flex: 1, color: colors.goldInk }}><T weight="bold" style={{ color: colors.goldInk }}>Anniversaires cette semaine : </T>{birthdays.map((m) => `${m.name} (${state.profiles[m.id]?.birthday})`).join(', ')}</T>
          </Card>
        ) : null}

        {/* Mon rôle */}
        <Card onPress={() => router.push('/moi')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.roleIcon}><Icon name="target" size={20} color={colors.ember} /></View>
            <View style={{ flex: 1 }}>
              <T style={{ fontSize: 12, color: colors.muted }}>Mon rôle</T>
              <T weight="bold" style={{ fontSize: 16 }}>{role.title}{commission ? ` · ${commission.name}` : ''}</T>
            </View>
            <Icon name="chevron" size={18} color={colors.muted} />
          </View>
          <T style={{ color: colors.inkSoft, lineHeight: 21 }}>{role.quoi[0]}</T>
          {!profile.section || !profile.commissionId ? <Tag label="Complète ton profil : pupitre et commission" tone="warn" icon="pen" /> : null}
        </Card>

        {myPoints.length ? (
          <>
            <SectionTitle title="Mes points de réunion" action="Tout voir" onAction={() => router.push('/reunions')} />
            {myPoints.slice(0, 3).map(({ p, m }) => (
              <Card key={p.id} onPress={() => router.push(`/reunion/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="check" size={18} color={colors.ember} />
                <View style={{ flex: 1 }}>
                  <T weight="semibold">{p.title}</T>
                  <T style={{ fontSize: 12, color: colors.muted }}>{m.title}{p.due ? ` · avant le ${fmtDate(p.due)}` : ''}</T>
                </View>
              </Card>
            ))}
          </>
        ) : null}

        <SectionTitle title="Annonces & communiqués" action="Publier" onAction={() => router.push('/publier')} />
        {state.announcements.slice(0, 4).map((a) => {
          const author = memberById(a.author);
          return (
            <Card key={a.id} style={a.pinned ? { borderColor: colors.gold, borderWidth: 1.5 } : undefined}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Tag label={a.kind} tone={a.kind === 'Communiqué' ? 'ember' : a.kind === 'Rappel' ? 'warn' : a.kind === 'Priorité' ? 'alert' : 'gold'} icon={a.pinned ? 'pin' : undefined} />
                <T style={{ fontSize: 12, color: colors.muted, flex: 1 }}>{fmtDate(a.date)}</T>
              </View>
              <T weight="bold" style={{ fontSize: 16 }}>{a.title}</T>
              <T style={{ color: colors.inkSoft, lineHeight: 21 }}>{a.body}</T>
              {author ? <T style={{ fontSize: 12, color: colors.muted }}>{displayName(author)}</T> : null}
            </Card>
          );
        })}

        <SectionTitle title="Au programme" action="Carnet" onAction={() => router.push('/carnet')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {upcomingActs.map((a) => (
            <Pressable key={a.id} accessibilityRole="button" onPress={() => router.push(`/activite/${a.id}`)} style={[styles.event, { borderColor: colors.gold }]}>
              <Tag label={a.kind} tone="gold" />
              <T weight="display" style={{ fontSize: 20 }}>{fmtDate(a.date, { weekday: true })}</T>
              <T weight="semibold" style={{ fontSize: 13 }} numberOfLines={2}>{a.title}</T>
            </Pressable>
          ))}
          {sessions.filter((s) => s.status === 'a-venir').slice(0, 6).map((s) => (
            <Pressable key={s.id} accessibilityRole="button" onPress={() => router.push(`/seance/${s.id}`)} style={styles.event}>
              <Tag label={s.kind} tone={s.kind === 'Culte' ? 'gold' : 'ember'} />
              <T weight="display" style={{ fontSize: 20 }}>{fmtDate(s.date, { weekday: true })}</T>
              <T style={{ fontSize: 13, color: colors.muted }}>{s.time}{s.sharer ? ` · Parole : ${memberById(s.sharer)?.name}` : ''}</T>
            </Pressable>
          ))}
        </ScrollView>

        <Button label="Ouvrir l’espace de gestion de la chorale" icon="grid" variant="outline" onPress={() => router.push('/chorale')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.night, paddingBottom: 22, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  heroGlow: { position: 'absolute', right: -80, top: -60, width: 280, height: 280, borderRadius: 140, backgroundColor: colors.flame, opacity: 0.16 },
  live: { backgroundColor: colors.gold, borderRadius: 22, padding: 16, gap: 8 },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.alert },
  join: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: colors.night, paddingHorizontal: 16, height: 44, borderRadius: 14, marginTop: 4 },
  roleIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.emberSoft, alignItems: 'center', justifyContent: 'center' },
  event: { width: 190, backgroundColor: colors.surface, borderRadius: 20, padding: 14, gap: 6, borderWidth: 1, borderColor: colors.line },
});
