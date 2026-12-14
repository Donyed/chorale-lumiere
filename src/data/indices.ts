import { academyStatus } from '@/data/academy';
import { attendanceOf, gridAverage, lastEvaluation, State } from '@/data/store';

/**
 * Indice Lumière (0–100) : moyenne des parties connues pour ce membre —
 * taux de présence, dernière grille de suivi (sur 5) et progression Academy.
 * null tant qu'aucune donnée n'a été saisie.
 */
export function lumiereIndex(s: State, memberId: string) {
  const att = attendanceOf(s, memberId);
  const last = lastEvaluation(s, memberId);
  const aca = academyStatus(s.academy[memberId] ?? {});
  const parts = [att.rate, last ? gridAverage(last.grid, s.profiles[memberId]?.section) / 5 : null, aca.total ? aca.ratio : null].filter((x): x is number => x != null);
  return parts.length ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) : null;
}
