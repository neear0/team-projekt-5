<!-- Výber z možností; <option> sa vkladajú ako obsah. Používaj vo vnútri Field. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLSelectAttributes } from 'svelte/elements';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';

  type Props = HTMLSelectAttributes & { children: Snippet };

  let { value = $bindable(), children, ...rest }: Props = $props();
</script>

<div class="select">
  <select class="ui-control" bind:value {...rest}>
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
    padding-right: var(--space-8);
    cursor: pointer;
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
