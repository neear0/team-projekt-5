import type { Step } from '@ooko/client';

/** Stav jedného kroku analýzy tak, ako ho ukazuje úvodná obrazovka. */
export type StepStatus = 'idle' | 'running' | 'done' | 'error' | 'cancelled';

export interface StepProgress {
  status: StepStatus;
  /** Čas v ms (Date.now()), keď krok začal, inak null. */
  started_at: number | null;
  finished_at: number | null;
}

export type Pipeline = Record<Step, StepProgress>;

/** Poradie krokov na obrazovke. Statická analýza a prehliadač bežia naraz, AI po nich. */
export const STEPS: readonly Step[] = ['static', 'runtime', 'ai'];

export function idle_pipeline(): Pipeline {
  const idle = (): StepProgress => ({ status: 'idle', started_at: null, finished_at: null });
  return { static: idle(), runtime: idle(), ai: idle() };
}

/** Nový stav po udalosti z client.analyze (on_progress). */
export function mark_step(
  pipeline: Pipeline,
  step: Step,
  state: 'running' | 'done',
  now: number,
): Pipeline {
  const current = pipeline[step];
  const next: StepProgress =
    state === 'running'
      ? { status: 'running', started_at: now, finished_at: null }
      : { status: 'done', started_at: current.started_at ?? now, finished_at: now };
  return { ...pipeline, [step]: next };
}

/** Pri chybe alebo zrušení: bežiace kroky skončia so stavom status, ostatné zostanú. */
export function stop_running(
  pipeline: Pipeline,
  status: 'error' | 'cancelled',
  now: number,
): Pipeline {
  const result = { ...pipeline };
  for (const step of STEPS) {
    if (result[step].status === 'running') {
      result[step] = { ...result[step], status, finished_at: now };
    }
  }
  return result;
}

/** Celé sekundy behu kroku (pri bežiacom kroku doteraz), alebo null, ak nezačal. */
export function elapsed_seconds(progress: StepProgress, now: number): number | null {
  if (progress.started_at === null) return null;
  return Math.max(0, Math.round(((progress.finished_at ?? now) - progress.started_at) / 1000));
}

/** Slovenský tvar slova „kritérium“ pre počet. */
export function criteria_count(count: number): string {
  if (count === 1) return '1 kritérium';
  if (count >= 2 && count <= 4) return `${String(count)} kritériá`;
  return `${String(count)} kritérií`;
}
