import { AiConfig } from '@ooko/contracts';

export const AI_PROVIDERS = [
  'server',
  'none',
  'google',
  'anthropic',
  'openai',
  'openai-compatible',
] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

/** Rozpísané pole formulára nastavení AI, nech sa dá viazať na jednotlivé vstupy. */
export interface AiConfigDraft {
  provider: AiProvider;
  model: string;
  api_key: string;
  base_url: string;
}

export function empty_draft(provider: AiProvider): AiConfigDraft {
  return { provider, model: '', api_key: '', base_url: '' };
}

export function draft_from_config(config: AiConfig): AiConfigDraft {
  return {
    provider: config.provider,
    model: 'model' in config ? config.model : '',
    api_key: ('api_key' in config ? config.api_key : undefined) ?? '',
    base_url: 'base_url' in config ? config.base_url : '',
  };
}

export type BuildResult =
  { success: true; config: AiConfig } | { success: false; issues: string[] };

/** Poskladá `AiConfig` z formulára a overí ho cez Zod, nech chyby zodpovedajú serveru. */
export function build_ai_config(draft: AiConfigDraft): BuildResult {
  const { provider, model, api_key, base_url } = draft;
  const candidate =
    provider === 'none' || provider === 'server'
      ? { provider }
      : provider === 'openai-compatible'
        ? { provider, model, base_url, ...(api_key ? { api_key } : {}) }
        : { provider, model, api_key };

  const parsed = AiConfig.safeParse(candidate);
  if (parsed.success) return { success: true, config: parsed.data };
  return { success: false, issues: parsed.error.issues.map((issue) => issue.message) };
}
