<script lang="ts">
  import type { CriterionResult } from '@ooko/contracts';
  import FindingList from './FindingList.svelte';

  let { criterion, repo_url }: { criterion: CriterionResult; repo_url: string } = $props();

  const score_class = $derived(
    criterion.points >= criterion.max_points ? 'full' : criterion.points <= 0 ? 'zero' : 'partial',
  );
  const score_icon = $derived(
    score_class === 'full' ? '✓' : score_class === 'zero' ? '✕' : '~',
  );
</script>

<article class="criterion">
  <header>
    <h3>{criterion.title}</h3>
    <span class="score score-{score_class}">
      <span class="score-icon" aria-hidden="true">{score_icon}</span>
      {criterion.points} / {criterion.max_points} b.
    </span>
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
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-3);
    margin-bottom: var(--space-2);
  }

  h3 {
    font-size: 1rem;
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
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .reasoning {
    margin: 0;
    color: var(--color-text-muted);
    font-size: 0.9rem;
  }

  .score {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: 0.85rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .score-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 50%;
    font-size: 0.7rem;
    border: 1px solid currentColor;
  }

  .score-full {
    color: var(--color-success-text);
  }

  .score-partial {
    color: var(--color-warning-text);
  }

  .score-zero {
    color: var(--color-error-text);
  }
</style>
