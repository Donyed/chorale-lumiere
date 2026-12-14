/**
 * Organisation de la Chorale Lumière : commissions et rôles personnels.
 * Pour chacun : QUOI faire, POURQUOI (fondement), COMMENT (pratiques concrètes).
 * Ces textes sont un point de départ : le comité les ajuste dans l'app au fil du temps.
 */
import type { IconName } from '@/components/Icon';

export type Guide = {
  quoi: string[];
  pourquoi: { text: string; ref: string };
  comment: string[];
};

export type Commission = Guide & {
  id: string;
  name: string;
  icon: IconName;
  color: string;
  role: string; // le rôle de la commission en une phrase
  indicateurs: string[]; // comment on mesure que la commission fait bien son travail
  rythme: string;
  special?: boolean;
};

export const COMMISSIONS: Commission[] = [
  {
    id: 'comite-suivi',
    name: 'Comité de suivi',
    icon: 'target',
    color: '#1A0B08',
    special: true,
    role: 'Veiller sur chaque membre, un par un, pour que personne ne se perde en chemin.',
    quoi: [
      'Tenir à jour la grille de suivi de chaque membre (prière, voix, instrument, Parole, programme, service).',
      'Repérer tôt les membres qui décrochent : absences répétées, retards, Academy à l’arrêt, silence.',
      'Organiser les contacts : appel, visite, entretien, prière, et noter la prochaine action.',
      'Suivre les décisions des réunions jusqu’à leur réalisation.',
      'Présenter chaque mois au comité un rapport de la santé de la chorale.',
    ],
    pourquoi: { text: 'Connais bien chacune de tes brebis, donne tes soins à tes troupeaux.', ref: 'Proverbes 27.23' },
    comment: [
      'Chaque membre du comité suit un petit groupe de membres (5 à 7).',
      'Un point hebdomadaire dans l’espace « Comité de suivi » : membres à suivre, contacts faits, actions en retard.',
      'Une évaluation de la grille par membre et par mois, avec le chef de pupitre et le mentor.',
      'Confidentialité absolue : ce qui est noté ici ne sort pas du comité.',
    ],
    indicateurs: ['Membres contactés dans le mois', 'Grilles évaluées ce mois', 'Actions de suivi en retard'],
    rythme: 'Point chaque semaine · rapport chaque mois',
  },
  {
    id: 'musique',
    name: 'Chants & Musique',
    icon: 'music',
    color: '#C2410C',
    role: 'Préparer la chorale à louer Dieu avec excellence, voix et instruments ensemble.',
    quoi: [
      'Choisir le répertoire selon le programme des cultes, prestations et veillées.',
      'Préparer les pistes par voix et les fiches des musiciens (accords, entrées, coupures).',
      'Conduire les répétitions du lundi, jeudi et samedi.',
      'Former les chefs de pupitre et faire progresser chaque voix.',
    ],
    pourquoi: { text: 'Ils étaient instruits pour chanter l’Éternel ; tous ceux qui étaient habiles…', ref: '1 Chroniques 25.7' },
    comment: [
      'Publier les chants à travailler au moins une semaine avant la prestation.',
      'Fixer pour chaque répétition un objectif clair (ex. : « le pont de tel chant »).',
      'Valider la maîtrise de chaque pupitre avant de programmer un chant.',
      'Faire un retour après chaque prestation dans le carnet de suivi.',
    ],
    indicateurs: ['Chants prêts à temps', 'Maîtrise moyenne par pupitre', 'Retours de prestation notés'],
    rythme: '3 répétitions par semaine · prestations du dimanche',
  },
  {
    id: 'discipline',
    name: 'Discipline',
    icon: 'clock',
    color: '#C9402F',
    role: 'Garder l’ordre, la ponctualité et la bonne tenue, dans l’amour.',
    quoi: [
      'Pointer les présences, retards, absences et excuses à chaque séance.',
      'Faire respecter le règlement intérieur et la tenue.',
      'Accompagner (pas seulement sanctionner) ceux qui s’éloignent.',
    ],
    pourquoi: { text: 'Que tout se fasse avec bienséance et avec ordre.', ref: '1 Corinthiens 14.40' },
    comment: [
      'Pointage dans l’app dès le début de la séance ; les membres à distance pointent depuis le direct.',
      'Chaque dimanche soir, envoyer au comité de suivi les membres avec 2 absences ou plus.',
      'Parler d’abord en privé, avec douceur, avant toute mesure.',
    ],
    indicateurs: ['Taux de présence', 'Taux de ponctualité', 'Absences non excusées'],
    rythme: 'À chaque séance · bilan chaque dimanche',
  },
  {
    id: 'intercession',
    name: 'Intercession',
    icon: 'flame',
    color: '#7C3AED',
    role: 'Porter la chorale, chaque membre et chaque prestation dans la prière.',
    quoi: [
      'Organiser la chaîne de prière et les jeûnes.',
      'Prier pour chaque membre au moins une fois par mois, nommément.',
      'Couvrir dans la prière les répétitions, veillées et prestations.',
      'Recevoir et suivre les sujets de prière des membres.',
    ],
    pourquoi: { text: 'Je cherche parmi eux un homme qui se tienne à la brèche devant moi.', ref: 'Ézéchiel 22.30' },
    comment: [
      'Ouvrir chaque répétition par un temps de prière.',
      'Une liste de prière mensuelle tirée de la liste des membres.',
      'Noter les exaucements dans le forum (Témoignages).',
    ],
    indicateurs: ['Membres portés dans la prière ce mois', 'Jeûnes et veillées tenus'],
    rythme: 'Prière avant chaque séance · jeûne selon le programme',
  },
  {
    id: 'evangelisation',
    name: 'Évangélisation',
    icon: 'megaphone',
    color: '#1F8A5B',
    role: 'Porter l’Évangile au-dehors par le chant et accueillir ceux qui viennent.',
    quoi: [
      'Organiser les visites (hôpitaux, prisons, familles) et sorties d’évangélisation.',
      'Accueillir et intégrer les nouveaux membres.',
      'Préparer les témoignages et exhortations des sorties.',
    ],
    pourquoi: { text: 'Allez par tout le monde, et prêchez la bonne nouvelle à toute la création.', ref: 'Marc 16.15' },
    comment: [
      'Une sortie par mois au minimum, notée au carnet de suivi.',
      'Chaque nouveau reçoit un parrain et commence le volume 1 de l’Academy.',
      'Faire le bilan de chaque sortie : personnes touchées, suites à donner.',
    ],
    indicateurs: ['Sorties réalisées', 'Nouveaux intégrés', 'Suites données'],
    rythme: 'Une sortie par mois',
  },
  {
    id: 'finances',
    name: 'Finances',
    icon: 'wallet',
    color: '#B86E08',
    role: 'Gérer l’argent de la chorale avec fidélité et transparence.',
    quoi: [
      'Collecter les cotisations et tenir le compte de chaque chantre.',
      'Enregistrer chaque entrée et chaque sortie, avec justificatif.',
      'Préparer le budget des projets (tenues, sonorisation, enregistrements).',
      'Rendre compte chaque mois au comité et à la chorale.',
    ],
    pourquoi: { text: 'Nous recherchons ce qui est bien, non seulement devant le Seigneur, mais aussi devant les hommes.', ref: '2 Corinthiens 8.21' },
    comment: [
      'Toute opération est saisie le jour même dans l’app.',
      'Deux personnes comptent ensemble les espèces.',
      'Rappels de cotisation bienveillants, jamais de liste publique des retardataires.',
    ],
    indicateurs: ['Cotisations perçues', 'Solde de la caisse', 'Avancement des projets'],
    rythme: 'Saisie au jour le jour · rapport mensuel',
  },
  {
    id: 'developpement',
    name: 'Développement',
    icon: 'target',
    color: '#0E7490',
    role: 'Faire grandir la chorale : projets, matériel, communication et vision.',
    quoi: [
      'Porter les projets (enregistrement, sonorisation, tenues, concerts, veillées).',
      'Gérer la communication : affiches, réseaux, cette application.',
      'Proposer et suivre les idées de croissance de la chorale.',
    ],
    pourquoi: { text: 'Quand il n’y a pas de vision, le peuple est sans frein.', ref: 'Proverbes 29.18' },
    comment: [
      'Chaque idée devient un point de réunion avec une évaluation de faisabilité.',
      'Chaque projet a un responsable, un budget, une échéance.',
      'Bilan trimestriel des projets au comité.',
    ],
    indicateurs: ['Projets en cours et réalisés', 'Idées étudiées'],
    rythme: 'Point mensuel · bilan trimestriel',
  },
];

