<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { fade, fly, slide } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import { ApiError, create_client, type Analysis } from '@ooko/client';
  import {
    max_points,
    RepoUrl,
    type AiConfig,
    type Rubric,
    type RubricIssue,
  } from '@ooko/contracts';
  import {
    Alert,
    Backdrop,
    Button,
    Field,
    FileInput,
    Input,
    Loader,
    motion,
    Select,
  } from '@ooko/ui';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import FileUp from '@lucide/svelte/icons/file-up';
  import ScanSearch from '@lucide/svelte/icons/scan-search';
  import { rubrics } from '$lib/rubrics.ts';
  import { to_rubric_options } from '$lib/rubric_options.ts';
  import { read_rubric_file } from '$lib/rubric_upload.ts';
  import ReportView from '$lib/report/ReportView.svelte';
  import AiSettings from '$lib/ai/AiSettings.svelte';
  import Pipeline from '$lib/analysis/Pipeline.svelte';
  import {
    criteria_count,
    idle_pipeline,
    mark_step,
    stop_running,
    STEPS,
  } from '$lib/analysis/pipeline.ts';

  const client = create_client();

  const RUNNING_LABELS = {
    static: 'Kontrolujem kód…',
    runtime: 'Otváram web v prehliadači…',
    ai: 'AI hodnotí kritériá…',
  } as const;

  let repo_url = $state('');
  let repo_touched = $state(false);
  let custom_rubrics = $state<Rubric[]>([]);
  let rubric_key = $state(to_rubric_options(rubrics, 'built-in')[0]?.key ?? '');
  let show_upload = $state(false);
  let upload_issues = $state<RubricIssue[] | null>(null);
  let running = $state(false);
  let analysis = $state<Analysis | null>(null);
  let error_message = $state<string | null>(null);
  let pipeline = $state(idle_pipeline());
  /** Kým sa nenačíta JavaScript, formulár sa neodošle (bez neho by len obnovil stránku). */
  let ready = $state(false);
  /** Server má vlastný kľúč pre AI (GEMINI_API_KEY), inak sa hodnotí bez AI. */
  let server_ai = $state(false);
  let ai_config = $state<AiConfig>({ provider: 'none' });
  let report_el = $state<HTMLElement | null>(null);
  let zip_file = $state<File | null>(null);
  let project_source = $state<'github' | 'zip'>('github');
  let zip_error = $state<string | null>(null);

  let controller: AbortController | null = null;

  const rubric_options = $derived([
    ...to_rubric_options(rubrics, 'built-in'),
    ...to_rubric_options(custom_rubrics, 'custom'),
  ]);
  const selected_rubric = $derived(
    rubric_options.find((o) => o.key === rubric_key)?.rubric ?? null,
  );

  const repo_error = $derived(
    repo_touched && repo_url.trim() !== '' && !RepoUrl.safeParse(repo_url.trim()).success
      ? 'Zadaj odkaz na verejný repozitár na github.com, napr. https://github.com/vlastnik/repo.'
      : null,
  );

  /** Text tlačidla počas behu podľa kroku, ktorý práve beží (AI má prednosť, beží posledná). */
  const running_label = $derived.by(() => {
    const active = [...STEPS].reverse().find((step) => pipeline[step].status === 'running');
    return active ? RUNNING_LABELS[active] : 'Spúšťam…';
  });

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
    show_upload = false;
  }

  onMount(() => {
    ready = true;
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

    if (!ready || !selected_rubric || running) return;

    const url = repo_url.trim();

    if (project_source === 'github') {
      repo_touched = true;

      if (!RepoUrl.safeParse(url).success) return;
    } else {
      if (!zip_file) {
        zip_error = 'Vyber ZIP archív projektu.';
        return;
      }
    }

    const source = project_source === 'zip' && zip_file ? { archive: zip_file } : { repo_url: url };

    running = true;
    error_message = null;
    analysis = null;
    pipeline = idle_pipeline();
    controller = new AbortController();

    try {
      analysis = await client.analyze(
        {
          ...source,
          rubric: selected_rubric,
          ai: ai_config,
        },
        {
          signal: controller.signal,
          on_progress: (step, state) => {
            pipeline = mark_step(pipeline, step, state, Date.now());
          },
        },
      );
      await tick();
      report_el?.scrollIntoView({
        behavior: prefersReducedMotion.current ? 'auto' : 'smooth',
        block: 'start',
      });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'unauthorized') {
        go_to_login();
        return;
      }
      if (err instanceof ApiError && err.code === 'aborted') {
        pipeline = stop_running(pipeline, 'cancelled', Date.now());
        return;
      }
      pipeline = stop_running(pipeline, 'error', Date.now());
      error_message = err instanceof ApiError ? err.message : 'Neočakávaná chyba. Skús to znova.';
    } finally {
      running = false;
      controller = null;
    }
  }

  function on_cancel() {
    controller?.abort();
  }

  function on_zip_file(file: File) {
    zip_error = null;
    zip_file = null;

    if (!file.name.toLowerCase().endsWith('.zip')) {
      zip_error = 'Vyber súbor vo formáte ZIP.';
      return;
    }

    if (file.size === 0) {
      zip_error = 'ZIP súbor je prázdny.';
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      zip_error = 'ZIP archív môže mať maximálne 4 MB.';
      return;
    }

    zip_file = file;
  }
