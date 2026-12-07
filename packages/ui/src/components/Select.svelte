<!-- Výber z možností; <option> sa vkladajú ako obsah. Používaj vo vnútri Field. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLSelectAttributes } from 'svelte/elements';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';

  type Props = HTMLSelectAttributes & { children: Snippet };

  let { value = $bindable(), children, ...rest }: Props = $props();
</script>

<div class="select">
  <select bind:value {...rest}>
    {@render children()}
  </select>
  <ChevronDown aria-hidden="true" />
</div>

<style>
  .select {
    position: relative;
    display: flex;
  }

  select {
    appearance: none;
    width: 100%;
    min-height: 2.75rem;
    padding: var(--space-2) var(--space-8) var(--space-2) var(--space-3);
    border: 1px solid var(--color-border-control);
    border-radius: var(--radius);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-base);
    cursor: pointer;
  }

  select:hover:not(:disabled) {
    border-color: var(--color-text-muted);
  }

  select:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 0;
    border-color: var(--color-primary);
  }

  select:disabled {
    background: var(--color-sunken);
    cursor: not-allowed;
  }

  .select :global(svg) {
    position: absolute;
    right: var(--space-3);
    top: 50%;
    width: 1rem;
    height: 1rem;
    transform: translateY(-50%);
    color: var(--color-text-muted);
    pointer-events: none;
  }
</style>
