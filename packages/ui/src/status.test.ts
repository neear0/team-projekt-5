import { describe, expect, it } from 'vitest';
import { criterion_status, score_percent, score_status } from './status.ts';

describe('score_percent', () => {
  it('zaokrúhli percento', () => {
    expect(score_percent(34, 45)).toBe(76);
  });

  it('pri nulovom maxime vráti 0', () => {
    expect(score_percent(0, 0)).toBe(0);
  });
});

describe('score_status', () => {
  it('používa hranice 90 a 50 %', () => {
    expect(score_status(9, 10)).toBe('success');
    expect(score_status(89, 100)).toBe('warning');
    expect(score_status(5, 10)).toBe('warning');
    expect(score_status(49, 100)).toBe('error');
  });

  it('pri nulovom maxime vráti error', () => {
    expect(score_status(0, 0)).toBe('error');
  });
});

describe('criterion_status', () => {
  it('rozlíši plné, čiastočné a nulové body', () => {
    expect(criterion_status(5, 5)).toBe('success');
    expect(criterion_status(2, 5)).toBe('warning');
    expect(criterion_status(0, 5)).toBe('error');
  });
});
