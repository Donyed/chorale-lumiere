/**
 * Design system « Lumière » — Chorale Lumière (5e CELPA Bethel, Bukavu).
 * Tiré de l'affiche de la chorale : nuit brune, braise orange, or du logo.
 * Nuit = moments forts (en-têtes, lecteur, direct). Braise = actions. Or = la lumière (logo, progression, distinctions).
 * Chaque voix a sa couleur, partout dans l'app.
 */
export const colors = {
  night: '#1A0B08',
  nightSoft: '#2B1610',
  nightLine: '#47271C',
  ember: '#C2410C',
  emberDeep: '#9A3412',
  emberSoft: '#FDEBDD',
  flame: '#FF7A1A',
  gold: '#EBA62C',
  goldSoft: '#FCF0D4',
  goldInk: '#7A4E06',
  ink: '#1F1310',
  inkSoft: '#3D2A24',
  muted: '#6E5F59',
  ground: '#FAF5EE',
  surface: '#FFFFFF',
  chip: '#F1EAE0',
  line: '#EADFD2',
  lineStrong: '#D9CBBB',
  success: '#1F8A5B',
  successSoft: '#DDF2E7',
  warn: '#B86E08',
  warnSoft: '#FCEBD2',
  alert: '#C9402F',
  alertSoft: '#F9E1DD',
  info: '#2F6FB0',
  infoSoft: '#E3EDF8',
  onNight: '#D9C3B5',
} as const;

/** Couleur et libellé de chaque pupitre. */
export const voices = {
  S: { label: 'Soprano', short: 'S', color: '#E0567A', soft: '#FBE3EA' },
  A: { label: 'Alto', short: 'A', color: '#E58A1F', soft: '#FCEBD6' },
  T: { label: 'Ténor', short: 'T', color: '#3E8ED0', soft: '#E0EEF9' },
  B: { label: 'Basse', short: 'B', color: '#2F9E7A', soft: '#DDF2EA' },
} as const;
export type Voice = keyof typeof voices;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'SpaceGrotesk_700Bold',
  displaySemi: 'SpaceGrotesk_600SemiBold',
  serif: 'PlayfairDisplay_700Bold',
  serifItalic: 'PlayfairDisplay_700Bold_Italic',
} as const;

export const radius = { control: 14, card: 20, sheet: 28, pill: 999 } as const;
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28 } as const;

/** Taille minimale d'une zone tactile. */
export const touch = 44;

/** Taux indicatif USD → CDF, à remplacer par une source à jour côté serveur. */
export const USD_TO_CDF = 2800;

export function formatUsd(v: number) {
  return `${v.toLocaleString('fr-FR')} $`;
}

export function formatCdf(v: number) {
  return `${Math.round(v).toLocaleString('fr-FR')} FC`;
}

export function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
