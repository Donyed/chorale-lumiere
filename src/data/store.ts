/**
 * État de l'app, conservé sur l'appareil (AsyncStorage ; localStorage sur le web).
 * En attendant le serveur, chaque téléphone garde ses données : le futur backend synchronisera
 * ce même modèle entre tous les membres (voir docs/VISION.md).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { addDays, todayIso } from '@/data/calendar';
import { MEMBERS } from '@/data/members';

// ───────────────────────── Types ─────────────────────────

export type Section = 'S' | 'A' | 'T' | 'B' | 'M';
export type Mark = 'present' | 'distance' | 'retard' | 'excuse' | 'absent';
export const MARKS: Record<Mark, { label: string; short: string; color: string; soft: string }> = {
  present: { label: 'Présent', short: 'P', color: '#1F8A5B', soft: '#DDF2E7' },
  distance: { label: 'À distance', short: 'D', color: '#2F6FB0', soft: '#E3EDF8' },
  retard: { label: 'En retard', short: 'R', color: '#B86E08', soft: '#FCEBD2' },
  excuse: { label: 'Excusé', short: 'E', color: '#6E5F59', soft: '#F1EAE0' },
  absent: { label: 'Absent', short: 'A', color: '#C9402F', soft: '#F9E1DD' },
};

export type Grid = { priere: number; vocal: number; instrumental: number; meditation: number; programme: number; service: number };
export const GRID_LABELS: Record<keyof Grid, string> = {
  priere: 'Vie de prière',
  vocal: 'Performance vocale',
  instrumental: 'Performance instrumentale',
  meditation: 'Méditation de la Parole',
  programme: 'Suivi du programme',
  service: 'Engagement & service',
};

export type Profile = { section?: Section; commissionId?: string; roleId?: string; phone?: string; birthday?: string; mentorId?: string; followerId?: string; tasks?: string[] };
export type Evaluation = { id: string; memberId: string; date: string; grid: Grid; by: string; note?: string };
export type Tx = { id: string; date: string; label: string; amount: number; kind: 'in' | 'out'; category: string; memberId?: string };
export type Announcement = { id: string; kind: 'Communiqué' | 'Annonce' | 'Rappel' | 'Priorité'; title: string; body: string; date: string; author: string; pinned?: boolean };
export type Reply = { author: string; text: string; date: string };
export type Thread = { id: string; category: string; title: string; author: string; body: string; date: string; amen: number; replies: Reply[] };
export type SessionNotes = { summary: string[]; homework: string[]; word?: { ref: string; text: string } };

export type ActivityStatus = 'prevue' | 'en-cours' | 'realisee' | 'reportee' | 'annulee';
export type Activity = {
  id: string;
  title: string;
  date: string;
  kind: string;
  commissionId?: string;
  responsibleId?: string;
  place?: string;
  theme?: string;
  verse?: string;
  objective?: string;
  status: ActivityStatus;
  participants?: number;
  rating?: number;
  strengths?: string;
  improve?: string;
  nextSteps?: string;
};

export type PointStatus = 'propose' | 'etude' | 'adopte' | 'en-cours' | 'realise' | 'abandonne';
export type Feasibility = { date: string; by: string; moyens: number; personnes: number; delai: number; progress: number; comment?: string };
export type Point = { id: string; title: string; detail?: string; ownerId?: string; due?: string; status: PointStatus; evaluations: Feasibility[] };
export type Meeting = { id: string; title: string; date: string; time?: string; kind: 'Comité' | 'Générale' | 'Commission'; commissionId?: string; attendees: string[]; points: Point[]; notes?: string; example?: boolean };

export type FollowUp = { id: string; memberId: string; date: string; kind: 'Appel' | 'Visite' | 'Entretien' | 'Prière' | 'Message'; by: string; note: string; nextAction?: string; nextDate?: string; done?: boolean };

export type State = {
  meId: string | null;
  profiles: Record<string, Profile>;
  leads: Record<string, string>; // commissionId -> memberId
  marks: Record<string, Record<string, Mark>>;
  notes: Record<string, SessionNotes>;
  homeworkDone: Record<string, boolean>;
  evaluations: Evaluation[];
  academy: Record<string, Record<string, boolean>>;
  transactions: Tx[];
  monthlyDue: number;
  announcements: Announcement[];
  threads: Thread[];
  amened: Record<string, boolean>;
  carnet: Activity[];
  meetings: Meeting[];
  followups: FollowUp[];
  sharing: Record<number, { done: boolean; ref?: string }>;
  imports: { id: string; url: string; title: string; step: number }[];
};

// ───────────────────────── Valeurs de départ ─────────────────────────

const today = todayIso();

const initial: State = {
  meId: null,
  profiles: Object.fromEntries(MEMBERS.map((m) => [m.id, { roleId: m.defaultRole }])),
  leads: {},
  marks: {},
  notes: {},
  homeworkDone: {},
  evaluations: [],
  academy: {},
  transactions: [],
  monthlyDue: 5,
  announcements: [
    {
      id: 'a-bienvenue',
      kind: 'Communiqué',
      title: 'Bienvenue sur Lumière',
      body: 'Notre espace à nous : répétitions, Lumière Academy, carnet de suivi, réunions, présences et finances. Race royale — tout en nous dit sainteté.',
      date: today,
      author: 'm12',
      pinned: true,
    },
  ],
  threads: [],
  amened: {},
  carnet: [
    {
      id: 'act-nuit-adoration-2026',
      title: 'Nuit d’adoration',
      date: '2026-11-06',
      kind: 'Veillée',
      commissionId: 'musique',
      place: 'Église 5e CELPA Bethel',
      theme: 'La délivrance par l’adoration',
      verse: '2 Corinthiens 3.18',
      objective: 'Veillée de 19h00 jusqu’à l’aube.',
      status: 'realisee',
    },
  ],
  meetings: [
    {
      id: 'meet-exemple',
      example: true,
      title: 'Réunion du comité (exemple)',
      date: addDays(today, 3),
      time: '18:30',
      kind: 'Comité',
      attendees: ['m12', 'm14', 'm20'],
      points: [
        {
          id: 'pt-ex-1',
          title: 'Exemple : organiser une prochaine nuit d’adoration',
          detail: 'Point d’exemple pour découvrir l’évaluation de faisabilité. À supprimer.',
          ownerId: 'm14',
          due: addDays(today, 45),
          status: 'etude',
          evaluations: [{ date: today, by: 'm12', moyens: 3, personnes: 4, delai: 3, progress: 10, comment: 'Exemple : salle disponible, budget sono à confirmer.' }],
        },
      ],
    },
  ],
  followups: [],
  sharing: {},
  imports: [],
};

// ───────────────────────── Magasin ─────────────────────────

const KEY = 'lumiere:v1';
let state: State = initial;
let hydrated = false;
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function emit() {
  listeners.forEach((l) => l());
}
function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  emit();
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined);
  }, 250);
}

async function hydrate() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...initial, ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // stockage indisponible : on garde les valeurs de départ
  }
  hydrated = true;
  emit();
}

/** Attend le chargement des données enregistrées (à appeler dans la mise en page racine). */
export function useHydrated() {
  const [ready, setReady] = useState(hydrated);
  useEffect(() => {
    if (hydrated) return;
    hydrate().then(() => setReady(true));
  }, []);
  return ready;
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
    () => select(state),
  );
}
export const getState = () => state;

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ───────────────────────── Sélecteurs utiles ─────────────────────────

