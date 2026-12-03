<script lang="ts">
  import { group_criteria, type Analysis } from '@ooko/client';
  import CriterionCard from './CriterionCard.svelte';
  import LighthouseScores from './LighthouseScores.svelte';
  import ScreenshotGallery from './ScreenshotGallery.svelte';

  let { analysis }: { analysis: Analysis } = $props();

  const report = $derived(analysis.report);
  const groups = $derived(group_criteria(report.criteria));

  const score_percent = $derived(
    report.max_points > 0 ? (report.points / report.max_points) * 100 : 0,
  );
  const score_class = $derived(
    score_percent >= 90 ? 'good' : score_percent >= 50 ? 'average' : 'poor',
  );

  function group_id(i: number): string {
    return `group-${i}`;
  }
</script>

<section class="report">
  <header>
    <div class="score-badge score-{score_class}">
      <span class="value">{report.points}</span>
      <span class="max">/ {report.max_points} b.</span>
    </div>
    <div class="heading">
      <h2>{report.rubric.title}</h2>
      {#if report.summary}
        <p class="summary">{report.summary}</p>
      {/if}
    </div>
  </header>

  <div class="layout">
    {#if groups.length > 1}
      <nav class="toc" aria-label="Kritériá">
        <ul>
          {#each groups as group, i (i)}
            <li>
              <a href="#{group_id(i)}">
                <span>{group.title ?? 'Kritériá'}</span>
                <span class="toc-score">{group.points}/{group.max_points}</span>
              </a>
            </li>
          {/each}
        </ul>
      </nav>
    {/if}

    <div class="main">
      {#if report.lighthouse}
        <LighthouseScores scores={report.lighthouse} />
      {/if}

      <ScreenshotGallery screenshots={analysis.runtime.screenshots} />

      {#each groups as group, i (i)}
        <div class="group" id={group_id(i)}>
          {#if group.title}
            <h3 class="group-title">
              {group.title}
              <span class="group-score">{group.points} / {group.max_points} b.</span>
            </h3>
          {/if}
          <div class="criteria">
            {#each group.criteria as criterion (criterion.id)}
              <CriterionCard {criterion} repo_url={report.repo_url} />
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .report {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  header {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  .score-badge {
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 4.5rem;
    height: 4.5rem;
    border-radius: 50%;
    border: 3px solid;
    background: var(--color-surface-solid);
  }

  .score-badge .value {
    font-size: 1.3rem;
    font-weight: 700;
    line-height: 1.1;
  }

  .score-badge .max {
    font-size: 0.65rem;
    color: var(--color-text-muted);
  }

  .score-good {
    border-color: var(--color-success-border);
    color: var(--color-success-text);
  }

  .score-average {
    border-color: var(--color-warning-border);
    color: var(--color-warning-text);
  }

  .score-poor {
    border-color: var(--color-error-border);
    color: var(--color-error-text);
  }

  .heading {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .summary {
    margin: 0;
    color: var(--color-text-muted);
  }

  .layout {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    gap: var(--space-6);
    align-items: start;
  }

  .toc {
    position: sticky;
    top: var(--space-4);
  }

  .toc ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .toc a {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius);
    border: 1px solid transparent;
    color: var(--color-text);
    text-decoration: none;
    font-size: 0.85rem;
  }

  .toc a:hover {
    background: var(--color-bg);
    border-color: var(--color-border);
  }

  .toc-score {
    flex: none;
    color: var(--color-text-muted);
  }

  .main {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    min-width: 0;
  }

  @media (max-width: 760px) {
    .layout {
      grid-template-columns: 1fr;
    }

    .toc {
      position: static;
    }

    .toc ul {
      flex-direction: row;
      overflow-x: auto;
      padding-bottom: var(--space-2);
    }

    .toc a {
      white-space: nowrap;
    }
  }

  .group {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .group-title {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-3);
    font-size: 1rem;
  }

  .group-score {
    font-size: 0.85rem;
    color: var(--color-text-muted);
  }

  .criteria {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
</style>
