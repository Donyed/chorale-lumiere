import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconName } from '@/components/Icon';
import { MAX_W, T } from '@/components/ui';
import { sessionsAround } from '@/data/calendar';
import { colors } from '@/theme/tokens';

const TABS: Record<string, { label: string; icon: IconName }> = {
  accueil: { label: 'Accueil', icon: 'home' },
  repetitions: { label: 'Répéter', icon: 'music' },
  academy: { label: 'Academy', icon: 'book' },
  famille: { label: 'Famille', icon: 'chat' },
  chorale: { label: 'Chorale', icon: 'grid' },
};

/** Barre d'onglets Lumière : 4 onglets et, au centre, l'accès à la répétition en direct. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const live = sessionsAround(0, 0).find((s) => s.kind === 'Répétition');

  const renderTab = (routeName: string) => {
    const index = state.routes.findIndex((r) => r.name === routeName);
    if (index < 0) return null;
    const route = state.routes[index];
    const focused = state.index === index;
    const tab = TABS[routeName];
    const color = focused ? colors.ember : colors.muted;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={tab.label}
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        }}
        style={styles.tab}>
        <Icon name={tab.icon} size={23} color={color} strokeWidth={focused ? 2.3 : 2} />
        <T weight="semibold" style={{ fontSize: 11, color }}>{tab.label}</T>
      </Pressable>
    );
  };

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {renderTab('accueil')}
        {renderTab('repetitions')}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={live ? 'Rejoindre la répétition en direct' : 'Salle de répétition'}
          onPress={() => router.push(live ? `/direct/${live.id}` : '/repetitions')}
          style={styles.live}>
          <Icon name="video" size={22} color={colors.night} strokeWidth={2.3} />
          {live ? <View style={styles.dot} /> : null}
        </Pressable>
        {renderTab('academy')}
        {renderTab('famille')}
        {renderTab('chorale')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 },
  bar: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6 },
  tab: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', gap: 4 },
  live: { width: 56, height: 48, marginHorizontal: 2, borderRadius: 16, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 7, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.alert, borderWidth: 1.5, borderColor: colors.gold },
});
