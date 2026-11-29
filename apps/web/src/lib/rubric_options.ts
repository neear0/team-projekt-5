import type { Rubric } from '@ooko/contracts';

export type RubricSource = 'built-in' | 'custom';

/**
 * Rubrika na výber vo formulári. `key` je nezávislý od `rubric.id`, nech sa vlastná rubrika
 * nezrazí s pribalenou, ak má rovnaké id.
 */
export interface RubricOption {
  key: string;
  rubric: Rubric;
  source: RubricSource;
}

export function to_rubric_options(rubrics: Rubric[], source: RubricSource): RubricOption[] {
  return rubrics.map((rubric) => ({ key: `${source}:${rubric.id}`, rubric, source }));
}
