import type { Rubric } from '@ooko/contracts';
import { describe, expect, it } from 'vitest';
import { to_rubric_options } from './rubric_options.ts';

function stub_rubric(id: string): Rubric {
  return {
    version: 1,
    id,
    title: id,
    criteria: [{ id: 'c1', title: 'c1', points: 1, rules: [], ai: 'test' }],
  };
}

describe('to_rubric_options', () => {
  it('odlíši vlastnú a pribalenú rubriku s rovnakým id', () => {
    const built_in = to_rubric_options([stub_rubric('web')], 'built-in');
    const custom = to_rubric_options([stub_rubric('web')], 'custom');

    expect(built_in[0]?.key).not.toBe(custom[0]?.key);
    expect(built_in[0]?.source).toBe('built-in');
    expect(custom[0]?.source).toBe('custom');
  });
});
