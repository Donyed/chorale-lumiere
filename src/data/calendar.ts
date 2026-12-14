/** Dates et calendrier des séances (répétitions lundi, jeudi, samedi ; culte du dimanche). */
import { CHOIR } from '@/data/choir';
import { SHARING } from '@/data/members';

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const todayIso = () => iso(new Date());
export const addDays = (s: string, n: number) => {
  const d = parseIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const daysBetween = (a: string, b: string) => Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 86400000);

export function fmtDate(s: string, opts: { weekday?: boolean; year?: boolean; long?: boolean } = {}) {
  const d = parseIso(s);
  const day = DAYS[d.getDay()];
  const month = opts.long ? MONTHS_LONG[d.getMonth()] : MONTHS[d.getMonth()];
  const wd = opts.weekday ? `${opts.long ? day : day.slice(0, 3) + '.'} ` : '';
  return `${wd}${d.getDate()} ${month}${opts.year ? ' ' + d.getFullYear() : ''}`;
}
export const weekdayLabel = (s: string) => {
  const w = DAYS[parseIso(s).getDay()];
  return w[0].toUpperCase() + w.slice(1);
};

export type Session = { id: string; date: string; kind: 'Répétition' | 'Culte'; time: string; status: 'passee' | 'aujourdhui' | 'a-venir'; sharer?: string };

/** Séances générées autour d'aujourd'hui, à partir du rythme de la chorale. */
export function sessionsAround(pastDays = 35, futureDays = 21): Session[] {
  const today = todayIso();
  const out: Session[] = [];
  for (let i = -pastDays; i <= futureDays; i++) {
    const date = addDays(today, i);
    const wd = parseIso(date).getDay();
    const reh = CHOIR.rehearsals.find((r) => r.weekday === wd);
    const status = i < 0 ? 'passee' : i === 0 ? 'aujourdhui' : 'a-venir';
    const sharer = SHARING.find((s) => s.date === date)?.memberId;
    if (reh) out.push({ id: `r-${date}`, date, kind: 'Répétition', time: reh.time, status, sharer });
    if (wd === CHOIR.service.weekday) out.push({ id: `c-${date}`, date, kind: 'Culte', time: CHOIR.service.time, status });
  }
  return out;
}

export function sessionFromId(id: string): Session | undefined {
  const m = /^(r|c)-(\d{4}-\d{2}-\d{2})$/.exec(id);
  if (!m) return undefined;
  const date = m[2];
  const today = todayIso();
  const status = date < today ? 'passee' : date === today ? 'aujourdhui' : 'a-venir';
  const wd = parseIso(date).getDay();
  const reh = CHOIR.rehearsals.find((r) => r.weekday === wd);
  if (m[1] === 'r') return { id, date, kind: 'Répétition', time: reh?.time ?? '17:30', status, sharer: SHARING.find((s) => s.date === date)?.memberId };
  return { id, date, kind: 'Culte', time: CHOIR.service.time, status };
}

/** « 24/12/2026 » → « 2026-12-24 » (ou null si la date n'est pas valide). */
export function parseFr(s: string): string | null {
  const m = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  if (d.getMonth() !== Number(m[2]) - 1) return null;
  return iso(d);
}
export const toFr = (s: string) => {
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
};
