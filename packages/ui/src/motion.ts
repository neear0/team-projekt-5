import { prefersReducedMotion } from 'svelte/motion';

/**
 * Dĺžka animácie v ms, alebo 0, keď si používateľ v systéme vypol pohyb.
 * Svelte prechody (fly, slide…) bežia v JavaScripte, globálne CSS pravidlo z base.css na ne nedosiahne.
 */
export function motion(ms: number): number {
  return prefersReducedMotion.current ? 0 : ms;
}

/** Spustí zmenu cez View Transitions API (plynulé prelínanie celej stránky), ak ho prehliadač má. */
export function with_view_transition(update: () => void): void {
  if (prefersReducedMotion.current || !('startViewTransition' in document)) {
    update();
    return;
  }
  document.startViewTransition(update);
}
