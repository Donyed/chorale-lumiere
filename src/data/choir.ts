/** Identité de la chorale. */
export const CHOIR = {
  name: 'Chorale Lumière',
  church: '5e CELPA Bethel',
  city: 'Bukavu',
  motto: 'Race royale',
  mottoLine: 'Tout en nous dit sainteté',
  mottoVerse: { text: 'Vous êtes une race élue, un sacerdoce royal, une nation sainte, un peuple acquis, afin que vous annonciez les vertus de celui qui vous a appelés des ténèbres à son admirable lumière.', ref: '1 Pierre 2.9' },
  rehearsals: [
    { weekday: 1, label: 'Lundi', time: '17:30' },
    { weekday: 4, label: 'Jeudi', time: '17:30' },
    { weekday: 6, label: 'Samedi', time: '15:00' },
  ],
  service: { weekday: 0, label: 'Dimanche', time: '09:00' },
  place: '5e CELPA Bethel',
};

/** Pupitres et musiciens. */
export const SECTIONS = [
  { id: 'S', label: 'Soprano' },
  { id: 'A', label: 'Alto' },
  { id: 'T', label: 'Ténor' },
  { id: 'B', label: 'Basse' },
  { id: 'M', label: 'Musicien' },
] as const;
