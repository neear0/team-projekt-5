import type { HTMLAttributes } from 'svelte/elements';

/** Atribúty, ktoré Field dodá svojmu ovládaciemu prvku cez snippet. */
export type FieldControl = { id: string } & Pick<
  HTMLAttributes<HTMLElement>,
  'aria-describedby' | 'aria-invalid'
>;
