<!--
  Hlásenie v toku stránky. error sa ohlási čítačke hneď (role="alert"), ostatné zdvorilo
  (role="status"). busy nahradí ikonu animovaným okom (Loader),
  napr. pri priebehu analýzy.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import CircleX from '@lucide/svelte/icons/circle-x';
  import Info from '@lucide/svelte/icons/info';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { fade, fly } from 'svelte/transition';
  import { motion } from '../motion.ts';
  import Loader from './Loader.svelte';

  type Props = {
    status?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    busy?: boolean;
    children: Snippet;
  };

  let { status = 'info', title, busy = false, children }: Props = $props();

  const ICONS = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleX } as const;
  const Icon = $derived(ICONS[status]);
</script>

<div
  class="alert {status}"
  role={status === 'error' ? 'alert' : 'status'}
  in:fly={{ y: -6, duration: motion(220) }}
  out:fade={{ duration: motion(120) }}
>
  {#if busy}<span class="busy-icon"><Loader size="sm" decorative /></span>{:else}<Icon aria-hidden="true" />{/if}
  <div class="body">
    {#if title}<p class="title">{title}</p>{/if}
    {@render children()}
  </div>
</div>

<style>
  .alert {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    padding: var(--space-3) var(--space-4);
    border: 1px solid;
    border-radius: var(--radius);
    font-size: var(--text-sm);
  }

  .alert > :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
    flex: none;
    margin-top: 0.05rem;
  }

  .busy-icon {
    display: flex;
    flex: none;
  }

  .body {
    min-width: 0;
    color: var(--color-text);
  }

  .body :global(p),
  .body :global(ul) {
    margin: 0;
  }

  .title {
    font-weight: var(--weight-semibold);
  }

  .info {
    background: var(--color-info-bg);
    border-color: var(--color-info-border);
    color: var(--color-info-text);
  }

  .success {
    background: var(--color-success-bg);
    border-color: var(--color-success-border);
    color: var(--color-success-text);
  }

  .warning {
    background: var(--color-warning-bg);
    border-color: var(--color-warning-border);
    color: var(--color-warning-text);
  }

  .error {
    background: var(--color-error-bg);
    border-color: var(--color-error-border);
    color: var(--color-error-text);
  }
</style>
