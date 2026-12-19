<script lang="ts">
  import { github_line_url } from '@ooko/client';
  import type { Finding } from '@ooko/contracts';
  import { StatusChip } from '@ooko/ui';

  let {
    findings,
    repo_url,
  }: {
    findings: Finding[];
    repo_url?: string | undefined;
  } = $props();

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
        <StatusChip status="error">{counts.error}× {severity_label.error}</StatusChip>
      {/if}
      {#if counts.warning > 0}
        <StatusChip status="warning">{counts.warning}× {severity_label.warning}</StatusChip>
      {/if}
      {#if counts.info > 0}
        <StatusChip status="info">{counts.info}× {severity_label.info}</StatusChip>
      {/if}
    </div>
  {/if}

  <ul class="findings">
    {#each findings as finding, i (i)}
      <li>
        <StatusChip status={finding.severity}>{severity_label[finding.severity]}</StatusChip>
        <div class="body">
          <p class="message">{finding.message}</p>
          {#if finding.file}
            {#if repo_url}
              <a
                class="location"
                href={github_line_url(repo_url, finding.file, finding.line)}
                target="_blank"
                rel="noreferrer"
              >
                {finding.file}{finding.line ? `:${finding.line}` : ''}
              </a>
            {:else}
              <span class="location">
                {finding.file}{finding.line ? `:${finding.line}` : ''}
              </span>
            {/if}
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

  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .message {
    margin: 0;
  }

  .location {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    overflow-wrap: anywhere;
  }

  .hint {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
