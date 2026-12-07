/** Stav, ktorý nesú farby success / warning / error / info z tokens.css. */
export type Status = 'success' | 'warning' | 'error' | 'info' | 'neutral';

/** Stav bodového hodnotenia. */
export type ScoreStatus = 'success' | 'warning' | 'error';

export const SCORE_STATUS_LABELS: Record<ScoreStatus, string> = {
  success: 'splnené',
  warning: 'čiastočne splnené',
  error: 'nesplnené',
};

/** Percento bodov zaokrúhlené na celé číslo; pri max_points 0 je to 0. */
export function score_percent(points: number, max_points: number): number {
  if (max_points <= 0) return 0;
  return Math.round((points / max_points) * 100);
}

/** Celkové skóre: od 90 % splnené, od 50 % čiastočne, inak nesplnené (hranice ako Lighthouse). */
export function score_status(points: number, max_points: number): ScoreStatus {
  const percent = max_points > 0 ? (points / max_points) * 100 : 0;
  if (percent >= 90) return 'success';
  if (percent >= 50) return 'warning';
  return 'error';
}

/** Jedno kritérium: plný počet bodov, žiadne body, alebo niečo medzi. */
export function criterion_status(points: number, max_points: number): ScoreStatus {
  if (points >= max_points) return 'success';
  if (points <= 0) return 'error';
  return 'warning';
}
