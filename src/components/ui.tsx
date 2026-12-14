import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, TextProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { Icon, IconName } from '@/components/Icon';
import { colors, fonts, radius, touch, Voice, voices } from '@/theme/tokens';

/** Largeur maximale du contenu : l'app reste lisible sur ordinateur (version web). */
export const MAX_W = 720;

/** Texte avec la police Inter par défaut. */
export function T({ style, weight = 'regular', ...rest }: TextProps & { weight?: keyof typeof fonts }) {
  return <Text {...rest} style={[{ fontFamily: fonts[weight], color: colors.ink, fontSize: 15 }, style]} />;
}

/** Titre de rubrique. */
export function H({ children, style, size = 22, color = colors.ink }: { children: ReactNode; style?: TextProps['style']; size?: number; color?: string }) {
  return <T weight="serif" accessibilityRole="header" style={[{ fontSize: size, lineHeight: size * 1.22, letterSpacing: -0.2, color }, style]}>{children}</T>;
}

/** Logo officiel de la Chorale Lumière (tracé or, fond transparent). */
const LOGOS = {
  full: { src: require('@/assets/images/logo-lumiere.png'), ratio: 714 / 1082 },
  embleme: { src: require('@/assets/images/logo-embleme.png'), ratio: 714 / 540 },
};
export function Logo({ height = 44, variant = 'embleme' }: { height?: number; variant?: keyof typeof LOGOS }) {
  const l = LOGOS[variant];
  return <Image source={l.src} style={{ height, width: height * l.ratio }} contentFit="contain" accessibilityLabel="Chorale Lumière" />;
}

type AvatarProps = { initials: string; color: string; size?: number; ring?: string };

export function Avatar({ initials, color, size = 40, ring }: AvatarProps) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: ring ? 2.5 : 0,
        borderColor: ring,
      }}>
      <T weight="bold" style={{ color: '#FFFFFF', fontSize: size * 0.34 }}>{initials}</T>
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'outline' | 'gold' | 'ghostLight';
  icon?: IconName;
  style?: ViewStyle;
  height?: number;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', icon, style, height = 48, disabled }: ButtonProps) {
  const look = {
    primary: { bg: colors.ember, fg: '#FFFFFF', border: undefined },
    gold: { bg: colors.gold, fg: colors.night, border: undefined },
    outline: { bg: colors.surface, fg: colors.ink, border: colors.ink },
    ghostLight: { bg: 'rgba(255,255,255,0.1)', fg: '#FFFFFF', border: 'rgba(255,255,255,0.25)' },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { height, backgroundColor: look.bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        look.border ? { borderWidth: 1.5, borderColor: look.border } : null,
        style,
      ]}>
      {icon ? <Icon name={icon} size={19} color={look.fg} /> : null}
      <T weight="semibold" style={{ color: look.fg, fontSize: 15 }}>{label}</T>
    </Pressable>
  );
}

type IconButtonProps = { icon: IconName; label: string; onPress?: () => void; tone?: 'light' | 'chip' | 'primary' | 'night'; color?: string; size?: number };

export function IconButton({ icon, label, onPress, tone = 'light', color, size = touch }: IconButtonProps) {
  const bg = { primary: colors.ember, chip: colors.chip, light: colors.surface, night: 'rgba(255,255,255,0.12)' }[tone];
  const fg = color ?? (tone === 'primary' || tone === 'night' ? '#FFFFFF' : colors.ink);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { width: size, height: size, backgroundColor: bg, opacity: pressed ? 0.8 : 1 }]}>
      <Icon name={icon} size={20} color={fg} />
    </Pressable>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  const on = color ?? colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: active ? on : colors.chip }]}>
      <T weight={active ? 'semibold' : 'medium'} style={{ fontSize: 13, color: active ? '#FFFFFF' : colors.ink }}>{label}</T>
    </Pressable>
  );
}