export const commissionById = (id?: string | null) => COMMISSIONS.find((c) => c.id === id);

// ───────────────────────── Rôles personnels ─────────────────────────

export type Role = Guide & { id: string; title: string; comite?: boolean };

/** Ce que tout membre fait, quel que soit son rôle. */
export const BASE_DUTIES: Guide = {
  quoi: [
    'Être présent et à l’heure aux répétitions (lundi, jeudi, samedi) et aux prestations.',
    'Travailler sa voix avec les pistes entre les répétitions.',
    'Avancer dans Lumière Academy, une leçon par semaine.',
    'Partager la Parole quand vient son tour (calendrier de partage biblique).',
    'Payer sa cotisation et servir dans sa commission.',
  ],
  pourquoi: { text: 'Vous êtes une race élue, un sacerdoce royal, une nation sainte.', ref: '1 Pierre 2.9' },
  comment: [
    'Consulter l’accueil de l’app : priorités de la semaine et annonces.',
    'Pointer sa présence (ou s’excuser à l’avance).',
    'Cocher ses devoirs et ses leçons dans l’app.',
  ],
};

export const ROLES: Role[] = [
  {
    id: 'president',
    title: 'Président',
    comite: true,
    quoi: ['Porter la vision et représenter la chorale auprès de l’église.', 'Présider les réunions du comité et arbitrer.', 'Veiller sur les responsables de commission.'],
    pourquoi: { text: 'Paissez le troupeau de Dieu… non par contrainte, mais volontairement.', ref: '1 Pierre 5.2' },
    comment: ['Préparer l’ordre du jour de chaque réunion dans l’app.', 'Relire chaque mois le rapport du comité de suivi.', 'Rencontrer chaque responsable de commission une fois par mois.'],
  },
  {
    id: 'vice-president',
    title: 'Vice-président',
    comite: true,
    quoi: ['Seconder le président et le remplacer en son absence.', 'Suivre l’exécution des décisions des réunions.', 'Coordonner les commissions entre elles.'],
    pourquoi: { text: 'Deux valent mieux qu’un.', ref: 'Ecclésiaste 4.9' },
    comment: ['Suivre l’onglet « Points en suivi » des réunions chaque semaine.', 'Relancer les responsables des points en retard.'],
  },
  {
    id: 'secretaire',
    title: 'Secrétaire',
    comite: true,
    quoi: ['Rédiger les comptes rendus des réunions et des répétitions.', 'Tenir le carnet de suivi des activités.', 'Publier les communiqués.'],
    pourquoi: { text: 'Écris la vision, grave-la sur des tables, afin qu’on la lise couramment.', ref: 'Habacuc 2.2' },
    comment: ['Noter « ce qui a été dit » à chaque répétition, en direct dans l’app.', 'Ouvrir une fiche au carnet pour chaque activité, avant et après.'],
  },
  {
    id: 'tresorier',
    title: 'Trésorier(ère)',
    comite: true,
    quoi: ['Tenir la caisse et le compte de chaque chantre.', 'Préparer le rapport financier mensuel.'],
    pourquoi: { text: 'Celui qui est fidèle dans les moindres choses l’est aussi dans les grandes.', ref: 'Luc 16.10' },
    comment: ['Saisir chaque opération le jour même.', 'Présenter le solde et les cotisations à chaque réunion.'],
  },
  {
    id: 'maman',
    title: 'Maman de la chorale',
    comite: true,
    quoi: ['Conseiller, encourager et consoler les membres.', 'Prier pour les familles des membres.', 'Être une présence de sagesse dans les réunions.'],
    pourquoi: { text: 'Qu’elles enseignent les jeunes à aimer… à être sages.', ref: 'Tite 2.3-5' },
    comment: ['Écouter en privé ceux que le comité de suivi signale.', 'Visiter les membres éprouvés (maladie, deuil, naissance).'],
  },
  {
    id: 'chef-choeur',
    title: 'Chef de chœur',
    quoi: ['Diriger les répétitions et les prestations.', 'Choisir et arranger les chants avec la commission Chants & Musique.'],
    pourquoi: { text: 'Chenania, chef de musique, dirigeait la musique, car il était habile.', ref: '1 Chroniques 15.22' },
    comment: ['Annoncer l’objectif de chaque répétition.', 'Valider les pistes importées avant publication.'],
  },
  {
    id: 'chef-pupitre',
    title: 'Chef de pupitre',
    quoi: ['Faire progresser chaque voix de son pupitre.', 'Écouter les enregistrements envoyés et corriger.', 'Signaler au comité de suivi ceux qui décrochent.'],
    pourquoi: { text: 'Instruits pour chanter l’Éternel, le maître comme le disciple.', ref: '1 Chroniques 25.8' },
    comment: ['Travail par pupitre 15 minutes à chaque répétition.', 'Évaluer la voix de chacun une fois par mois.'],
  },
  {
    id: 'responsable-commission',
    title: 'Responsable de commission',
    comite: true,
    quoi: ['Animer sa commission et répartir les tâches.', 'Rendre compte au comité.'],
    pourquoi: { text: 'Que celui qui préside le fasse avec zèle.', ref: 'Romains 12.8' },
    comment: ['Un point mensuel de la commission, noté dans « Réunions ».', 'Tenir à jour les activités de sa commission dans le carnet.'],
  },
  {
    id: 'membre-comite',
    title: 'Membre du comité de suivi',
    comite: true,
    quoi: ['Suivre personnellement un petit groupe de membres.', 'Noter les contacts et les prochaines actions.'],
    pourquoi: { text: 'Veillez les uns sur les autres, pour vous exciter à la charité et aux bonnes œuvres.', ref: 'Hébreux 10.24' },
    comment: ['Contacter chaque membre de son groupe au moins une fois par mois.', 'Tout noter dans l’espace confidentiel du comité.'],
  },
  {
    id: 'mentor',
    title: 'Mentor Academy',
    quoi: ['Accompagner un ou deux disciples dans les volumes de l’Academy.', 'Valider leurs leçons et leurs versets.'],
    pourquoi: { text: 'Ce que tu as entendu de moi, confie-le à des hommes fidèles.', ref: '2 Timothée 2.2' },
    comment: ['Une rencontre par semaine, une leçon à la fois.', 'Réviser les versets mémorisés au début de chaque rencontre.'],
  },
  {
    id: 'musicien',
    title: 'Musicien',
    quoi: ['Accompagner les répétitions et prestations.', 'Préparer accords, entrées et coupures de chaque chant.'],
    pourquoi: { text: 'Louez-le avec le luth et la harpe !', ref: 'Psaume 150.3' },
    comment: ['Arriver 15 minutes avant pour l’installation.', 'Tenir à jour la fiche Musiciens de chaque chant.'],
  },
  {
    id: 'choriste',
    title: 'Choriste',
    quoi: ['Chanter avec excellence dans son pupitre.', 'Servir dans une commission.'],
    pourquoi: { text: 'Chantez à l’Éternel un cantique nouveau !', ref: 'Psaume 96.1' },
    comment: ['Travailler sa voix avec les pistes au moins 3 fois par semaine.', 'S’auto-évaluer sur chaque chant.'],
  },
];

export const roleById = (id?: string | null) => ROLES.find((r) => r.id === id) ?? ROLES[ROLES.length - 1];
