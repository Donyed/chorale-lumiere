/**
 * Lumière Academy : le parcours de croissance de la chorale, bâti sur les 5 volumes de
 * « La Nouvelle Vie en Christ » (Mark Robinson, Camino Global, éd. française).
 * Les manuels sont reproduits sans modification avec leur source, comme le permet l'éditeur.
 * L'app reprend la structure (leçons, versets à mémoriser) et suit la progression de chacun.
 */
export type Lesson = { n: number; title: string; verse?: string };
export type Volume = {
  id: string;
  level: string; // nom du niveau dans Lumière Academy
  title: string; // titre du manuel
  theme: string;
  color: string;
  pdf: string; // chemin servi par l'app web (dossier public/)
  lessons: Lesson[];
};

const L = (titles: [string, string?][]): Lesson[] => titles.map(([title, verse], i) => ({ n: i + 1, title, verse }));

export const VOLUMES: Volume[] = [
  {
    id: 'v1',
    level: 'Fondations',
    title: 'Les pas de base de la vie chrétienne',
    theme: 'Le salut, la Parole, la prière, l’Église',
    color: '#2F9E7A',
    pdf: '/academy/nouvelle-vie-en-christ-vol1.pdf',
    lessons: L([
      ['Le salut', 'Éphésiens 2.8-9'],
      ['L’assurance du salut', 'Jean 10.27-28'],
      ['Tentations et victoire', '1 Jean 1.9'],
      ['Christ, Seigneur de tout', 'Galates 2.20'],
      ['Comment vivre par l’Esprit', '1 Corinthiens 12.13'],
      ['Dieu me parle', '2 Timothée 3.16-17'],
      ['Je parle à Dieu', 'Philippiens 4.6-7'],
      ['Mes rencontres quotidiennes avec Dieu', 'Josué 1.8'],
      ['Mon église locale', 'Hébreux 10.24-25'],
      ['Le témoignage', 'Matthieu 28.19'],
      ['Le baptême et le repas du Seigneur', 'Matthieu 28.19'],
      ['Le foyer', 'Philippiens 2.3-4'],
      ['Suivre Jésus', 'Proverbes 3.5-6'],
    ]),
  },
  {
    id: 'v2',
    level: 'Enracinés',
    title: 'Autres pas fondamentaux de la vie chrétienne',
    theme: 'Connaître Dieu, servir, combattre, être saint',
    color: '#2F6FB0',
    pdf: '/academy/nouvelle-vie-en-christ-vol2.pdf',
    lessons: L([
      ['Connaître Dieu'],
      ['Christ, mon modèle', 'Matthieu 11.29'],
      ['Appelé pour servir', 'Matthieu 20.27-28'],
      ['Qui suis-je en Christ ?', 'Colossiens 3.1'],
      ['Le combat spirituel', 'Jacques 4.7'],
      ['Les armes de Dieu', 'Éphésiens 6.11'],
      ['Pardonner pour être libre', 'Colossiens 3.13'],
      ['Pardonne-moi', 'Matthieu 5.23-24'],
      ['Appelé à être saint', '1 Pierre 1.14-15'],
      ['Le chrétien et son argent', '2 Corinthiens 9.6'],
      ['Je peux le faire, mais est-ce utile ?', '1 Corinthiens 10.23'],
      ['Le discernement', '2 Timothée 2.15'],
      ['Parler de Christ', 'Romains 10.15'],
      ['L’avenir', '1 Thessaloniciens 4.17'],
      ['Un peu plus sur l’avenir', '2 Corinthiens 5.10'],
    ]),
  },
  {
    id: 'v3',
    level: 'Ensemble',
    title: 'Vivre ensemble avec les autres',
    theme: 'Les « uns les autres » : aimer, servir, pardonner',
    color: '#C2410C',
    pdf: '/academy/nouvelle-vie-en-christ-vol3.pdf',
    lessons: L([
      ['Les uns les autres', 'Luc 6.31'],
      ['S’aimer les uns les autres', '1 Jean 3.16'],
      ['Davantage sur l’amour', 'Jean 13.35'],
      ['S’encourager les uns les autres', '1 Thessaloniciens 5.11'],
      ['Se servir les uns les autres', 'Galates 5.13'],
      ['Se supporter les uns les autres', 'Éphésiens 4.2'],
      ['Se pardonner les uns les autres', 'Éphésiens 4.32'],
      ['S’accepter les uns les autres', 'Romains 15.1-2'],
      ['S’exhorter les uns les autres', 'Hébreux 3.13'],
      ['Se reprendre les uns les autres', 'Galates 6.1'],
      ['Se saluer les uns les autres', '1 Pierre 4.9'],
      ['Offrir l’hospitalité les uns aux autres'],
    ]),
  },
  {
    id: 'v4',
    level: 'Libres',
    title: 'Vivre libre en connaissant la vérité',
    theme: 'Réponses bibliques aux mensonges communs',
    color: '#7C3AED',
    pdf: '/academy/nouvelle-vie-en-christ-vol4.pdf',
    lessons: L([
      ['Les mensonges qui nous lient', 'Jean 8.44'],
      ['La vérité qui nous libère', 'Jean 8.31-32'],
      ['Mensonge : je suis seul', 'Ésaïe 41.10'],
      ['Mensonge : c’est impossible', '2 Corinthiens 12.9'],
      ['Mensonge : je peux', 'Jean 15.5'],
      ['J’ai peur', 'Psaume 34.7'],
      ['Mais… tout le monde le fait', 'Romains 12.2'],
      ['Il n’y a pas de justice dans le monde', 'Psaume 37.9'],
      ['Dieu ne pardonnera pas quelqu’un comme moi', 'Romains 5.1'],
      ['Je ne peux pas supporter. Pourquoi souffrons-nous ?', 'Jean 16.33'],
      ['Si seulement j’avais plus d’argent…', 'Marc 8.36'],
      ['Toutes les religions conduisent à Dieu', 'Actes 4.12'],
    ]),
  },
  {
    id: 'v5',
    level: 'Affermis',
    title: 'Vivre libre à travers la vérité (suite)',
    theme: 'Plus de réponses bibliques aux mensonges communs',
    color: '#B86E08',
    pdf: '/academy/nouvelle-vie-en-christ-vol5.pdf',
    lessons: L([
      ['Ne juge pas ! Sois tolérant !', '2 Timothée 4.2'],
      ['Je ne me sens pas une nouvelle créature', 'Romains 6.11'],
      ['L’hypocrisie dans l’église', 'Matthieu 6.1'],
      ['Le machisme', 'Éphésiens 5.25'],
      ['Hommes de vérité', '1 Pierre 3.7'],
      ['La femme moderne', 'Proverbes 31.30'],
      ['L’Évangile et la prospérité', 'Luc 12.15'],
      ['La prospérité, deuxième partie'],
      ['Suis-je encore sauvé ?', 'Jean 5.24'],
      ['J’ai des questions avant de recevoir Christ', 'Marc 8.36'],
      ['Et maintenant quoi ? La vérité ou le mensonge ?', 'Proverbes 20.17'],
    ]),
  },
];

