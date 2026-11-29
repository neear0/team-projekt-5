import { describe, expect, it } from 'vitest';
import { read_rubric_file } from './rubric_upload.ts';

const VALID_YAML = `
version: 1
id: test
title: Test
criteria:
  - id: c1
    title: Kritérium
    points: 1
    ai: Over nieco
`;

describe('read_rubric_file', () => {
  it('načíta platnú rubriku zo súboru', async () => {
    const file = new File([VALID_YAML], 'test.yaml', { type: 'application/yaml' });
    const result = await read_rubric_file(file);
    expect(result.success).toBe(true);
    if (result.success) expect(result.rubric.id).toBe('test');
  });

  it('vráti chyby pri neplatnom YAML', async () => {
    const file = new File(['criteria: [}'], 'bad.yaml');
    const result = await read_rubric_file(file);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.issues.length).toBeGreaterThan(0);
  });

  it('vráti chyby, keď rubrike chýbajú povinné polia', async () => {
    const file = new File(['version: 1'], 'incomplete.yaml');
    const result = await read_rubric_file(file);
    expect(result.success).toBe(false);
  });
});
