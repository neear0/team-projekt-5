import { z } from 'zod';

/**
 * Zdroj na analýzu: verejný GitHub repozitár alebo živý web na povolenom serveri
 * (predvolene študentské weby na bcstudent.fpvucm.sk). Iné hosty server neprijíma.
 */
export const RepoUrl = z
  .url({ protocol: /^https$/, hostname: /^(github\.com|bcstudent\.fpvucm\.sk)$/ })
  .max(300)
  .describe(
    'https://github.com/vlastnik/repozitar[/tree/vetva/cesta] alebo https://bcstudent.fpvucm.sk/~meno/',
  );

export const ErrorCode = z.enum([
  'bad_request',
  /** Chýba alebo vypršalo prihlásenie, UI má poslať používateľa na /login.html. */
  'unauthorized',
  'not_found',
  'method_not_allowed',
  'payload_too_large',
  'upstream_error',
  'invalid_archive',
  'internal',
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

/** Jednotný tvar chyby zo všetkých endpointov. */
export const ErrorBody = z.object({
  error: z.object({
    code: ErrorCode,
    message: z.string(),
    /** Pri `bad_request`: ktoré polia sú zlé. */
    issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
  }),
});
export type ErrorBody = z.infer<typeof ErrorBody>;

export const HealthResponse = z.object({
  status: z.literal('ok'),
  version: z.string(),
  region: z.string().nullable(),
  /** Server má vlastný kľúč pre AI, dá sa zvoliť `{ provider: 'server' }`. */
  server_ai: z.boolean(),
});
export type HealthResponse = z.infer<typeof HealthResponse>;