type TagTone = 'gold' | 'ember' | 'info' | 'chip' | 'success' | 'warn' | 'alert';
export function Tag({ label, tone = 'gold', icon }: { label: string; tone?: TagTone; icon?: IconName }) {
  const map: Record<TagTone, [string, string]> = {
    gold: [colors.goldSoft, colors.goldInk],
    ember: [colors.emberSoft, colors.emberDeep],
    info: [colors.infoSoft, colors.info],
    chip: [colors.chip, colors.ink],
    success: [colors.successSoft, colors.success],
    warn: [colors.warnSoft, colors.warn],
    alert: [colors.alertSoft, colors.alert],
  };
  const [bg, fg] = map[tone];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 9, backgroundColor: bg }}>
      {icon ? <Icon name={icon} size={13} color={fg} strokeWidth={2.4} /> : null}
      <T weight="semibold" style={{ fontSize: 12, color: fg }}>{label}</T>
    </View>
  );
}

export function VoiceBadge({ voice, size = 26 }: { voice: Voice; size?: number }) {
  const v = voices[voice];
  return (
    <View accessibilityLabel={v.label} style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: v.soft, alignItems: 'center', justifyContent: 'center' }}>
      <T weight="bold" style={{ fontSize: size * 0.48, color: v.color }}>{v.short}</T>
    </View>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
      <H size={19}>{title}</H>
      {action ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={10}>
          <T weight="semibold" style={{ color: colors.ember, fontSize: 14 }}>{action}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Progress({ value, color = colors.gold, track = colors.chip, height = 8 }: { value: number; color?: string; track?: string; height?: number }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }} style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height, borderRadius: height, backgroundColor: color }} />
    </View>
  );
}

export function Stat({ label, value, hint, color = colors.ink }: { label: string; value: string; hint?: string; color?: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <T weight="display" style={{ fontSize: 24, color }}>{value}</T>
      <T weight="medium" style={{ fontSize: 12, color: colors.muted }}>{label}</T>
      {hint ? <T weight="semibold" style={{ fontSize: 11, color: colors.success }}>{hint}</T> : null}
    </View>
  );
}

/** Ligne de liste : icône dans une pastille, titre, sous-titre, chevron. */
export function Row({ icon, iconColor = colors.ember, iconBg = colors.emberSoft, title, subtitle, right, onPress }: {
  icon: IconName; iconColor?: string; iconBg?: string; title: string; subtitle?: string; right?: ReactNode; onPress?: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.85 : 1 }]}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}><Icon name={icon} size={20} color={iconColor} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <T weight="semibold">{title}</T>
        {subtitle ? <T style={{ fontSize: 13, color: colors.muted }}>{subtitle}</T> : null}
      </View>
      {right ?? <Icon name="chevron" size={18} color={colors.muted} />}
    </Pressable>
  );
}

/** Pastille de date (jour + numéro). Dorée quand la séance est en direct. */
export function DateBox({ day, date, live }: { day: string; date: string; live?: boolean }) {
  return (
    <View style={[styles.date, live && { backgroundColor: colors.gold }]}>
      <T weight="bold" style={{ fontSize: 11, color: live ? colors.night : colors.ember }}>{day.slice(0, 3).toUpperCase()}</T>
      <T weight="display" style={{ fontSize: 16, color: live ? colors.night : colors.ink }}>{date.split(' ')[0]}</T>
    </View>
  );
}

/** Écran secondaire : en-tête avec retour, contenu défilant centré. */
export function Screen({ title, subtitle, children, right, dark }: { title: string; subtitle?: string; children: ReactNode; right?: ReactNode; dark?: boolean }) {
  const fg = dark ? '#FFFFFF' : colors.ink;
  return (
    <View style={{ flex: 1, backgroundColor: dark ? colors.night : colors.ground }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: dark ? colors.night : colors.ground }}>
        <View style={[styles.header, { maxWidth: MAX_W }]}>
          <IconButton icon="back" label="Retour" tone={dark ? 'night' : 'light'} onPress={() => (router.canGoBack() ? router.back() : router.replace('/accueil'))} />
          <View style={{ flex: 1 }}>
            <H size={20} color={fg}>{title}</H>
            {subtitle ? <T style={{ fontSize: 13, color: dark ? colors.onNight : colors.muted }}>{subtitle}</T> : null}
          </View>
          {right}
        </View>
      </SafeAreaView>
      <ScrollView contentContainerStyle={styles.scroll}>{children}</ScrollView>
    </View>
  );
}