export function profileOf(s: State, memberId: string): Profile {
  return s.profiles[memberId] ?? {};
}

/** Présence d'un membre sur les séances pointées. */
export function attendanceOf(s: State, memberId: string) {
  const c = { present: 0, distance: 0, retard: 0, excuse: 0, absent: 0 } as Record<Mark, number>;
  let total = 0;
  for (const marks of Object.values(s.marks)) {
    const m = marks[memberId];
    if (m) {
      c[m] += 1;
      total += 1;
    }
  }
  const came = c.present + c.distance + c.retard;
  return { counts: c, total, rate: total ? came / total : null, punctuality: came ? (c.present + c.distance) / came : null };
}

export function lastEvaluation(s: State, memberId: string) {
  return s.evaluations.filter((e) => e.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function gridAverage(g: Grid, section?: Section) {
  const keys = (Object.keys(g) as (keyof Grid)[]).filter((k) => (section === 'M' ? k !== 'vocal' : k !== 'instrumental'));
  return keys.reduce((n, k) => n + g[k], 0) / keys.length;
}

/** Faisabilité d'un point (1 à 5) : moyenne des moyens, des personnes et du délai, à la dernière évaluation. */
export function feasibility(p: Point) {
  const last = p.evaluations[p.evaluations.length - 1];
  if (!last) return null;
  return { score: (last.moyens + last.personnes + last.delai) / 3, progress: last.progress, last };
}

// ───────────────────────── Actions ─────────────────────────

export const actions = {
  login(memberId: string) {
    set({ meId: memberId });
  },
  logout() {
    set({ meId: null });
  },
  setProfile(memberId: string, patch: Partial<Profile>) {
    set({ profiles: { ...state.profiles, [memberId]: { ...state.profiles[memberId], ...patch } } });
  },
  setLead(commissionId: string, memberId: string) {
    set({ leads: { ...state.leads, [commissionId]: memberId } });
  },
  setMark(sessionId: string, memberId: string, mark: Mark | null) {
    const cur = { ...(state.marks[sessionId] ?? {}) };
    if (mark) cur[memberId] = mark;
    else delete cur[memberId];
    set({ marks: { ...state.marks, [sessionId]: cur } });
  },
  setNotes(sessionId: string, notes: SessionNotes) {
    set({ notes: { ...state.notes, [sessionId]: notes } });
  },
  toggleHomework(key: string) {
    set({ homeworkDone: { ...state.homeworkDone, [key]: !state.homeworkDone[key] } });
  },
  addEvaluation(e: Omit<Evaluation, 'id'>) {
    set({ evaluations: [...state.evaluations, { ...e, id: uid('ev') }] });
  },
  toggleLesson(memberId: string, key: string) {
    const mine = { ...(state.academy[memberId] ?? {}) };
    mine[key] = !mine[key];
    set({ academy: { ...state.academy, [memberId]: mine } });
  },
  addTx(t: Omit<Tx, 'id'>) {
    set({ transactions: [{ ...t, id: uid('tx') }, ...state.transactions] });
  },
  setMonthlyDue(v: number) {
    set({ monthlyDue: v });
  },
  publish(a: Omit<Announcement, 'id' | 'date'>) {
    set({ announcements: [{ ...a, id: uid('an'), date: todayIso() }, ...state.announcements] });
  },
  amen(key: string) {
    set({ amened: { ...state.amened, [key]: !state.amened[key] } });
  },
  newThread(t: Omit<Thread, 'id' | 'date' | 'amen' | 'replies'>) {
    set({ threads: [{ ...t, id: uid('th'), date: todayIso(), amen: 0, replies: [] }, ...state.threads] });
  },
  reply(threadId: string, author: string, text: string) {
    set({ threads: state.threads.map((t) => (t.id === threadId ? { ...t, replies: [...t.replies, { author, text, date: todayIso() }] } : t)) });
  },
  newActivityId: () => uid('act'),
  saveActivity(a: Activity) {
    const exists = state.carnet.some((x) => x.id === a.id);
    set({ carnet: exists ? state.carnet.map((x) => (x.id === a.id ? a : x)) : [a, ...state.carnet] });
  },
  deleteActivity(id: string) {
    set({ carnet: state.carnet.filter((x) => x.id !== id) });
  },
  newMeeting(m: Omit<Meeting, 'id' | 'points'>) {
    const id = uid('meet');
    set({ meetings: [{ ...m, id, points: [] }, ...state.meetings] });
    return id;
  },
  updateMeeting(id: string, patch: Partial<Meeting>) {
    set({ meetings: state.meetings.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  },
  deleteMeeting(id: string) {
    set({ meetings: state.meetings.filter((m) => m.id !== id) });
  },
  addPoint(meetingId: string, p: Omit<Point, 'id' | 'evaluations' | 'status'>) {
    set({ meetings: state.meetings.map((m) => (m.id === meetingId ? { ...m, points: [...m.points, { ...p, id: uid('pt'), status: 'propose', evaluations: [] }] } : m)) });
  },
  updatePoint(meetingId: string, pointId: string, patch: Partial<Point>) {
    set({ meetings: state.meetings.map((m) => (m.id === meetingId ? { ...m, points: m.points.map((p) => (p.id === pointId ? { ...p, ...patch } : p)) } : m)) });
  },
  deletePoint(meetingId: string, pointId: string) {
    set({ meetings: state.meetings.map((m) => (m.id === meetingId ? { ...m, points: m.points.filter((p) => p.id !== pointId) } : m)) });
  },
  evaluatePoint(meetingId: string, pointId: string, f: Feasibility) {
    set({ meetings: state.meetings.map((m) => (m.id === meetingId ? { ...m, points: m.points.map((p) => (p.id === pointId ? { ...p, evaluations: [...p.evaluations, f] } : p)) } : m)) });
  },
  addFollowUp(f: Omit<FollowUp, 'id'>) {
    set({ followups: [{ ...f, id: uid('fu') }, ...state.followups] });
  },
  toggleFollowUp(id: string) {
    set({ followups: state.followups.map((f) => (f.id === id ? { ...f, done: !f.done } : f)) });
  },
  setSharing(n: number, v: { done: boolean; ref?: string }) {
    set({ sharing: { ...state.sharing, [n]: v } });
  },
  addImport(url: string, title: string) {
    const id = uid('imp');
    set({ imports: [{ id, url, title, step: 0 }, ...state.imports] });
    return id;
  },
  advanceImport(id: string) {
    set({ imports: state.imports.map((i) => (i.id === id ? { ...i, step: i.step + 1 } : i)) });
  },
};
