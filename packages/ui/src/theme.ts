/** Farebná téma: system sa riadi nastavením operačného systému. */
export type Theme = 'system' | 'light' | 'dark';

/** Kľúč v localStorage. Rovnaký kľúč číta skript v apps/web/src/app.html pred vykreslením. */
export const THEME_STORAGE_KEY = 'ooko-theme';

export function read_theme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

/** Nastaví tému na <html> a zapamätá si ju (system voľbu zmaže). */
export function apply_theme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Bez localStorage (súkromný režim) téma platí len do obnovenia stránky.
  }
}
