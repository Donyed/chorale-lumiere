import type { ActivityStatus } from '@/data/store';

export const ACTIVITY_KINDS = ['Répétition', 'Prestation', 'Veillée', 'Visite', 'Évangélisation', 'Formation', 'Réunion', 'Jeûne & prière', 'Social', 'Projet', 'Autre'];

export const ACT_STATUS: Record<ActivityStatus, { label: string; tone: 'chip' | 'info' | 'gold' | 'success' | 'warn' | 'alert' }> = {
  prevue: { label: 'Prévue', tone: 'info' },
  'en-cours': { label: 'En cours', tone: 'gold' },
  realisee: { label: 'Réalisée', tone: 'success' },
  reportee: { label: 'Reportée', tone: 'warn' },
  annulee: { label: 'Annulée', tone: 'alert' },
};

/** Rubriques du forum privé de la chorale. */
export const FORUM_CATEGORIES = ['Vie de la chorale', 'Prière', 'Témoignages', 'Anniversaires', 'Idées & projets', 'Vie personnelle'] as const;
