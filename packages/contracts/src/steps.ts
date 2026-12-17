import { z } from 'zod';
import { RepoUrl } from './common.ts';
import { Finding } from './finding.ts';
import { Rubric, Rule } from './rubric.ts';

export const SourceFile = z.object({
  path: z.string(),
  content: z.string(),
});
export type SourceFile = z.infer<typeof SourceFile>;

/** Ako dopadlo jedno pravidlo rubriky. */
export const RuleResult = z.object({
  criterion_id: z.string(),
  rule: Rule,
  passed: z.boolean(),
  /**
   * Pravidlo sa nedalo vyhodnotiť (nedostupný validátor, chybný selektor v rubrike …).
   * Nie je to chyba študenta, body za pravidlo sa nerátajú ani nestrhávajú.
   */
  skipped: z.boolean().optional(),
  message: z.string(),
  findings: z.array(Finding),
});
export type RuleResult = z.infer<typeof RuleResult>;

// Krok 1: statická analýza

export const StaticRequest = z.object({
  repo_url: RepoUrl,
  rubric: Rubric,
});
export type StaticRequest = z.infer<typeof StaticRequest>;

export const StaticResponse = z.object({
  files: z.array(SourceFile),
  findings: z.array(Finding),
  rule_results: z.array(RuleResult),
});
export type StaticResponse = z.infer<typeof StaticResponse>;

// Krok 2: runtime analýza

export const Screenshot = z.object({
  width: z.int().positive(),
  mime_type: z.enum(['image/jpeg', 'image/webp']),
  /** Obrázok v base64. */
  data: z.string(),
});
export type Screenshot = z.infer<typeof Screenshot>;

/** Skóre z Lighthouse (0–100). `null`, ak Lighthouse nebežal. */
export const LighthouseScores = z.object({
  performance: z.number().min(0).max(100),
  accessibility: z.number().min(0).max(100),
  best_practices: z.number().min(0).max(100),
  seo: z.number().min(0).max(100),
});
export type LighthouseScores = z.infer<typeof LighthouseScores>;

export const RuntimeRequest = z.object({
  repo_url: RepoUrl,
  rubric: Rubric,
});
export type RuntimeRequest = z.infer<typeof RuntimeRequest>;

export const RuntimeResponse = z.object({
  screenshots: z.array(Screenshot),
  lighthouse: LighthouseScores.nullable(),
  findings: z.array(Finding),
  rule_results: z.array(RuleResult),
});
export type RuntimeResponse = z.infer<typeof RuntimeResponse>;

// Krok 3: AI hodnotenie

export const AiConfig = z.discriminatedUnion('provider', [
  z.object({
    provider: z.enum(['google', 'anthropic', 'openai']),
    model: z.string().min(1),
    api_key: z.string().min(1),
  }),
  z.object({
    provider: z.literal('openai-compatible'),
    base_url: z.url(),
    model: z.string().min(1),
    api_key: z.string().optional(),
  }),
  /** Kľúč a model z nastavení servera (GEMINI_API_KEY, GEMINI_MODEL), iba po prihlásení. */
  z.object({ provider: z.literal('server') }),
  z.object({ provider: z.literal('none') }),
]);
export type AiConfig = z.infer<typeof AiConfig>;

export const AiRequest = z.object({
  ai: AiConfig,
  rubric: Rubric,
  static: StaticResponse,
  runtime: RuntimeResponse,
});
export type AiRequest = z.infer<typeof AiRequest>;

export const CriterionResult = z.object({
  id: z.string(),
  title: z.string(),
  group: z.string().optional(),
  points: z.number().min(0),
  max_points: z.number().positive(),
  reasoning: z.string(),
  findings: z.array(Finding),
});
export type CriterionResult = z.infer<typeof CriterionResult>;

export const AiResponse = z.object({
  summary: z.string(),
  /** Model, ktorý hodnotil, `null` bez AI. */
  model: z.string().nullable().default(null),
  criteria: z.array(CriterionResult),
  /** Nálezy AI, ktoré nepatria ku kritériu, napr. pokus v kóde ovplyvniť hodnotenie. */
  findings: z.array(Finding).default([]),
});
export type AiResponse = z.infer<typeof AiResponse>;

// Zoznam študentských webov na výber

export const Student = z.object({
  meno: z.string(),
  /** Názov webu, napr. „Tenisky“. */
  nazov: z.string(),
  /** Adresa webu na analýzu, končí lomkou. */
  url: z.string(),
  dokumentacia: z.string().optional(),
});
export type Student = z.infer<typeof Student>;

export const StudentiResponse = z.object({
  skupiny: z.array(z.object({ nazov: z.string(), studenti: z.array(Student) })),
});
export type StudentiResponse = z.infer<typeof StudentiResponse>;
