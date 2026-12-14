/**
 * Membres de la Chorale Lumière (liste fournie par la chorale, calendrier de partage biblique).
 * Les informations de suivi (pupitre, commission, rôle, présences, évaluations…) ne sont pas inventées :
 * elles sont saisies dans l'app et conservées dans `store.ts`.
 */
export type Member = { id: string; name: string; title?: string; initials: string; color: string; defaultRole: string };

const PALETTE = ['#C2410C', '#2F6FB0', '#1F8A5B', '#7C3AED', '#B86E08', '#0E7490', '#BE185D', '#4D7C0F', '#9A3412', '#1D4ED8', '#A21CAF', '#047857'];

function initials(name: string) {
  const parts = name.replace(/[().]/g, '').split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

/** [nom, titre éventuel, rôle par défaut] — dans l'ordre du calendrier de partage. */
const RAW: [string, string?, string?][] = [
  ['Abigaïl'], ['Baraka'], ['Benebiction'], ['Béni'], ['Blessing'], ['Célestin'], ['Charlie'], ['Chris'],
  ['David K.'], ['David'], ['Dani'], ['Denis', 'Papa Président', 'president'], ['Dieu merci'],
  ['Don', 'Vice-président', 'vice-president'], ['Dorcas'], ['Esther'], ['Eunice'], ['Exaucé'], ['Fadhili'],
  ['Faïda', 'Maman', 'maman'], ['Gad'], ['Guerschom'], ['Grâce'], ['Israël'], ['Joseph'], ['Josué'], ['Jordan'],
  ['Joyce'], ['Julienne'], ['Luck'], ['Lisette'], ['Magnifique', '(C)'], ['Olande'], ['Plamedie'], ['Sophiana'],
];

export const MEMBERS: Member[] = RAW.map(([name, title, role], i) => ({
  id: `m${String(i + 1).padStart(2, '0')}`,
  name,
  title,
  initials: initials(name),
  color: PALETTE[i % PALETTE.length],
  defaultRole: role ?? 'choriste',
}));

export const memberById = (id?: string | null) => MEMBERS.find((m) => m.id === id);
export const displayName = (m: Member) => (m.title ? `${m.name} (${m.title})` : m.name);

/** Calendrier de partage biblique : un membre partage la Parole à chaque répétition du lundi et du samedi. */
const DATES = [
  '2026-12-12', '2026-12-14', '2026-12-19', '2026-12-21', '2026-12-26', '2026-12-28', '2027-01-02', '2027-01-04',
  '2027-01-09', '2027-01-11', '2027-01-16', '2027-01-18', '2027-01-23', '2027-01-25', '2027-01-30', '2027-02-01',
  '2027-02-06', '2027-02-08', '2027-02-13', '2027-02-15', '2027-02-20', '2027-02-22', '2027-02-27', '2027-03-01',
  '2027-03-06', '2027-03-08', '2027-03-13', '2027-03-15', '2027-03-20', '2027-03-22', '2027-03-27', '2027-03-29',
  '2027-04-03', '2027-04-05', '2027-04-10',
];
export const SHARING = MEMBERS.map((m, i) => ({ n: i + 1, date: DATES[i], memberId: m.id }));
