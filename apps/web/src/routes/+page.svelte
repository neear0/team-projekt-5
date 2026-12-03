<script lang="ts">
  import { onMount } from 'svelte';
  import { ApiError, create_client, type Analysis } from '@ooko/client';
  import type { AiConfig, Rubric, RubricIssue } from '@ooko/contracts';
  import { rubrics } from '$lib/rubrics.ts';
  import { to_rubric_options } from '$lib/rubric_options.ts';
  import { read_rubric_file } from '$lib/rubric_upload.ts';
  import ReportView from '$lib/report/ReportView.svelte';
  import AiSettings from '$lib/ai/AiSettings.svelte';

  const client = create_client();

  const STEP_LABELS = {
    static: 'Kontrolujem HTML, CSS a JS…',
    runtime: 'Otváram web v prehliadači (screenshoty, prístupnosť, Lighthouse)…',
    ai: 'AI hodnotí kritériá…',
  } as const;

  let repo_url = $state('');
  let custom_rubrics = $state<Rubric[]>([]);
  let rubric_key = $state(to_rubric_options(rubrics, 'built-in')[0]?.key ?? '');
  let upload_issues = $state<RubricIssue[] | null>(null);
  let running = $state(false);
  let analysis = $state<Analysis | null>(null);
  let error_message = $state<string | null>(null);
  let progress = $state<string | null>(null);
  /** Server má vlastný kľúč pre AI (GEMINI_API_KEY), inak sa hodnotí bez AI. */
  let server_ai = $state(false);

  let controller: AbortController | null = null;

  const rubric_options = $derived([
    ...to_rubric_options(rubrics, 'built-in'),
    ...to_rubric_options(custom_rubrics, 'custom'),
  ]);
  const selected_rubric = $derived(
    rubric_options.find((o) => o.key === rubric_key)?.rubric ?? null,
  );
  let ai_config = $state<AiConfig>({ provider: 'none' });

  /** Prihlásenie vypršalo: späť na prihlásenie a potom sem. */
  function go_to_login() {
    location.href = `/login.html?next=${encodeURIComponent(location.pathname)}`;
  }

  async function on_rubric_file(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const result = await read_rubric_file(file);
    input.value = '';

    if (!result.success) {
      upload_issues = result.issues;
      return;
    }
    upload_issues = null;
    custom_rubrics = [...custom_rubrics, result.rubric];
    rubric_key = `custom:${result.rubric.id}`;
  }

  onMount(() => {
    client
      .health()
      .then((health) => {
        server_ai = health.server_ai;
      })
      .catch(() => {
        server_ai = false;
      });
  });

  async function on_submit(event: SubmitEvent) {
    event.preventDefault();
    if (!selected_rubric || running) return;

    running = true;
    error_message = null;
    analysis = null;
    controller = new AbortController();

    try {
      analysis = await client.analyze(
        { repo_url, rubric: selected_rubric, ai: ai_config },
        {
          signal: controller.signal,
          on_progress: (step, state) => {
            if (state === 'running') progress = STEP_LABELS[step];
          },
        },
      );
    } catch (err) {
      if (err instanceof ApiError && err.code === 'unauthorized') {
        go_to_login();
        return;
      }
      error_message = err instanceof ApiError ? err.message : 'Neočakávaná chyba. Skús to znova.';
    } finally {
      running = false;
      progress = null;
      controller = null;
    }
  }

  function on_cancel() {
    controller?.abort();
  }
</script>

<svelte:head>
  <title>OOKO — Analýza repozitára</title>
</svelte:head>

<div class="intro">
  <section class="card">
    <h1>Analýza repozitára</h1>
    <form onsubmit={on_submit}>
      <label>
        Repozitár na GitHube
        <input
          type="url"
          bind:value={repo_url}
          placeholder="https://github.com/vlastnik/repo"
          required
          disabled={running}
        />
      </label>

      <label>
        Rubrika (zadanie)
        <select bind:value={rubric_key} disabled={running}>
          {#each rubric_options as option (option.key)}
            <option value={option.key}>
              {option.rubric.title}{option.source === 'custom' ? ' (vlastná)' : ''}
            </option>
          {/each}
        </select>
      </label>

      <label>
        Nahrať vlastnú rubriku (YAML)
        <input
          type="file"
          accept=".yaml,.yml,text/yaml"
          onchange={on_rubric_file}
          disabled={running}
        />
      </label>

      {#if upload_issues}
        <ul class="issues">
          {#each upload_issues as issue, i (i)}
            <li>
              {issue.path ? `${issue.path}: ` : ''}{issue.message}{issue.line
                ? ` (riadok ${issue.line})`
                : ''}
            </li>
          {/each}
        </ul>
      {/if}

      <AiSettings {server_ai} bind:value={ai_config} />

      <div class="actions">
        <button type="submit" disabled={running}>Analyzovať</button>
        {#if running}
          <button type="button" class="secondary" onclick={on_cancel}>Zrušiť</button>
        {/if}
      </div>
    </form>
  </section>

  {#if progress}
    <p class="banner info" aria-live="polite">{progress}</p>
  {/if}

  {#if error_message}
    <p class="banner error">{error_message}</p>
  {/if}
</div>

{#if analysis}
  <div class="report-wrap">
    <ReportView {analysis} />
  </div>
{/if}

<style>
  .intro {
    max-width: 640px;
    margin: 0 auto;
  }

  .report-wrap {
    margin-top: var(--space-8);
  }

  .card {
    background: var(--color-surface);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    padding: var(--space-4);
  }

  .card h1 {
    font-size: 1.25rem;
    margin-bottom: var(--space-4);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    font-size: 0.9rem;
  }

  input,
  select {
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    font-size: 1rem;
    background: var(--color-surface-solid);
    color: var(--color-text);
  }

  .issues {
    margin: 0;
    padding-left: var(--space-4);
    font-size: 0.85rem;
    color: var(--color-error-text);
  }

  .actions {
    display: flex;
    gap: var(--space-3);
  }

  button {
    padding: var(--space-2) var(--space-4);
    border: 1px solid var(--color-primary);
    border-radius: var(--radius);
    background: var(--color-primary);
    color: var(--color-primary-contrast);
    font-size: 1rem;
    cursor: pointer;
  }

  button.secondary {
    background: transparent;
    color: var(--color-primary);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .banner {
    margin-top: var(--space-4);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius);
    border: 1px solid;
  }

  .banner.error {
    background: var(--color-error-bg);
    border-color: var(--color-error-border);
    color: var(--color-error-text);
  }

  .banner.info {
    background: var(--color-info-bg);
    border-color: var(--color-info-border);
    color: var(--color-info-text);
  }
</style>
