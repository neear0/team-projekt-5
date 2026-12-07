<!-- Ohraničená plocha s voliteľným nadpisom a akciami vpravo. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    as?: 'section' | 'article' | 'div';
    title?: string;
    heading_level?: 1 | 2 | 3;
    actions?: Snippet;
    children: Snippet;
  };

  let { as = 'section', title, heading_level = 2, actions, children }: Props = $props();
</script>

<svelte:element this={as} class="panel">
  {#if title || actions}
    <header>
      {#if title}
        <svelte:element this={`h${heading_level}`} class="title">{title}</svelte:element>
      {/if}
      {#if actions}
        <div class="actions">{@render actions()}</div>
      {/if}
    </header>
  {/if}
  {@render children()}
</svelte:element>

<style>
  .panel {
    padding: var(--space-6);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }

  .title {
    font-size: var(--text-lg);
  }

  .actions {
    display: flex;
    gap: var(--space-2);
  }

  @media (max-width: 600px) {
    .panel {
      padding: var(--space-4);
    }
  }
</style>
