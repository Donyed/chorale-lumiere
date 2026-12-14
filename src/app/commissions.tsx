import { router } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Avatar, Card, Screen, T, Tag } from '@/components/ui';
import { useApp } from '@/data/hooks';
import { displayName, MEMBERS, memberById } from '@/data/members';
import { COMMISSIONS } from '@/data/organisation';
import { colors, fonts } from '@/theme/tokens';

export default function Commissions() {
  const s = useApp();
  return (
    <Screen title="Commissions" subtitle="Le rôle de chaque commission : quoi, pourquoi, comment">
      {COMMISSIONS.map((c) => {
        const lead = memberById(s.leads[c.id]);
        const count = MEMBERS.filter((m) => s.profiles[m.id]?.commissionId === c.id).length;
        return (
          <Card key={c.id} onPress={() => router.push(`/commission/${c.id}`)} style={{ borderLeftWidth: 4, borderLeftColor: c.special ? colors.gold : c.color }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.special ? colors.night : c.color + '1A', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={c.icon} size={22} color={c.special ? colors.gold : c.color} />
              </View>
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: fonts.serif, fontSize: 18 }}>{c.name}</T>
                <T style={{ fontSize: 12, color: colors.muted }}>{count} membre{count > 1 ? 's' : ''} · {c.rythme}</T>
              </View>
              <Icon name="chevron" size={18} color={colors.muted} />
            </View>
            <T style={{ color: colors.inkSoft, lineHeight: 21 }}>{c.role}</T>
            {lead ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Avatar initials={lead.initials} color={lead.color} size={24} />
                <T style={{ fontSize: 13, color: colors.muted }}>Responsable : <T weight="semibold" style={{ fontSize: 13 }}>{displayName(lead)}</T></T>
              </View>
            ) : <Tag label="Responsable à désigner" tone="warn" />}
          </Card>
        );
      })}
    </Screen>
  );
}
