<!--
  Popis, ovládací prvok, nápoveda a chyba v jednom stĺpci. Ovládací prvok dostane id a aria
  atribúty cez snippet: {#snippet children(control)}<Input {...control} />{/snippet}
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import CircleX from '@lucide/svelte/icons/circle-x';
  import { slide } from 'svelte/transition';
  import type { FieldControl } from '../field.ts';
  import { motion } from '../motion.ts';

  type Props = {
    label: string;
    hint?: string | Snippet;
    error?: string | null;
    optional?: boolean;
    children: Snippet<[FieldControl]>;
  };

  let { label, hint, error, optional = false, children }: Props = $props();

  const id = $props.id();
  const hint_id = `${id}-hint`;
  const error_id = `${id}-error`;

  const control = $derived<FieldControl>({
    id,
    'aria-describedby':
      [hint ? hint_id : null, error ? error_id : null].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : undefined,
  });
</script>

<div class="field">
  <label for={id}>
    {label}{#if optional}<span class="optional"> (voliteľné)</span>{/if}
  </label>
  {@render children(control)}
  {#if hint}
    <p class="hint" id={hint_id} transition:slide={{ duration: motion(180) }}>
      {#if typeof hint === 'string'}{hint}{:else}{@render hint()}{/if}
    </p>
  {/if}
  {#if error}
    <p class="error" id={error_id} transition:slide={{ duration: motion(180) }}>
      <CircleX aria-hidden="true" />
      <span>{error}</span>
    </p>
  {/if}
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    line-height: var(--leading-normal);
  }

  label {
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
  }

  .optional {
    font-weight: var(--weight-regular);
    color: var(--color-text-muted);
  }

  p {
    margin: 0;
    font-size: var(--text-xs);
    line-height: var(--leading-snug);
  }

  .hint {
    color: var(--color-text-muted);
  }

  .error {
    display: flex;
    gap: var(--space-1);
    align-items: flex-start;
    color: var(--color-error-text);
  }

  .error :global(svg) {
    width: 1rem;
    height: 1rem;
    flex: none;
    margin-top: 0.05rem;
  }
</style>
