import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, Card, Chip, Empty, Screen, Stars, T, Tag } from '@/components/ui';
import { fmtDate, todayIso } from '@/data/calendar';
import { useApp } from '@/data/hooks';
import { memberById } from '@/data/members';
import { commissionById } from '@/data/organisation';
import { ACT_STATUS } from '@/data/labels';
import { colors } from '@/theme/tokens';

export default function Carnet() {
  const s = useApp();
  const [filter, setFilter] = useState<'tout' | 'avenir' | 'bilan' | 'faites'>('tout');
  const today = todayIso();
  const needBilan = (a: (typeof s.carnet)[number]) => a.status === 'realisee' && !a.rating;
  const list = [...s.carnet]
    .filter((a) => (filter === 'avenir' ? a.date >= today && a.status !== 'annulee' : filter === 'bilan' ? needBilan(a) : filter === 'faites' ? a.status === 'realisee' : true))
    .sort((a, b) => b.date.localeCompare(a.date));
  const rated = s.carnet.filter((a) => a.rating);
  const avg = rated.length ? rated.reduce((n, a) => n + (a.rating ?? 0), 0) / rated.length : null;

  return (
    <Screen title="Carnet de suivi" subtitle="Toutes nos activités, avant et après">
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat value={`${s.carnet.filter((a) => a.status === 'realisee').length}`} label="Réalisées" />
        <Stat value={`${s.carnet.filter((a) => a.date >= today && a.status !== 'annulee').length}`} label="À venir" />
        <Stat value={avg ? `${avg.toFixed(1)}/5` : '—'} label="Note moyenne" />
      </View>
      <Button label="Noter une activité" icon="plus" onPress={() => router.push({ pathname: '/activite/[id]', params: { id: 'nouvelle' } })} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Tout" active={filter === 'tout'} onPress={() => setFilter('tout')} />
        <Chip label="À venir" active={filter === 'avenir'} onPress={() => setFilter('avenir')} />
        <Chip label={`Bilan à faire (${s.carnet.filter(needBilan).length})`} active={filter === 'bilan'} onPress={() => setFilter('bilan')} />
        <Chip label="Réalisées" active={filter === 'faites'} onPress={() => setFilter('faites')} />
      </ScrollView>
      {list.map((a) => {
        const c = commissionById(a.commissionId);
        const r = memberById(a.responsibleId);
        return (
          <Card key={a.id} onPress={() => router.push(`/activite/${a.id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Tag label={a.kind} tone="gold" />
              <Tag label={ACT_STATUS[a.status].label} tone={ACT_STATUS[a.status].tone} />
              {needBilan(a) ? <Tag label="Bilan à faire" tone="warn" icon="pen" /> : null}
            </View>
            <T weight="bold" style={{ fontSize: 16 }}>{a.title}</T>
            {a.theme ? <T style={{ color: colors.inkSoft }}>Thème : {a.theme}{a.verse ? ` (${a.verse})` : ''}</T> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="calendar" size={15} color={colors.muted} />
              <T style={{ fontSize: 13, color: colors.muted, flex: 1 }}>{fmtDate(a.date, { weekday: true, year: true })}{a.place ? ` · ${a.place}` : ''}</T>
              {a.rating ? <Stars value={a.rating} size={14} label="Note" /> : null}
            </View>
            {c || r ? <T style={{ fontSize: 12, color: colors.muted }}>{[c?.name, r ? `Responsable : ${r.name}` : null].filter(Boolean).join(' · ')}</T> : null}
          </Card>
        );
      })}
      {!list.length ? <Empty icon="book" title="Rien ici pour l’instant" text="Chaque activité (veillée, visite, prestation, formation…) a sa fiche : objectif avant, bilan après." /> : null}
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.line }}>
      <T weight="display" style={{ fontSize: 22 }}>{value}</T>
      <T style={{ fontSize: 12, color: colors.muted }}>{label}</T>
    </View>
  );
}
