<!--
  Tlačidlo. primary = hlavná akcia na obrazovke (najviac jedna), secondary = ďalšie akcie,
  ghost = málo dôležité akcie v hlavičke alebo pri poliach.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Props = HTMLButtonAttributes & {
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'md' | 'sm';
    children: Snippet;
  };

  let { variant = 'primary', size = 'md', type = 'button', children, ...rest }: Props = $props();
</script>

<button {type} class="button {variant} {size}" {...rest}>
  {@render children()}
</button>

<style>
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius);
    font-family: var(--font-sans);
    font-weight: var(--weight-medium);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--duration-fast) var(--ease-out),
      border-color var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out),
      transform var(--duration-fast) var(--ease-out);
  }

  .button:active:not(:disabled) {
    transform: translateY(1px) scale(0.99);
  }

  .md {
    min-height: 2.75rem;
    padding: 0 var(--space-4);
    font-size: var(--text-base);
  }

  .sm {
    min-height: 2.25rem;
    padding: 0 var(--space-3);
    font-size: var(--text-sm);
  }

  .primary {
    background: var(--color-primary);
    color: var(--color-primary-contrast);
  }

  .primary:hover:not(:disabled) {
    background: var(--color-primary-hover);
  }

  .secondary {
    background: var(--color-surface);
    border-color: var(--color-border-control);
    color: var(--color-text);
  }

  .secondary:hover:not(:disabled) {
    background: var(--color-sunken);
  }

  .ghost {
    background: transparent;
    color: var(--color-text-muted);
  }

  .ghost:hover:not(:disabled) {
    background: var(--color-sunken);
    color: var(--color-text);
  }

  .button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .button :global(svg) {
    width: 1.1em;
    height: 1.1em;
    flex: none;
  }
</style>
