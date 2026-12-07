import { describe, expect, it } from 'vitest';
import {
  criteria_count,
  elapsed_seconds,
  idle_pipeline,
  mark_step,
  stop_running,
} from './pipeline.ts';

describe('mark_step', () => {
  it('zapíše začiatok a koniec kroku', () => {
    let pipeline = mark_step(idle_pipeline(), 'static', 'running', 1_000);
    expect(pipeline.static).toEqual({ status: 'running', started_at: 1_000, finished_at: null });
    pipeline = mark_step(pipeline, 'static', 'done', 13_000);
    expect(pipeline.static).toEqual({ status: 'done', started_at: 1_000, finished_at: 13_000 });
    expect(pipeline.runtime.status).toBe('idle');
  });
});

describe('stop_running', () => {
  it('zastaví iba bežiace kroky', () => {
    let pipeline = mark_step(idle_pipeline(), 'static', 'running', 0);
    pipeline = mark_step(pipeline, 'static', 'done', 5_000);
    pipeline = mark_step(pipeline, 'runtime', 'running', 0);
    pipeline = stop_running(pipeline, 'error', 9_000);
    expect(pipeline.static.status).toBe('done');
    expect(pipeline.runtime).toEqual({ status: 'error', started_at: 0, finished_at: 9_000 });
    expect(pipeline.ai.status).toBe('idle');
  });
});

describe('elapsed_seconds', () => {
  it('ráta doterajší čas bežiaceho kroku a celý čas hotového', () => {
    const running = mark_step(idle_pipeline(), 'ai', 'running', 2_000).ai;
    expect(elapsed_seconds(running, 9_600)).toBe(8);
    expect(elapsed_seconds({ status: 'done', started_at: 0, finished_at: 21_400 }, 99_000)).toBe(
      21,
    );
    expect(elapsed_seconds(idle_pipeline().ai, 5_000)).toBeNull();
  });
});

describe('criteria_count', () => {
  it('skloňuje podľa počtu', () => {
    expect(criteria_count(1)).toBe('1 kritérium');
    expect(criteria_count(3)).toBe('3 kritériá');
    expect(criteria_count(5)).toBe('5 kritérií');
    expect(criteria_count(0)).toBe('0 kritérií');
  });
});
