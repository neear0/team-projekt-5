<!-- Body s maximom, pruh a percento so slovným stavom. Pruh je len doplnok k textu. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { motion } from '../motion.ts';
  import {
    SCORE_STATUS_LABELS,
    score_percent,
    score_status,
    type ScoreStatus,
  } from '../status.ts';

  type Props = {
    points: number;
    max_points: number;
    status?: ScoreStatus;
    size?: 'lg' | 'sm';
  };

  let { points, max_points, status, size = 'lg' }: Props = $props();

  const percent = $derived(score_percent(points, max_points));
  const resolved_status = $derived(status ?? score_status(points, max_points));

  /** Pruh sa po zobrazení naplní od nuly (CSS transition na šírke). */
  let shown = $state(false);
  /** Body sa po zobrazení napočítajú od nuly spolu s pruhom. */
  const counter = new Tween(0, { duration: motion(700), easing: cubicOut });
  onMount(() => {
    requestAnimationFrame(() => (shown = true));
  });
  $effect(() => {
    void counter.set(points);
  });
</script>

<div class="meter {size} {resolved_status}">
  <p class="value">
    <span class="points">{Number.isInteger(points) ? Math.round(counter.current) : counter.current.toFixed(1)}</span>
    <span class="max">/ {max_points} b.</span>
  </p>
  <div class="track" aria-hidden="true">
    <div class="fill" style:width="{shown ? Math.min(Math.max(percent, 0), 100) : 0}%"></div>
  </div>
  <p class="caption">{percent} % · {SCORE_STATUS_LABELS[resolved_status]}</p>
</div>

<style>
  .meter {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 10rem;
  }

  p {
    margin: 0;
  }

  .value {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
    font-variant-numeric: tabular-nums;
  }

  .points {
    font-family: var(--font-display);
    font-weight: var(--weight-semibold);
    letter-spacing: var(--tracking-tight);
    line-height: 1;
  }

  .lg .points {
    font-size: var(--text-2xl);
  }

  .sm .points {
    font-size: var(--text-lg);
  }

  .max {
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  .track {
    height: 6px;
    border-radius: 3px;
    background: var(--color-sunken);
    overflow: hidden;
  }

  .sm .track {
    height: 4px;
  }

  .fill {
    height: 100%;
    background: currentColor;
    transition: width 700ms var(--ease-out);
  }

  .success .track {
    color: var(--color-success-text);
  }

  .warning .track {
    color: var(--color-warning-text);
  }

  .error .track {
    color: var(--color-error-text);
  }

  .caption {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }
</style>
