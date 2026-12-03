import { describe, expect, it } from 'vitest';
import { build_ai_config, draft_from_config, empty_draft } from './ai_config_form.ts';

describe('build_ai_config', () => {
  it('none a server nepotrebujú žiadne ďalšie pole', () => {
    expect(build_ai_config(empty_draft('none'))).toEqual({
      success: true,
      config: { provider: 'none' },
    });
    expect(build_ai_config(empty_draft('server'))).toEqual({
      success: true,
      config: { provider: 'server' },
    });
  });

  it('google/anthropic/openai potrebujú model a api_key', () => {
    const draft = { ...empty_draft('google'), model: 'gemini-flash', api_key: 'abc' };
    expect(build_ai_config(draft)).toEqual({
      success: true,
      config: { provider: 'google', model: 'gemini-flash', api_key: 'abc' },
    });
  });

  it('google bez api_key zlyhá s chybou', () => {
    const draft = { ...empty_draft('google'), model: 'gemini-flash' };
    const result = build_ai_config(draft);
    expect(result.success).toBe(false);
  });

  it('openai-compatible potrebuje model a base_url, api_key je voliteľný', () => {
    const draft = {
      ...empty_draft('openai-compatible'),
      model: 'llama',
      base_url: 'https://openrouter.ai/api/v1',
    };
    expect(build_ai_config(draft)).toEqual({
      success: true,
      config: { provider: 'openai-compatible', model: 'llama', base_url: draft.base_url },
    });
  });

  it('openai-compatible odmietne neplatnú base_url', () => {
    const draft = { ...empty_draft('openai-compatible'), model: 'llama', base_url: 'not-a-url' };
    expect(build_ai_config(draft).success).toBe(false);
  });
});

describe('draft_from_config', () => {
  it('rozpíše uloženú konfiguráciu do poľí formulára', () => {
    expect(
      draft_from_config({ provider: 'google', model: 'gemini-flash', api_key: 'abc' }),
    ).toEqual({
      provider: 'google',
      model: 'gemini-flash',
      api_key: 'abc',
      base_url: '',
    });
    expect(draft_from_config({ provider: 'none' })).toEqual(empty_draft('none'));
  });
});