/** Champ de saisie avec libellé. */
export function Input({ label, multiline, style, ...rest }: TextInputProps & { label?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <T weight="semibold" style={{ fontSize: 13, color: colors.inkSoft }}>{label}</T> : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        {...rest}
        style={[styles.input, multiline && { minHeight: 84, paddingTop: 12, textAlignVertical: 'top' }, style]}
      />
    </View>
  );
}

/** Note de 1 à 5 (étoiles). */
export function Stars({ value, onChange, size = 26, label }: { value: number; onChange?: (v: number) => void; size?: number; label: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }} accessibilityLabel={`${label} : ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} disabled={!onChange} accessibilityRole="button" accessibilityLabel={`${label} : ${n} sur 5`} hitSlop={3} onPress={() => onChange?.(n)}>
          <Icon name="star" size={size} color={n <= Math.round(value) ? colors.gold : colors.lineStrong} />
        </Pressable>
      ))}
    </View>
  );
}

/** Choix parmi quelques options (puces). */
export function Choice<K extends string>({ options, value, onChange, color }: { options: { key: K; label: string }[]; value?: K; onChange: (k: K) => void; color?: string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {options.map((o) => <Chip key={o.key} label={o.label} active={value === o.key} color={color} onPress={() => onChange(o.key)} />)}
    </ScrollView>
  );
}

/** État vide : une phrase et, si utile, une action. */
export function Empty({ icon = 'sparkle', title, text, action, onAction }: { icon?: IconName; title: string; text?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Icon name={icon} size={22} color={colors.ember} /></View>
      <T weight="bold" style={{ textAlign: 'center' }}>{title}</T>
      {text ? <T style={{ color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 19 }}>{text}</T> : null}
      {action ? <Button label={action} height={42} onPress={onAction} style={{ marginTop: 4 }} /> : null}
    </View>
  );
}

function GuideList({ items, accent }: { items: string[]; accent: string }) {
  return (
    <View style={{ gap: 6 }}>
      {items.map((it, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: accent, marginTop: 8 }} />
          <T style={{ flex: 1, lineHeight: 21, color: colors.inkSoft }}>{it}</T>
        </View>
      ))}
    </View>
  );
}

/** Bandeau « Quoi / Pourquoi / Comment » d'un rôle ou d'une commission. */
export function GuideBlock({ quoi, pourquoi, comment, accent = colors.ember }: { quoi: string[]; pourquoi: { text: string; ref: string }; comment: string[]; accent?: string }) {
  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 6 }}>
        <T weight="bold" style={{ fontSize: 12, letterSpacing: 1, color: accent }}>QUOI FAIRE</T>
        <GuideList items={quoi} accent={accent} />
      </View>
      <View style={{ gap: 6, backgroundColor: colors.goldSoft, borderRadius: 14, padding: 12 }}>
        <T weight="bold" style={{ fontSize: 12, letterSpacing: 1, color: colors.goldInk }}>POURQUOI · {pourquoi.ref.toUpperCase()}</T>
        <T style={{ fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 23, color: colors.ink }}>« {pourquoi.text} »</T>
      </View>
      <View style={{ gap: 6 }}>
        <T weight="bold" style={{ fontSize: 12, letterSpacing: 1, color: accent }}>COMMENT</T>
        <GuideList items={comment} accent={accent} />
      </View>
    </View>
  );
}

export const layout = StyleSheet.create({
  page: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 16, gap: 14 },
});

const styles = StyleSheet.create({
  button: { borderRadius: radius.control, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  iconButton: { borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, minHeight: touch },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  header: { width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  input: { minHeight: 48, borderRadius: 14, backgroundColor: colors.ground, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 15, color: colors.ink },
  empty: { alignItems: 'center', gap: 6, padding: 20, backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, borderStyle: 'dashed' },
  emptyIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.emberSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  date: { width: 50, height: 52, borderRadius: 14, backgroundColor: colors.emberSoft, alignItems: 'center', justifyContent: 'center' },
  scroll: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 40, gap: 14 },
});
