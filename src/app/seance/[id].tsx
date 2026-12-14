import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, Empty, H, Input, Screen, T, Tag } from '@/components/ui';
import { fmtDate, sessionFromId, weekdayLabel } from '@/data/calendar';
import { CHOIR } from '@/data/choir';
import { useMe } from '@/data/hooks';
import { MEMBERS, memberById } from '@/data/members';
import { actions, Mark, MARKS } from '@/data/store';
import { colors } from '@/theme/tokens';

const lines = (t: string) => t.split('\n').map((x) => x.trim()).filter(Boolean);

export default function Seance() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = sessionFromId(id ?? '');
  const { member: me, state: st, isComite } = useMe();
  const notes = s ? st.notes[s.id] : undefined;
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState((notes?.summary ?? []).join('\n'));
  const [homework, setHomework] = useState((notes?.homework ?? []).join('\n'));
  const [ref, setRef] = useState(notes?.word?.ref ?? '');
  const [word, setWord] = useState(notes?.word?.text ?? '');

  if (!s) return <Screen title="Séance introuvable"><Button label="Retour" onPress={() => router.back()} /></Screen>;
  const past = s.status !== 'a-venir';
  const sharer = memberById(s.sharer);
  const marks = st.marks[s.id] ?? {};
  const myMark = marks[me.id];
  const counts = (Object.keys(MARKS) as Mark[]).map((m) => [m, Object.values(marks).filter((x) => x === m).length] as const);

  const save = () => {
    actions.setNotes(s.id, { summary: lines(summary), homework: lines(homework), word: ref.trim() ? { ref: ref.trim(), text: word.trim() } : undefined });
    setEditing(false);
  };

  return (
    <Screen title={`${s.kind} du ${weekdayLabel(s.date).toLowerCase()} ${fmtDate(s.date)}`} subtitle={`${s.time} · ${CHOIR.place}`}>
      {sharer ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }} onPress={() => router.push('/partage')}>
          <Avatar initials={sharer.initials} color={sharer.color} size={40} />
          <View style={{ flex: 1 }}>
            <T weight="semibold" style={{ color: colors.goldInk, fontSize: 12, letterSpacing: 1 }}>PARTAGE BIBLIQUE</T>
            <T weight="semibold">{sharer.name}</T>
          </View>
          <Icon name="book" size={18} color={colors.goldInk} />
        </Card>
      ) : null}

      {editing ? (
        <Card>
          <H size={17}>Compte rendu de la séance</H>
          <Input label="Ce qui a été dit (un point par ligne)" value={summary} onChangeText={setSummary} multiline placeholder={'Le refrain se chante piano la 2e fois\nRespiration après « gloire »'} />
          <Input label="Devoirs pour la prochaine fois (un par ligne)" value={homework} onChangeText={setHomework} multiline placeholder="Mémoriser le couplet 2 (ténors)" />
          <Input label="Parole partagée : référence" value={ref} onChangeText={setRef} placeholder="ex. Psaume 100.2" />
          <Input label="Parole partagée : texte ou exhortation" value={word} onChangeText={setWord} multiline />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setEditing(false)} />
            <Button label="Enregistrer" style={{ flex: 1 }} onPress={save} />
          </View>
        </Card>
      ) : null}

      {!editing && notes?.word ? (
        <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Icon name="book" size={18} color={colors.gold} />
            <T weight="semibold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1 }}>PAROLE PARTAGÉE · {notes.word.ref.toUpperCase()}</T>
          </View>
          {notes.word.text ? <T weight="semibold" style={{ fontSize: 17, lineHeight: 24, color: '#FFFFFF' }}>{notes.word.text}</T> : null}
        </Card>
      ) : null}

      {past && !editing ? (
        notes ? (
          <>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name="sparkle" size={18} color={colors.ember} />
                <H size={17} style={{ flex: 1 }}>Ce qui a été dit</H>
                <Tag label="Secrétariat" tone="ember" />
              </View>
              {notes.summary.map((p, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={styles.bullet} />
                  <T style={{ flex: 1, color: colors.inkSoft, lineHeight: 22 }}>{p}</T>
                </View>
              ))}
            </Card>
            {notes.homework.length ? (
              <Card>
                <H size={17}>À travailler pour la prochaine fois</H>
                {notes.homework.map((h, i) => {
                  const key = `${me.id}:${s.id}-${i}`;
                  const ok = !!st.homeworkDone[key];
                  return (
                    <Pressable key={key} accessibilityRole="checkbox" accessibilityState={{ checked: ok }} onPress={() => actions.toggleHomework(key)} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 4 }}>
                      <View style={[styles.check, ok && { backgroundColor: colors.success, borderColor: colors.success }]}>{ok ? <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} /> : null}</View>
                      <T style={{ flex: 1, lineHeight: 21, color: ok ? colors.muted : colors.ink, textDecorationLine: ok ? 'line-through' : 'none' }}>{h}</T>
                    </Pressable>
                  );
                })}
              </Card>
            ) : null}
          </>
        ) : (
          <Empty icon="pen" title="Compte rendu pas encore saisi" text="Le secrétaire note ici ce qui a été dit, les devoirs et la Parole partagée, pour ceux qui étaient absents." />
        )
      ) : null}

      {isComite && !editing ? <Button label={notes ? 'Modifier le compte rendu' : 'Rédiger le compte rendu'} icon="pen" variant="outline" onPress={() => setEditing(true)} /> : null}

      {!past ? (
        <Card>
          <H size={17}>Seras-tu là ?</H>
          <T style={{ color: colors.muted, fontSize: 13 }}>Si tu ne peux pas venir, excuse-toi à l’avance : la commission Discipline le voit.</T>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Button label={myMark === 'excuse' ? 'Excusé ✓' : 'Je m’excuse'} height={42} variant={myMark === 'excuse' ? 'primary' : 'outline'} onPress={() => actions.setMark(s.id, me.id, myMark === 'excuse' ? null : 'excuse')} />
          </View>
          <T style={{ color: colors.muted, fontSize: 12 }}>À distance ? Le jour même, rejoins la salle en direct (bouton central) : ta présence est notée.</T>
        </Card>
      ) : null}

      {past ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <H size={17} style={{ flex: 1 }}>Présences</H>
            <Pressable accessibilityRole="button" onPress={() => router.push('/presences')} hitSlop={8}><T weight="semibold" style={{ color: colors.ember, fontSize: 14 }}>Pointer</T></Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            {counts.map(([m, n]) => (
              <View key={m} style={[styles.count, { backgroundColor: MARKS[m].soft }]}>
                <T weight="display" style={{ fontSize: 18, color: MARKS[m].color }}>{n}</T>
                <T weight="medium" style={{ fontSize: 11, color: MARKS[m].color }}>{MARKS[m].label}</T>
              </View>
            ))}
          </View>
          <T style={{ fontSize: 12, color: colors.muted }}>{Object.keys(marks).length} pointés sur {MEMBERS.length} membres</T>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bullet: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gold, marginTop: 8 },
  check: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: colors.lineStrong, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  count: { flexGrow: 1, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center' },
});
