import { AiConfig } from '@ooko/contracts';

const STORAGE_KEY = 'ooko.ai_config';

/** Nastavenia AI (aj API kľúč) sa ukladajú do sessionStorage, nikdy do localStorage. */
export function save_ai_config(config: AiConfig): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // sessionStorage nemusí byť dostupné (napr. v súkromnom okne) - nastavenie sa stratí po obnovení.
  }
}

export function load_ai_config(): AiConfig | null {
  let raw: string | null;
  try {
    raw = sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  const parsed = AiConfig.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function clear_ai_config(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignorovať, nič nebolo uložené
  }
}
