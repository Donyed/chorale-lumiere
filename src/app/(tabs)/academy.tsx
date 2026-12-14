import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Ring } from '@/components/charts';
import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, H, layout, Progress, SectionTitle, T, Tag } from '@/components/ui';
import { ACADEMY_SOURCE, academyStatus, lessonKey, MENTOR_METHOD, TOTAL_LESSONS, VOLUMES } from '@/data/academy';
import { useMe } from '@/data/hooks';
import { MEMBERS, memberById } from '@/data/members';
import { actions } from '@/data/store';
import { colors } from '@/theme/tokens';

export default function Academy() {
  const { member: me, profile, state: s } = useMe();
  const done = s.academy[me.id] ?? {};
  const st = academyStatus(done);
  const [open, setOpen] = useState(st.current.id);
  const vol = VOLUMES.find((v) => v.id === open)!;
  const mentor = memberById(profile.mentorId);
  const disciples = MEMBERS.filter((m) => s.profiles[m.id]?.mentorId === me.id);
  const started = MEMBERS.filter((m) => academyStatus(s.academy[m.id] ?? {}).total > 0).length;

  const openPdf = (path: string) => {
    if (Platform.OS === 'web') Linking.openURL(path);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.hero}>
        <SafeAreaView edges={['top']} style={[layout.page, { paddingTop: 8, gap: 16 }]}>
          <View>
            <T weight="semibold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 2 }}>LUMIÈRE ACADEMY</T>
            <H size={28} color="#FFFFFF">La Nouvelle Vie en Christ</H>
            <T style={{ color: colors.onNight, marginTop: 4, lineHeight: 21 }}>Cinq niveaux, {TOTAL_LESSONS} leçons : connaître Dieu et Christ en profondeur, découvrir ses dons, grandir jusqu’à la maturité.</T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Ring value={st.ratio} size={86} label={`${st.total}/${TOTAL_LESSONS}`} />
            <View style={{ flex: 1, gap: 4 }}>
              <T style={{ color: colors.onNight, fontSize: 13 }}>Ton niveau</T>
              <H size={22} color="#FFFFFF">{st.current.level}</H>
              <T style={{ color: colors.gold }}>{st.next ? `Prochaine leçon : ${st.next.title}` : 'Parcours terminé — gloire à Dieu !'}</T>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {VOLUMES.map((v, i) => {
              const state = i < st.levelIndex ? 'done' : i === st.levelIndex ? 'now' : 'next';
              return (
                <Pressable key={v.id} accessibilityRole="button" accessibilityLabel={`Niveau ${v.level}`} onPress={() => setOpen(v.id)} style={{ flex: 1, gap: 6 }}>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: state === 'next' ? colors.nightLine : state === 'done' ? colors.gold : '#FFFFFF' }} />
                  <T weight={open === v.id ? 'bold' : 'medium'} style={{ fontSize: 10.5, color: state === 'next' ? colors.onNight : '#FFFFFF' }} numberOfLines={1}>{v.level}</T>
                </Pressable>
              );
            })}
          </View>
        </SafeAreaView>
      </View>

      <View style={[layout.page, { marginTop: 18 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {VOLUMES.map((v, i) => {
            const n = v.lessons.filter((l) => done[lessonKey(v.id, l.n)]).length;
            const on = open === v.id;
            return (
              <Pressable key={v.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setOpen(v.id)} style={[styles.vol, on && { borderColor: v.color, borderWidth: 2 }]}>
                <View style={[styles.volBadge, { backgroundColor: v.color }]}><T weight="display" style={{ color: '#FFFFFF', fontSize: 16 }}>{i + 1}</T></View>
                <T weight="bold" style={{ fontSize: 14 }}>{v.level}</T>
                <T style={{ fontSize: 11, color: colors.muted }} numberOfLines={2}>{v.title}</T>
                <Progress value={n / v.lessons.length} color={v.color} height={5} />
                <T style={{ fontSize: 11, color: colors.muted }}>{n}/{v.lessons.length} leçons</T>
              </Pressable>
            );
          })}
        </ScrollView>

        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <T weight="bold" style={{ color: vol.color, fontSize: 12, letterSpacing: 1 }}>VOLUME {VOLUMES.indexOf(vol) + 1} · {vol.level.toUpperCase()}</T>
              <H size={19}>{vol.title}</H>
              <T style={{ fontSize: 13, color: colors.muted }}>{vol.theme}</T>
            </View>
          </View>
          {Platform.OS === 'web' ? (
            <Button label="Ouvrir le manuel (PDF)" icon="book" variant="outline" height={42} onPress={() => openPdf(vol.pdf)} />
          ) : (
            <T style={{ fontSize: 12, color: colors.muted }}>Le manuel PDF s’ouvre depuis la version web de Lumière.</T>
          )}
          <View style={{ gap: 2 }}>
            {vol.lessons.map((l) => {
              const key = lessonKey(vol.id, l.n);
              const ok = !!done[key];
              return (
                <Pressable key={key} accessibilityRole="checkbox" accessibilityState={{ checked: ok }} accessibilityLabel={`Leçon ${l.n} : ${l.title}`} onPress={() => actions.toggleLesson(me.id, key)} style={styles.lesson}>
                  <View style={[styles.check, ok && { backgroundColor: vol.color, borderColor: vol.color }]}>
                    {ok ? <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} /> : <T weight="bold" style={{ fontSize: 11, color: colors.muted }}>{l.n}</T>}
                  </View>
                  <View style={{ flex: 1 }}>
                    <T weight="semibold" style={{ fontSize: 14, color: ok ? colors.muted : colors.ink }}>{l.title}</T>
                    {l.verse ? <T style={{ fontSize: 12, color: colors.muted }}>À mémoriser : {l.verse}</T> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
          <T style={{ fontSize: 12, color: colors.muted }}>Coche une leçon quand tu l’as étudiée avec ton mentor et que tu récites le verset.</T>
        </Card>

        <SectionTitle title="Mon mentor" />
        <Card>
          {mentor ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar initials={mentor.initials} color={mentor.color} size={40} />
              <View style={{ flex: 1 }}>
                <T weight="semibold">{mentor.name}</T>
                <T style={{ fontSize: 12, color: colors.muted }}>Une rencontre par semaine, une leçon à la fois.</T>
              </View>
            </View>
          ) : (
            <T style={{ fontSize: 14, color: colors.inkSoft }}>Pas encore de mentor. Le comité de suivi attribue un mentor à chaque membre depuis sa fiche.</T>
          )}
        </Card>

        {disciples.length ? (
          <>
            <SectionTitle title={`Mes disciples (${disciples.length})`} />
            <Card style={{ gap: 12 }}>
              {disciples.map((m) => {
                const d = academyStatus(s.academy[m.id] ?? {});
                return (
                  <Pressable key={m.id} accessibilityRole="button" onPress={() => router.push(`/membre/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Avatar initials={m.initials} color={m.color} size={36} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <T weight="semibold" style={{ fontSize: 14 }}>{m.name}</T>
                      <Progress value={d.ratio} color={d.current.color} height={5} />
                    </View>
                    <Tag label={d.current.level} tone="chip" />
                  </Pressable>
                );
              })}
            </Card>
          </>
        ) : null}

        <SectionTitle title="Méthode du mentor" />
        <Card>
          {MENTOR_METHOD.map((m, i) => (
            <View key={m} style={{ flexDirection: 'row', gap: 10 }}>
              <T weight="bold" style={{ color: colors.ember, width: 16 }}>{i + 1}</T>
              <T style={{ flex: 1, fontSize: 14, color: colors.inkSoft }}>{m}</T>
            </View>
          ))}
        </Card>

        <T style={{ fontSize: 12, color: colors.muted, textAlign: 'center' }}>{started} membre{started > 1 ? 's' : ''} sur {MEMBERS.length} ont commencé le parcours.</T>
        <T style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }}>Source : {ACADEMY_SOURCE}. Manuels reproduits sans modification.</T>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.night, paddingBottom: 22, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  vol: { width: 150, backgroundColor: colors.surface, borderRadius: 18, padding: 12, gap: 6, borderWidth: 1, borderColor: colors.line },
  volBadge: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  lesson: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, minHeight: 44 },
  check: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: colors.lineStrong, alignItems: 'center', justifyContent: 'center' },
});