export const ACADEMY_SOURCE = 'La Nouvelle Vie en Christ, vol. 1 à 5 — © Mark Robinson, Camino Global (newlifediscipleship.com)';

export const TOTAL_LESSONS = VOLUMES.reduce((s, v) => s + v.lessons.length, 0);
export const lessonKey = (volumeId: string, n: number) => `${volumeId}-${n}`;

/** Méthode du formateur (résumée du guide des manuels) : ce que fait un mentor à chaque rencontre. */
export const MENTOR_METHOD = [
  'Une leçon par semaine, sans séance trop longue.',
  'Réviser les versets déjà mémorisés au début de chaque rencontre.',
  'Demander comment va la lecture biblique quotidienne, sans réprimander.',
  'Faire les exercices d’application : chercher l’implication pratique pour sa vie.',
  'Prier ensemble et apprendre au disciple à prier.',
];

/** Où en est un membre : niveau courant et progression, à partir des leçons validées. */
export function academyStatus(done: Record<string, boolean>) {
  let total = 0;
  for (const v of VOLUMES) for (const l of v.lessons) if (done[lessonKey(v.id, l.n)]) total += 1;
  const current = VOLUMES.find((v) => v.lessons.some((l) => !done[lessonKey(v.id, l.n)])) ?? VOLUMES[VOLUMES.length - 1];
  const inVol = current.lessons.filter((l) => done[lessonKey(current.id, l.n)]).length;
  const next = current.lessons.find((l) => !done[lessonKey(current.id, l.n)]);
  return { total, ratio: total / TOTAL_LESSONS, current, inVol, volRatio: inVol / current.lessons.length, next, levelIndex: VOLUMES.indexOf(current) };
}