</script>

<svelte:head>
  <title>OOKO — Analýza repozitára</title>
</svelte:head>

<section class="hero">
  <Backdrop />
  <div class="hero-grid">
    <div class="intro">
      <h1>Ohodnoť webový projekt podľa rubriky</h1>
      <p class="lead">
        Vlož odkaz na GitHub repozitár a vyber zadanie. OOKO skontroluje kód, otvorí web a pridelí
        body za každé kritérium.
      </p>
    </div>

    <div class="steps">
      <h2 class="steps-title">
        {#key running}
          <span in:fade={{ duration: motion(250) }}>
            {running ? 'Priebeh analýzy' : 'Čo sa bude diať'}
          </span>
        {/key}
      </h2>
      <Pipeline {pipeline} />
    </div>

    <div class="card ui-glass">
      <div class="card-head">
        <span class="ui-badge"><ScanSearch aria-hidden="true" /></span>
        <div>
          <h2>Nová analýza</h2>
          <p class="sub">Repozitár, zadanie a voliteľne AI.</p>
        </div>
      </div>

      <form onsubmit={on_submit} novalidate>
        <Field label="Zdroj projektu">
          {#snippet children(control)}
            <Select {...control} bind:value={project_source} disabled={running}>
              <option value="github">GitHub repozitár</option>
              <option value="zip">ZIP archív</option>
            </Select>
          {/snippet}
        </Field>
        {#if project_source === 'github'}
          <Field
            label="Repozitár na GitHube"
            hint="Aj priečinok: …/tree/vetva/priecinok"
            error={repo_error}
          >
            {#snippet children(control)}
              <Input
                {...control}
                type="url"
                inputmode="url"
                autocomplete="url"
                spellcheck="false"
                bind:value={repo_url}
                onblur={() => (repo_touched = true)}
                placeholder="https://github.com/vlastnik/repo"
                required
                disabled={running}
              />
            {/snippet}
          </Field>
        {:else}
          <Field label="Projektový ZIP" error={zip_error}>
            {#snippet children(control)}
              <FileInput
                {...control}
                accept=".zip,application/zip,application/x-zip-compressed"
                prompt="Vyber ZIP súbor alebo ho sem pretiahni"
                onfile={on_zip_file}
                disabled={running}
              />
            {/snippet}
          </Field>
        {/if}

        <div class="rubric">
          <Field label="Zadanie (rubrika)">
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

          {#key rubric_key}
            {#if selected_rubric}
              <p class="rubric-meta" in:fade={{ duration: motion(250) }}>
                <span class="figure">
                  {criteria_count(selected_rubric.criteria.length)} · {max_points(selected_rubric)} b.
                </span>
                {#if selected_rubric.description}
                  <span class="rubric-desc">{selected_rubric.description}</span>
                {/if}
              </p>
            {/if}
          {/key}

          {#if show_upload}
            <div class="upload" transition:slide={{ duration: motion(220) }}>
              <Field label="Vlastná rubrika (YAML)">
                {#snippet children(control)}
                  <FileInput
                    {...control}
                    accept=".yaml,.yml,text/yaml"
                    onfile={on_rubric_file}
                    disabled={running}
                  />
                {/snippet}
              </Field>
            </div>
          {:else}
            <button
              in:fade={{ duration: motion(200), delay: motion(120) }}
              type="button"
              class="link"
              onclick={() => (show_upload = true)}
              disabled={running}
            >
              <FileUp aria-hidden="true" />
              Nahrať vlastnú rubriku (YAML)
            </button>
          {/if}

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
        </div>

        <AiSettings {server_ai} bind:value={ai_config} />

        {#if error_message}
          <Alert status="error" title="Analýza sa nepodarila">{error_message}</Alert>
        {/if}

        <div class="actions">
          <Button
            type="submit"
            disabled={!ready || running || (project_source === 'zip' && !zip_file)}
          >
            {#key !ready ? 'loading' : running ? running_label : 'idle'}
              <span class="button-label" in:fade={{ duration: motion(200) }}>
                {#if !ready}
                  Načítavam…
                {:else if running}
                  <Loader size="sm" decorative />
                  {running_label}
                {:else}
                  Spustiť analýzu
                  <ArrowRight aria-hidden="true" />
                {/if}
              </span>
            {/key}
          </Button>
          {#if running}
            <span transition:slide={{ axis: 'x', duration: motion(180) }}>
              <Button variant="secondary" onclick={on_cancel}>Zrušiť</Button>
            </span>
          {/if}
        </div>
      </form>
    </div>
  </div>
</section>

{#if analysis}
  <section
    class="report"
    bind:this={report_el}
    aria-label="Výsledok analýzy"
    in:fly={{ y: 16, duration: motion(400) }}
  >
    <ReportView {analysis} />
  </section>
{/if}

<style>
  .hero {
    position: relative;
    isolation: isolate;
    border-bottom: 1px solid var(--color-border);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 30rem);
    grid-template-areas:
      'intro card'
      'steps card';
    grid-template-rows: auto 1fr;
    gap: var(--space-12) clamp(var(--space-12), 8vw, var(--space-24));
    max-width: var(--width-page);
    margin: 0 auto;
    padding: clamp(var(--space-16), 10vw, var(--space-24))
      clamp(var(--space-4), 4vw, var(--space-12));
  }

  .intro {
    grid-area: intro;
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    max-width: 32rem;
  }

  .steps {
    grid-area: steps;
    align-self: start;
    max-width: 34rem;
  }

  .card {
    grid-area: card;
    align-self: start;
    padding: clamp(var(--space-8), 4vw, var(--space-12));
  }

  /* Vstup: obsah sa postupne vynorí zdola, rovnako ako na prihlásení. */
  .intro,
  .steps,
  .card {
    animation: rise 600ms var(--ease-out) both;
  }

  .card {
    animation-delay: 80ms;
  }

  .steps {
    animation-delay: 160ms;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }

  h1 {
    font-size: var(--text-2xl);
    font-weight: var(--weight-medium);
  }

  .lead {
    margin: 0;
    font-size: var(--text-md);
    line-height: var(--leading-relaxed);
    color: var(--color-text-muted);
  }

  .steps-title {
    margin-bottom: var(--space-8);
    color: var(--color-text-muted);
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    letter-spacing: 0;
  }

  .card-head {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    margin-bottom: var(--space-10);
  }

  .card-head h2 {
    font-size: var(--text-xl);
  }

  .sub {
    margin: var(--space-1) 0 0;
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
  }

  .rubric {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .rubric-meta {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .figure {
    color: var(--color-text);
    font-weight: var(--weight-medium);
    font-variant-numeric: tabular-nums;
  }

  .rubric-desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .link {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    width: fit-content;
    min-height: 2rem;
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-primary);
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    cursor: pointer;
  }

  .link:hover:not(:disabled) {
    color: var(--color-primary-hover);
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }

  .link:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .link :global(svg) {
    width: 1rem;
    height: 1rem;
  }

  .button-label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }

  .issues {
    padding-left: var(--space-4);
  }

  .actions {
    display: flex;
    gap: var(--space-3);
  }

  .actions > :global(.button) {
    flex: 1;
  }

  .report {
    max-width: var(--width-page);
    margin: 0 auto;
    padding: var(--space-16) clamp(var(--space-4), 4vw, var(--space-12)) var(--space-24);
    scroll-margin-top: 4rem;
  }

  @media (max-width: 960px) {
    .hero-grid {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas:
        'intro'
        'card'
        'steps';
      grid-template-rows: auto;
      gap: var(--space-12);
      padding-block: var(--space-16);
    }

    .intro,
    .steps {
      max-width: none;
    }
  }

  @media (max-width: 600px) {
    .hero-grid,
    .report {
      padding-inline: var(--space-4);
    }

    .card {
      padding: var(--space-6);
    }
  }
</style>
