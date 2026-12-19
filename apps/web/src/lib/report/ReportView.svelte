<script lang="ts">
  import { group_criteria, type Analysis } from '@ooko/client';
  import CriterionCard from './CriterionCard.svelte';
  import LighthouseScores from './LighthouseScores.svelte';
  import ScreenshotGallery from './ScreenshotGallery.svelte';
  import { motion, ScoreMeter } from '@ooko/ui';
  import { fly } from 'svelte/transition';

  let { analysis }: { analysis: Analysis } = $props();

  const report = $derived(analysis.report);
  const groups = $derived(group_criteria(report.criteria));

  function group_id(i: number): string {
    return `group-${i}`;
  }
</script>

<section class="report">
  <header>
    <ScoreMeter points={report.points} max_points={report.max_points} />
    <div class="heading">
      <h2>{report.rubric.title}</h2>

      {#if report.archive_name}
        <p class="source">ZIP archív: {report.archive_name}</p>
      {/if}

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
        <div
          class="group"
          id={group_id(i)}
          in:fly={{ y: 12, duration: motion(350), delay: motion(150 + i * 70) }}
        >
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
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--space-4) var(--space-8);
    padding-bottom: var(--space-6);
    border-bottom: 1px solid var(--color-border);
  }

  .source {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    overflow-wrap: anywhere;
  }

  h2 {
    font-size: var(--text-xl);
  }

  .heading {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .summary {
    margin: 0;
    max-width: var(--width-prose);
    font-size: var(--text-md);
    line-height: var(--leading-relaxed);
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
