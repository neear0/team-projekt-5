<!-- Malý štítok so stavom. Stav nesie ikona aj text, nie iba farba. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import Check from '@lucide/svelte/icons/check';
  import Info from '@lucide/svelte/icons/info';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import X from '@lucide/svelte/icons/x';
  import type { Status } from '../status.ts';

  let { status, children }: { status: Status; children: Snippet } = $props();

  const ICONS = { success: Check, warning: TriangleAlert, error: X, info: Info } as const;
  const Icon = $derived(status === 'neutral' ? null : ICONS[status]);
</script>

<span class="chip {status}">
  {#if Icon}<Icon aria-hidden="true" />{/if}
  {@render children()}
</span>

<style>
  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius);
    font-size: var(--text-xs);
    font-weight: var(--weight-medium);
    line-height: var(--leading-snug);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .chip :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
    flex: none;
  }

  .success {
    background: var(--color-success-bg);
    color: var(--color-success-text);
  }

  .warning {
    background: var(--color-warning-bg);
    color: var(--color-warning-text);
  }

  .error {
    background: var(--color-error-bg);
    color: var(--color-error-text);
  }

  .info {
    background: var(--color-info-bg);
    color: var(--color-info-text);
  }

  .neutral {
    background: var(--color-sunken);
    color: var(--color-text-muted);
  }
</style>
