/**
 * Répertoire. Ces chants sont des EXEMPLES pour montrer le lecteur par voix :
 * la commission Chants & Musique les remplace par le vrai répertoire (import YouTube / Facebook ou pistes studio).
 */
import type { Voice } from '@/theme/tokens';

export type Section = { name: string; start: number; end: number; note?: string };
export type LyricLine = { t: number; text: string; voices: Voice[] | 'tutti' };
export type Song = {
  id: string;
  title: string;
  author: string;
  language: string;
  key: string;
  tempo: number;
  meter: string;
  duration: number;
  source: { kind: 'youtube' | 'facebook' | 'studio'; label: string };
  status: 'pret' | 'travail' | 'nouveau';
  forDate?: string;
  difficulty: 1 | 2 | 3;
  example?: boolean;
  mastery: Record<Voice, number>; // progression moyenne du pupitre 0..1
  sections: Section[];
  lyrics: LyricLine[];
  entries: Record<Voice, { note: string; interval: string; tip: string }>;
  chords: { section: string; progression: string }[];
  cuts: string[]; // respirations, coupures, nuances
};

export const songs: Song[] = [
  {
    example: true,
    id: 's1',
    title: 'Lumière du monde',
    author: 'Arrangement Chorale Lumière',
    language: 'Français',
    key: 'Ré majeur',
    tempo: 76,
    meter: '4/4',
    duration: 252,
    source: { kind: 'studio', label: 'Enregistré en répétition · 08/12' },
    status: 'travail',
    forDate: '25 déc.',
    difficulty: 2,
    mastery: { S: 0.82, A: 0.64, T: 0.58, B: 0.71 },
    sections: [
      { name: 'Intro', start: 0, end: 18, note: 'Clavier seul, puis fredonnement des altos' },
      { name: 'Couplet 1', start: 18, end: 66 },
      { name: 'Refrain', start: 66, end: 108, note: 'Tutti, forte' },
      { name: 'Couplet 2', start: 108, end: 150, note: 'Ténors en avant' },
      { name: 'Pont', start: 150, end: 186, note: 'Modulation en Mi majeur' },
      { name: 'Refrain final', start: 186, end: 252, note: 'Ralentir sur la dernière mesure' },
    ],
    lyrics: [
      { t: 18, text: 'Dans la nuit, une étoile s\'est levée', voices: ['S', 'A'] },
      { t: 30, text: 'Sur les collines du Kivu, l\'espérance est née', voices: ['S', 'A'] },
      { t: 44, text: 'Hmm… hmm… (soutien)', voices: ['T', 'B'] },
      { t: 66, text: 'Jésus, lumière du monde', voices: 'tutti' },
      { t: 80, text: 'Brille en nous, brille sur nous', voices: 'tutti' },
      { t: 94, text: 'Ta clarté chasse l\'ombre (l\'ombre !)', voices: ['T', 'B'] },
      { t: 108, text: 'Ceux qui marchaient dans les ténèbres', voices: ['T'] },
      { t: 124, text: 'Ont vu une grande lumière', voices: ['T', 'B'] },
      { t: 150, text: 'Lève-toi, resplendis, car ta lumière arrive', voices: ['S'] },
      { t: 168, text: 'Lève-toi ! Resplendis !', voices: ['A', 'T', 'B'] },
      { t: 186, text: 'Jésus, lumière du monde…', voices: 'tutti' },
    ],
    entries: {
      S: { note: 'Fa♯4', interval: 'Tierce de l\'accord de Ré', tip: 'Attaque douce, voix de tête dès le couplet.' },
      A: { note: 'Ré4', interval: 'Fondamentale', tip: 'Le fredonnement de l\'intro donne le ton à tous.' },
      T: { note: 'La3', interval: 'Quinte', tip: 'Ne pas pousser sur « l\'ombre » : appui du diaphragme.' },
      B: { note: 'Ré3', interval: 'Fondamentale (octave basse)', tip: 'Tenir la note 4 temps pleins avant le refrain.' },
    },
    chords: [
      { section: 'Couplet', progression: 'D – A/C♯ – Bm – G – D/F♯ – Em7 – A4 – A' },
      { section: 'Refrain', progression: 'G – A – F♯m – Bm – Em7 – A – D' },
      { section: 'Pont (en Mi)', progression: 'B7 → E – B/D♯ – C♯m – A – E/G♯ – F♯m7 – B' },
    ],
    cuts: [
      'Respiration commune après « levée » (fin de mesure 8).',
      'Coupure nette sur « l\'ombre ! » — tout le monde s\'arrête sur le 3e temps.',
      'Pont : crescendo sur 4 mesures, du piano au forte.',
      'Dernier accord : point d\'orgue, le chef ferme.',
    ],
  },
  {
    example: true,
    id: 's2',
    title: 'Mungu ni mwema',
    author: 'Traditionnel (swahili) · arr. D. Amani',
    language: 'Kiswahili',
    key: 'Sol majeur',
    tempo: 104,
    meter: '6/8',
    duration: 214,
    source: { kind: 'youtube', label: 'Importé depuis YouTube' },
    status: 'pret',
    forDate: '21 déc.',
    difficulty: 1,
    mastery: { S: 0.93, A: 0.9, T: 0.86, B: 0.88 },
    sections: [
      { name: 'Appel', start: 0, end: 22, note: 'Soliste' },
      { name: 'Réponse', start: 22, end: 80 },
      { name: 'Danse', start: 80, end: 150, note: 'Batterie entre, claps sur 2 et 5' },
      { name: 'Final', start: 150, end: 214 },
    ],
    lyrics: [
      { t: 0, text: 'Mungu ni mwema… (soliste)', voices: ['S'] },
      { t: 22, text: 'Mungu ni mwema, kila wakati', voices: 'tutti' },
      { t: 50, text: 'Kila wakati, Mungu ni mwema', voices: 'tutti' },
      { t: 80, text: 'Aleluya, aleluya !', voices: ['A', 'T'] },
    ],
    entries: {
      S: { note: 'Ré5', interval: 'Quinte', tip: 'La soliste lance, le pupitre répond.' },
      A: { note: 'Si4', interval: 'Tierce', tip: 'Syncope sur « kila ».' },
      T: { note: 'Sol3', interval: 'Fondamentale', tip: 'Garder le balancement du 6/8.' },
      B: { note: 'Sol2', interval: 'Fondamentale', tip: 'Basse rythmique, détachée.' },
    },
    chords: [{ section: 'Tout le chant', progression: 'G – C – D – G · G – Em – C – D' }],
    cuts: ['Claps sur les temps 2 et 5.', 'Arrêt général avant le dernier « Aleluya ».'],
  },
  {
    example: true,
    id: 's3',
    title: 'Saint est l\'Agneau',
    author: 'Cantique · arr. E. Mulume',
    language: 'Français',
    key: 'Mi♭ majeur',
    tempo: 64,
    meter: '3/4',
    duration: 298,
    source: { kind: 'facebook', label: 'Importé depuis Facebook (live du 30/11)' },
    status: 'nouveau',
    forDate: '28 déc.',
    difficulty: 3,
    mastery: { S: 0.31, A: 0.22, T: 0.18, B: 0.27 },
    sections: [
      { name: 'Introduction a cappella', start: 0, end: 40 },
      { name: 'Couplet', start: 40, end: 120 },
      { name: 'Refrain', start: 120, end: 200 },
      { name: 'Finale à 6 voix', start: 200, end: 298, note: 'Sopranos et ténors divisés' },
    ],
    lyrics: [
      { t: 0, text: 'Saint, saint, saint…', voices: 'tutti' },
      { t: 40, text: 'Digne es-tu, Agneau immolé', voices: ['S', 'T'] },
      { t: 120, text: 'Saint est l\'Agneau, pour l\'éternité', voices: 'tutti' },
    ],
    entries: {
      S: { note: 'Sol4', interval: 'Tierce', tip: 'Divisi au finale : S1 Si♭4 / S2 Sol4.' },
      A: { note: 'Mi♭4', interval: 'Fondamentale', tip: 'Écouter le ténor pour l\'accord.' },
      T: { note: 'Si♭3', interval: 'Quinte', tip: 'Finale : T1 Ré4 / T2 Si♭3.' },
      B: { note: 'Mi♭3', interval: 'Fondamentale', tip: 'Soutenir le tempo lent sans traîner.' },
    },
    chords: [{ section: 'Refrain', progression: 'E♭ – A♭/E♭ – B♭/D – Cm – A♭ – B♭sus – E♭' }],
    cuts: ['Intro a cappella : prendre le La du clavier puis silence.', 'Respirer en décalé (par pupitre) sur les tenues longues.'],
  },
  {
    example: true,
    id: 's4',
    title: 'Nakupenda Yesu',
    author: 'Chorale Lumière (composition)',
    language: 'Kiswahili / Français',
    key: 'La majeur',
    tempo: 92,
    meter: '4/4',
    duration: 236,
    source: { kind: 'studio', label: 'Démo du compositeur' },
    status: 'travail',
    forDate: '25 déc.',
    difficulty: 2,
    mastery: { S: 0.7, A: 0.55, T: 0.6, B: 0.5 },
    sections: [
      { name: 'Couplet', start: 0, end: 80 },
      { name: 'Refrain', start: 80, end: 150 },
      { name: 'Vamp', start: 150, end: 236, note: 'Répété jusqu\'au signe du chef' },
    ],
    lyrics: [
      { t: 0, text: 'Nakupenda Yesu, wewe ni wangu', voices: ['S', 'A'] },
      { t: 80, text: 'Je t\'aime Jésus, tu es à moi', voices: 'tutti' },
      { t: 150, text: 'Wewe ni wangu (×4)', voices: ['T', 'B'] },
    ],
    entries: {
      S: { note: 'Do♯5', interval: 'Tierce', tip: 'Légèreté, sourire dans la voix.' },
      A: { note: 'La4', interval: 'Fondamentale', tip: 'Contre-chant au refrain.' },
      T: { note: 'Mi4', interval: 'Quinte', tip: 'Vamp : monter d\'un ton à chaque reprise.' },
      B: { note: 'La2', interval: 'Fondamentale', tip: 'Ostinato : La – Fa♯ – Ré – Mi.' },
    },
    chords: [{ section: 'Vamp', progression: 'A – F♯m – D – E (×4, puis + 1 ton)' }],
    cuts: ['Vamp : le chef lève la main gauche = on monte d\'un ton.'],
  },
];

export const songById = (id: string) => songs.find((s) => s.id === id);
