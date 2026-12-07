<!-- Textové pole. Používaj vo vnútri Field, ktoré dodá id a aria atribúty. -->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  let { value = $bindable(), ...rest }: HTMLInputAttributes = $props();
</script>

<input class="input" bind:value {...rest} />

<style>
  .input {
    width: 100%;
    min-height: 2.75rem;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border-control);
    border-radius: var(--radius);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-base); /* aspoň 16 px, inak iOS pri fokuse priblíži stránku */
  }

  .input::placeholder {
    color: var(--color-text-muted);
  }

  .input:hover:not(:disabled) {
    border-color: var(--color-text-muted);
  }

  .input:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 0;
    border-color: var(--color-primary);
  }

  .input[aria-invalid='true'] {
    border-color: var(--color-error-text);
  }

  .input:disabled {
    background: var(--color-sunken);
    cursor: not-allowed;
  }
</style>
