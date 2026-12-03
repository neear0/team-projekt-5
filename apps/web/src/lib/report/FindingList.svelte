<script lang="ts">
  import { github_line_url } from '@ooko/client';
  import type { Finding } from '@ooko/contracts';

  let { findings, repo_url }: { findings: Finding[]; repo_url: string } = $props();

  const severity_label = { error: 'chyba', warning: 'upozornenie', info: 'info' } as const;

  const counts = $derived.by(() => {
    const result = { error: 0, warning: 0, info: 0 };
    for (const finding of findings) result[finding.severity]++;
    return result;
  });
</script>

{#if findings.length > 0}
  {#if findings.length > 1}
    <div class="summary">
      {#if counts.error > 0}
        <span class="badge severity-error">{counts.error}× {severity_label.error}</span>
      {/if}
      {#if counts.warning > 0}
        <span class="badge severity-warning">{counts.warning}× {severity_label.warning}</span>
      {/if}
      {#if counts.info > 0}
        <span class="badge severity-info">{counts.info}× {severity_label.info}</span>
      {/if}
    </div>
  {/if}

  <ul class="findings">
    {#each findings as finding, i (i)}
      <li>
        <span class="badge severity-{finding.severity}">{severity_label[finding.severity]}</span>
        <div class="body">
          <p class="message">{finding.message}</p>
          {#if finding.file}
            <a
              class="location"
              href={github_line_url(repo_url, finding.file, finding.line)}
              target="_blank"
              rel="noreferrer"
            >
              {finding.file}{finding.line ? `:${finding.line}` : ''}
            </a>
          {/if}
          {#if finding.hint}
            <p class="hint">{finding.hint}</p>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .summary {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
  }

  .findings {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  li {
    display: flex;
    gap: var(--space-3);
    align-items: baseline;
  }

  .badge {
    flex: none;
    padding: 0.1rem var(--space-2);
    border-radius: var(--radius);
    font-size: 0.75rem;
    border: 1px solid;
  }

  .severity-error {
    background: var(--color-error-bg);
    border-color: var(--color-error-border);
    color: var(--color-error-text);
  }

  .severity-warning {
    background: var(--color-warning-bg);
    border-color: var(--color-warning-border);
    color: var(--color-warning-text);
  }

  .severity-info {
    background: var(--color-info-bg);
    border-color: var(--color-info-border);
    color: var(--color-info-text);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .message {
    margin: 0;
  }

  .location {
    font-size: 0.85rem;
    color: var(--color-primary);
  }

  .hint {
    margin: 0;
    font-size: 0.85rem;
    color: var(--color-text-muted);
  }
</style>
