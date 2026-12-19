<script lang="ts">
  import type { CriterionResult } from '@ooko/contracts';
  import FindingList from './FindingList.svelte';
  import { criterion_status, StatusChip } from '@ooko/ui';

  let {
    criterion,
    repo_url,
  }: {
    criterion: CriterionResult;
    repo_url?: string | undefined;
  } = $props();

  const status = $derived(criterion_status(criterion.points, criterion.max_points));
</script>

<article class="criterion">
  <header>
    <h3>{criterion.title}</h3>
    <StatusChip {status}>{criterion.points} / {criterion.max_points} b.</StatusChip>
  </header>

  <div class="block">
    <span class="eyebrow">Dôvodenie AI</span>
    <p class="reasoning">{criterion.reasoning}</p>
  </div>

  {#if criterion.findings.length > 0}
    <div class="block">
      <span class="eyebrow">Nálezy nástrojov</span>
      <FindingList findings={criterion.findings} {repo_url} />
    </div>
  {/if}
</article>

<style>
  .criterion {
    padding: var(--space-6);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-3);
    margin-bottom: var(--space-2);
  }

  h3 {
    font-size: var(--text-lg);
  }

  .block {
    margin-bottom: var(--space-3);
  }

  .block:last-child {
    margin-bottom: 0;
  }

  .eyebrow {
    display: block;
    margin-bottom: var(--space-2);
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    font-weight: var(--weight-medium);
  }

  .reasoning {
    margin: 0;
    max-width: var(--width-prose);
    font-size: var(--text-md);
    line-height: var(--leading-relaxed);
  }
</style>
