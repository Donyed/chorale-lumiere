import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Avatar, Button, Card, Chip, Empty, H, Input, layout, T, Tag } from '@/components/ui';
import { fmtDate, todayIso } from '@/data/calendar';
import { useMe } from '@/data/hooks';
import { FORUM_CATEGORIES } from '@/data/labels';
import { MEMBERS, memberById } from '@/data/members';
import { actions } from '@/data/store';
import { colors } from '@/theme/tokens';

type Cat = (typeof FORUM_CATEGORIES)[number];

export default function Famille() {
  const { member: me, state: s } = useMe();
  const [cat, setCat] = useState<Cat | 'Tout'>('Tout');
  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [newCat, setNewCat] = useState<Cat>('Vie de la chorale');
  const list = s.threads.filter((t) => cat === 'Tout' || t.category === cat);

  // Anniversaires du mois (dates renseignées par chacun dans « Mon espace »).
  const month = todayIso().slice(5, 7);
  const day = Number(todayIso().slice(8, 10));
  const birthdays = MEMBERS.map((m) => ({ m, b: s.profiles[m.id]?.birthday }))
    .filter((x): x is { m: (typeof MEMBERS)[number]; b: string } => !!x.b && x.b.slice(3, 5) === month)
    .sort((a, b) => a.b.localeCompare(b.b));

  const post = () => {
    actions.newThread({ category: newCat, title: title.trim(), body: body.trim(), author: me.id });
    setTitle('');
    setBody('');
    setComposing(false);
    setCat('Tout');
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[layout.page, { paddingBottom: 32 }]}>
        <View style={{ paddingTop: 8 }}>
          <H size={28}>La famille</H>
          <T style={{ color: colors.muted }}>Notre espace privé, loin du bruit de WhatsApp et Facebook.</T>
        </View>

        <Card style={{ backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="cake" size={20} color={colors.goldInk} />
            <T weight="bold" style={{ color: colors.goldInk, flex: 1 }}>Anniversaires du mois</T>
          </View>
          {birthdays.length ? (
            birthdays.map(({ m, b }) => {
              const today = Number(b.slice(0, 2)) === day;
              return (
                <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar initials={m.initials} color={m.color} size={32} />
                  <T weight={today ? 'bold' : 'regular'} style={{ flex: 1 }}>{m.name}</T>
                  <T weight="semibold" style={{ color: colors.goldInk }}>{today ? 'Aujourd’hui !' : b}</T>
                </View>
              );
            })
          ) : (
            <T style={{ fontSize: 13, color: colors.inkSoft }}>Aucun anniversaire renseigné ce mois-ci. Ajoute le tien dans « Mon espace ».</T>
          )}
        </Card>

        <Card onPress={() => router.push('/partage')} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.icon}><Icon name="book" size={20} color={colors.ember} /></View>
          <View style={{ flex: 1 }}>
            <T weight="semibold">Calendrier du partage biblique</T>
            <T style={{ fontSize: 12, color: colors.muted }}>Qui partage la Parole à la prochaine répétition</T>
          </View>
          <Icon name="chevron" size={18} color={colors.muted} />
        </Card>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(['Tout', ...FORUM_CATEGORIES] as const).map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />)}
        </ScrollView>

        {composing ? (
          <Card>
            <H size={17}>Nouvelle discussion</H>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {FORUM_CATEGORIES.map((c) => <Chip key={c} label={c} active={newCat === c} color={colors.ember} onPress={() => setNewCat(c)} />)}
            </View>
            <Input value={title} onChangeText={setTitle} placeholder="Titre" accessibilityLabel="Titre" />
            <Input value={body} onChangeText={setBody} placeholder="Écris à la chorale…" accessibilityLabel="Message" multiline />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button label="Annuler" variant="outline" style={{ flex: 1 }} onPress={() => setComposing(false)} />
              <Button label="Publier" icon="send" style={{ flex: 1 }} disabled={!title.trim() || !body.trim()} onPress={post} />
            </View>
          </Card>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setComposing(true)} style={styles.composer}>
            <Avatar initials={me.initials} color={me.color} size={36} />
            <T style={{ color: colors.muted, flex: 1 }}>Partager une nouvelle, un sujet de prière, une idée…</T>
            <Icon name="plus" size={20} color={colors.ember} />
          </Pressable>
        )}

        {list.length ? (
          list.map((t) => {
            const a = memberById(t.author);
            const key = `th-${t.id}`;
            return (
              <Card key={t.id} onPress={() => router.push(`/discussion/${t.id}`)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  {a ? <Avatar initials={a.initials} color={a.color} size={36} /> : null}
                  <View style={{ flex: 1 }}>
                    <T weight="semibold" style={{ fontSize: 14 }}>{a?.name ?? '—'}</T>
                    <T style={{ fontSize: 12, color: colors.muted }}>{fmtDate(t.date, { weekday: true })}</T>
                  </View>
                  <Tag label={t.category} tone={t.category === 'Prière' ? 'ember' : t.category === 'Anniversaires' ? 'gold' : 'chip'} />
                </View>
                <T weight="bold" style={{ fontSize: 16 }}>{t.title}</T>
                <T style={{ color: colors.inkSoft, lineHeight: 21 }} numberOfLines={3}>{t.body}</T>
                <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                  <Pressable accessibilityRole="button" accessibilityState={{ selected: !!s.amened[key] }} onPress={() => actions.amen(key)} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon name="heart" size={17} color={s.amened[key] ? colors.alert : colors.muted} />
                    <T weight="semibold" style={{ fontSize: 13, color: colors.muted }}>Amen · {t.amen + (s.amened[key] ? 1 : 0)}</T>
                  </Pressable>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon name="chat" size={17} color={colors.muted} />
                    <T weight="semibold" style={{ fontSize: 13, color: colors.muted }}>{t.replies.length} réponse{t.replies.length > 1 ? 's' : ''}</T>
                  </View>
                </View>
              </Card>
            );
          })
        ) : (
          <Empty icon="chat" title="Pas encore de discussion" text="Lance la première : une nouvelle, un témoignage, un sujet de prière." />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  composer: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: colors.line },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.emberSoft, alignItems: 'center', justifyContent: 'center' },
});
