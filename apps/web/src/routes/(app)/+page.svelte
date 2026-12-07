<script lang="ts">
  import { onMount } from 'svelte';
  import { ApiError, create_client, type Analysis } from '@ooko/client';
  import type { AiConfig, Rubric, RubricIssue } from '@ooko/contracts';
  import { rubrics } from '$lib/rubrics.ts';
  import { to_rubric_options } from '$lib/rubric_options.ts';
  import { read_rubric_file } from '$lib/rubric_upload.ts';
  import ReportView from '$lib/report/ReportView.svelte';
  import AiSettings from '$lib/ai/AiSettings.svelte';
  import { Alert, Button, Field, FileInput, Input, motion, Panel, Select } from '@ooko/ui';
  import { fly } from 'svelte/transition';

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

  async function on_rubric_file(file: File) {
    const result = await read_rubric_file(file);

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
  <Panel title="Analýza repozitára" heading_level={1}>
    <form onsubmit={on_submit}>
      <Field label="Repozitár na GitHube">
        {#snippet children(control)}
          <Input
            {...control}
            type="url"
            bind:value={repo_url}
            placeholder="https://github.com/vlastnik/repo"
            required
            disabled={running}
          />
        {/snippet}
      </Field>

      <Field label="Rubrika (zadanie)">
        {#snippet children(control)}
          <Select {...control} bind:value={rubric_key} disabled={running}>
            {#each rubric_options as option (option.key)}
              <option value={option.key}>
                {option.rubric.title}{option.source === 'custom' ? ' (vlastná)' : ''}
              </option>
            {/each}
          </Select>
        {/snippet}
      </Field>

      <Field label="Vlastná rubrika (YAML)" optional>
        {#snippet children(control)}
          <FileInput
            {...control}
            accept=".yaml,.yml,text/yaml"
            onfile={on_rubric_file}
            disabled={running}
          />
        {/snippet}
      </Field>

      {#if upload_issues}
        <Alert status="error" title="Rubriku sa nepodarilo načítať">
          <ul class="issues">
            {#each upload_issues as issue, i (i)}
              <li>
                {issue.path ? `${issue.path}: ` : ''}{issue.message}{issue.line
                  ? ` (riadok ${issue.line})`
                  : ''}
              </li>
            {/each}
          </ul>
        </Alert>
      {/if}

      <AiSettings {server_ai} bind:value={ai_config} />

      <div class="actions">
        <Button type="submit" disabled={running}>Analyzovať</Button>
        {#if running}
          <Button variant="secondary" onclick={on_cancel}>Zrušiť</Button>
        {/if}
      </div>
    </form>
  </Panel>

  {#if progress}
    <Alert busy>{progress}</Alert>
  {/if}

  {#if error_message}
    <Alert status="error">{error_message}</Alert>
  {/if}
</div>

{#if analysis}
  <div class="report-wrap" in:fly={{ y: 16, duration: motion(400) }}>
    <ReportView {analysis} />
  </div>
{/if}

<style>
  .intro {
    max-width: 640px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .report-wrap {
    margin-top: var(--space-12);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .issues {
    padding-left: var(--space-4);
  }

  .actions {
    display: flex;
    gap: var(--space-3);
  }
</style>
