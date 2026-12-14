import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { MemberPicker } from '@/components/MemberPicker';
import { Avatar, Button, Card, Empty, GuideBlock, H, Screen, T, Tag } from '@/components/ui';
import { fmtDate } from '@/data/calendar';
import { useApp } from '@/data/hooks';
import { displayName, MEMBERS } from '@/data/members';
import { commissionById, roleById } from '@/data/organisation';
import { actions } from '@/data/store';
import { colors } from '@/theme/tokens';

export default function CommissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = commissionById(id);
  const s = useApp();
  const [adding, setAdding] = useState(false);
  if (!c) return <Screen title="Commission introuvable"><T>Cette commission n’existe pas.</T></Screen>;
  const members = MEMBERS.filter((m) => s.profiles[m.id]?.commissionId === c.id);
  const acts = s.carnet.filter((a) => a.commissionId === c.id);
  const meets = s.meetings.filter((m) => m.commissionId === c.id);

  return (
    <Screen title={c.name} subtitle={c.rythme}>
      <Card style={{ backgroundColor: colors.night, borderColor: colors.night }}>
        <T weight="bold" style={{ color: colors.gold, fontSize: 12, letterSpacing: 1 }}>LE RÔLE DE LA COMMISSION</T>
        <H size={21} color="#FFFFFF">{c.role}</H>
      </Card>

      <Card>
        <GuideBlock quoi={c.quoi} pourquoi={c.pourquoi} comment={c.comment} accent={c.special ? colors.ember : c.color} />
      </Card>

      <Card>
        <H size={17}>Comment on mesure</H>
        {c.indicateurs.map((i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Icon name="chart" size={16} color={c.color} />
            <T style={{ color: colors.inkSoft }}>{i}</T>
          </View>
        ))}
      </Card>

      <Card>
        <H size={17}>Responsable</H>
        <MemberPicker value={s.leads[c.id]} onChange={(m) => m && actions.setLead(c.id, m)} placeholder="Désigner le responsable" />
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H size={17} style={{ flex: 1 }}>Membres ({members.length})</H>
          <Pressable accessibilityRole="button" onPress={() => setAdding(!adding)} hitSlop={8}><T weight="semibold" style={{ color: colors.ember }}>{adding ? 'Fermer' : 'Ajouter'}</T></Pressable>
        </View>
        {adding ? <MemberPicker onChange={(m) => { if (m) actions.setProfile(m, { commissionId: c.id }); }} placeholder="Choisir le membre à ajouter" /> : null}
        {members.map((m) => (
          <Pressable key={m.id} accessibilityRole="button" onPress={() => router.push(`/membre/${m.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar initials={m.initials} color={m.color} size={32} />
            <T style={{ flex: 1 }}>{displayName(m)}</T>
            <T style={{ fontSize: 12, color: colors.muted }}>{roleById(s.profiles[m.id]?.roleId).title}</T>
          </Pressable>
        ))}
        {!members.length ? <T style={{ color: colors.muted, fontSize: 13 }}>Aucun membre encore rattaché à cette commission.</T> : null}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H size={17} style={{ flex: 1 }}>Activités au carnet</H>
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/activite/[id]', params: { id: 'nouvelle', commission: c.id } })} hitSlop={8}><T weight="semibold" style={{ color: colors.ember }}>Ajouter</T></Pressable>
        </View>
        {acts.map((a) => (
          <Pressable key={a.id} accessibilityRole="button" onPress={() => router.push(`/activite/${a.id}`)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Tag label={fmtDate(a.date)} tone="chip" />
            <T style={{ flex: 1 }}>{a.title}</T>
          </Pressable>
        ))}
        {!acts.length ? <T style={{ color: colors.muted, fontSize: 13 }}>Aucune activité notée pour l’instant.</T> : null}
      </Card>

      {meets.length ? (
        <Card>
          <H size={17}>Réunions de la commission</H>
          {meets.map((m) => (
            <Pressable key={m.id} accessibilityRole="button" onPress={() => router.push(`/reunion/${m.id}`)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Tag label={fmtDate(m.date)} tone="ember" />
              <T style={{ flex: 1 }}>{m.title}</T>
            </Pressable>
          ))}
        </Card>
      ) : (
        <Empty icon="users" title="Pas encore de réunion de commission" action="Planifier une réunion" onAction={() => router.push({ pathname: '/reunions', params: { commission: c.id } })} />
      )}
      <Button label="Planifier une réunion de la commission" icon="calendar" variant="outline" onPress={() => router.push({ pathname: '/reunions', params: { commission: c.id } })} />
    </Screen>
  );
}
