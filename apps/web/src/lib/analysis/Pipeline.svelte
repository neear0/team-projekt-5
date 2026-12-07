<!--
  Tri kroky analýzy ako časová os. Pred spustením vysvetľujú, čo sa bude diať,
  počas analýzy ukazujú priebeh a čas každého kroku.
-->
<script lang="ts">
  import type { Step } from '@ooko/client';
  import { Loader, StatusChip } from '@ooko/ui';
  import FileCode from '@lucide/svelte/icons/file-code';
  import MonitorSmartphone from '@lucide/svelte/icons/monitor-smartphone';
  import Sparkles from '@lucide/svelte/icons/sparkles';
  import { scale } from 'svelte/transition';
  import { motion } from '@ooko/ui';
  import { elapsed_seconds, STEPS, type Pipeline } from './pipeline.ts';

  let { pipeline }: { pipeline: Pipeline } = $props();

  const INFO: Record<Step, { title: string; text: string; icon: typeof FileCode }> = {
    static: {
      title: 'Statická analýza',
      text: 'Validácia HTML, CSS a JavaScriptu a pravidlá rubriky.',
      icon: FileCode,
    },
    runtime: {
      title: 'Prehliadač',
      text: 'Screenshoty, prístupnosť cez axe-core a Lighthouse.',
      icon: MonitorSmartphone,
    },
    ai: {
      title: 'AI hodnotenie',
      text: 'Posúdi kritériá, ktoré sa nedajú zmerať.',
      icon: Sparkles,
    },
  };

  /** Hodiny pre počítadlo bežiacich krokov, tikajú iba počas behu. */
  let now = $state(Date.now());
  const any_running = $derived(STEPS.some((step) => pipeline[step].status === 'running'));

  $effect(() => {
    if (!any_running) return;
    now = Date.now();
    const timer = setInterval(() => (now = Date.now()), 1000);
    return () => {
      clearInterval(timer);
    };
  });
</script>

<ol class="pipeline">
  {#each STEPS as step (step)}
    {@const info = INFO[step]}
    {@const progress = pipeline[step]}
    {@const seconds = elapsed_seconds(progress, now)}
    <li class={progress.status}>
      <span class="marker">
        {#if progress.status === 'running'}
          <Loader size="sm" decorative />
        {:else}
          <info.icon aria-hidden="true" />
        {/if}
      </span>
      <div class="body">
        <div class="head">
          <h3>{info.title}</h3>
          {#key progress.status}
            <span class="chip" in:scale={{ start: 0.85, duration: motion(220) }}>
              {#if progress.status === 'running'}
                <StatusChip status="info">prebieha · {seconds} s</StatusChip>
              {:else if progress.status === 'done'}
                <StatusChip status="success">hotové · {seconds} s</StatusChip>
              {:else if progress.status === 'error'}
                <StatusChip status="error">zlyhalo</StatusChip>
              {:else if progress.status === 'cancelled'}
                <StatusChip status="neutral">zrušené</StatusChip>
              {/if}
            </span>
          {/key}
        </div>
        <p>{info.text}</p>
      </div>
    </li>
  {/each}
</ol>

<style>
  .pipeline {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
  }

  li {
    position: relative;
    display: grid;
    grid-template-columns: 2.5rem minmax(0, 1fr);
    gap: var(--space-5);
    padding-bottom: var(--space-8);
  }

  li:last-child {
    padding-bottom: 0;
  }

  /* Spojnica medzi krokmi. */
  li:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 2.75rem;
    bottom: 0.25rem;
    left: calc(1.25rem - 1px);
    width: 2px;
    border-radius: 1px;
    background: var(--color-border);
    transition: background-color 400ms var(--ease-out);
  }

  li.done:not(:last-child)::after {
    background: var(--color-success-text);
  }

  .marker {
    display: grid;
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid var(--color-border);
    border-radius: 50%;
    background: var(--color-surface);
    color: var(--color-text-muted);
    transition:
      background-color 300ms var(--ease-out),
      border-color 300ms var(--ease-out),
      color 300ms var(--ease-out),
      box-shadow 300ms var(--ease-out);
  }

  .marker :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }

  .running .marker {
    border-color: var(--color-primary);
    color: var(--color-primary);
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-primary) 18%, transparent);
  }

  .done .marker {
    border-color: var(--color-success-text);
    background: var(--color-success-bg);
    color: var(--color-success-text);
  }

  .error .marker {
    border-color: var(--color-error-text);
    background: var(--color-error-bg);
    color: var(--color-error-text);
  }

  .body {
    padding-top: var(--space-2);
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
  }

  h3 {
    font-size: var(--text-base);
  }

  .chip {
    display: inline-flex;
  }

  p {
    margin: var(--space-1) 0 0;
    max-width: 38ch;
    line-height: var(--leading-relaxed);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }
</style>
