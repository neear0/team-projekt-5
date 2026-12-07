<!--
  Prihlásenie jedným spoločným heslom (apps/api: /api/login nastaví cookie ooko_session).
  Výstup buildu je login.html, na ktorý presmeruje middleware aj aplikácia.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import {
    Backdrop,
    Button,
    Field,
    Loader,
    Logo,
    motion,
    PasswordInput,
    ThemeToggle,
  } from '@ooko/ui';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Check from '@lucide/svelte/icons/check';
  import LockKeyhole from '@lucide/svelte/icons/lock-keyhole';

  const PROJECT_URL = 'https://neear0.github.io/team-projekt-5/';

  const CHECKS = [
    'Validácia HTML, CSS a JavaScriptu',
    'Prístupnosť a výkon (axe-core, Lighthouse)',
    'Hodnotenie kritérií pomocou AI',
    'Odkaz na súbor a riadok pri výhradách',
  ];

  let password = $state('');
  let caps_lock = $state(false);
  /** Kým sa nenačíta JavaScript, formulár sa nesmie odoslať (prehliadač by heslo dal do URL). */
  let ready = $state(false);
  let submitting = $state(false);
  let redirecting = $state(false);
  let error_message = $state<string | null>(null);
  /** Krátke zatrasenie karty pri zlom hesle. */
  let shake = $state(false);

  onMount(() => {
    ready = true;
  });

  /** Presmerovať iba v rámci tejto stránky, nie na cudziu adresu. */
  function target(): string {
    const next = new URL(new URLSearchParams(location.search).get('next') ?? '/', location.href);
    return next.origin === location.origin ? next.pathname + next.search + next.hash : '/';
  }

  async function on_submit(event: SubmitEvent) {
    event.preventDefault();
    if (!ready || submitting) return;
    submitting = true;
    error_message = null;
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        redirecting = true;
        location.replace(target());
        return;
      }
      const body = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      error_message = body?.error?.message ?? 'Prihlásenie zlyhalo.';
      shake = false;
      requestAnimationFrame(() => (shake = true));
    } catch {
      error_message = 'Server neodpovedá. Skontroluj pripojenie a skús to znova.';
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head>
  <title>Prihlásenie · OOKO</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="scene">
  <Backdrop />

  <header class="top">
    <Logo />
    <ThemeToggle />
  </header>

  <main class="content">
    <section class="pitch" aria-labelledby="pitch-title">
      <h1 id="pitch-title">Kontrola webových projektov podľa rubriky</h1>
      <p class="lead">
        Vlož repozitár, vyber zadanie a dostaneš body za každé kritérium.
      </p>
      <ul class="checks">
        {#each CHECKS as check (check)}
          <li><Check aria-hidden="true" />{check}</li>
        {/each}
      </ul>
    </section>

    <div class="card ui-glass">
      {#if redirecting}
        <div class="done" in:fade={{ duration: motion(250), delay: motion(120) }}>
          <Loader size="lg" label="Prihlásené. Otváram aplikáciu…" />
        </div>
      {:else}
        <div class="card-body" class:shake out:fly={{ y: -8, duration: motion(160) }}>
        <div class="card-head">
          <span class="ui-badge"><LockKeyhole aria-hidden="true" /></span>
          <div>
            <h2>Prihlásenie</h2>
            <p class="sub">Zadaj spoločné heslo k aplikácii.</p>
          </div>
        </div>

        <form onsubmit={on_submit} novalidate>
          <Field
            label="Heslo"
            hint={caps_lock ? 'Pozor, máš zapnutý Caps Lock.' : undefined}
            error={error_message}
          >
            {#snippet children(control)}
              <PasswordInput
                {...control}
                name="password"
                autocomplete="current-password"
                required
                autofocus
                bind:value={password}
                bind:caps_lock
                oninput={() => (error_message = null)}
              />
            {/snippet}
          </Field>

          <Button type="submit" disabled={!ready || submitting || password === ''}>
            {#key !ready ? 'loading' : submitting ? 'submitting' : 'idle'}
              <span class="button-label" in:fade={{ duration: motion(200) }}>
                {#if !ready}
                  Načítavam…
                {:else if submitting}
                  <Loader size="sm" decorative />
                  Overujem heslo…
                {:else}
                  Prihlásiť sa
                  <ArrowRight aria-hidden="true" />
                {/if}
              </span>
            {/key}
          </Button>
        </form>

        <details class="help">
          <summary class="ui-summary">Nemáš heslo?</summary>
          <p>
            Heslo je spoločné pre predmet alebo tím. Požiadaj oň učiteľa alebo správcu aplikácie.
          </p>
        </details>
        </div>
      {/if}
    </div>
  </main>

  <footer class="foot">
    <span>Tímový projekt č. 5</span>
    <a href={PROJECT_URL} target="_blank" rel="noreferrer">Web projektu</a>
  </footer>
</div>

{#if error_message}
  <div class="sr" role="alert">{error_message}</div>
{/if}

<style>
  .scene {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-rows: auto 1fr auto;
    min-height: 100dvh;
    overflow: hidden;
  }

  /* Vstup: obsah sa postupne vynorí zdola. */
  .top,
  .pitch > :global(*),
  .card,
  .foot {
    animation: rise 600ms var(--ease-out) both;
  }

  .pitch > :global(:nth-child(1)) {
    animation-delay: 80ms;
  }

  .pitch > :global(:nth-child(2)) {
    animation-delay: 140ms;
  }

  .pitch > :global(:nth-child(3)) {
    animation-delay: 200ms;
  }

  .card {
    animation-delay: 120ms;
  }

  .foot {
    animation-delay: 260ms;
  }


  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }


  .shake {
    animation: shake 380ms var(--ease-out);
  }

  @keyframes shake {
    20%,
    60% {
      transform: translateX(-6px);
    }

    40%,
    80% {
      transform: translateX(6px);
    }
  }

  .top,
  .foot,
  .content {
    width: 100%;
    max-width: 72rem;
    margin: 0 auto;
    padding-inline: clamp(var(--space-4), 4vw, var(--space-12));
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-block: var(--space-8);
  }

  .content {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 27rem);
    gap: clamp(var(--space-12), 8vw, var(--space-24));
    align-items: center;
    padding-block: var(--space-8);
  }

  .pitch {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
    max-width: 30rem;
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

  .checks {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--space-4);
    font-size: var(--text-sm);
  }

  .checks li {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
  }

  .checks :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
    flex: none;
    margin-top: 0.1rem;
    padding: 2px;
    border-radius: 50%;
    background: color-mix(in oklab, var(--color-primary) 14%, transparent);
    color: var(--color-primary);
    box-sizing: content-box;
  }

  .card {
    padding: clamp(var(--space-8), 4vw, var(--space-12));
  }

  .card-head {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    margin-bottom: var(--space-10);
  }

  h2 {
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

  .help {
    margin-top: var(--space-8);
    padding-top: var(--space-6);
    border-top: 1px solid var(--color-border);
    font-size: var(--text-sm);
  }

  .button-label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }

  .help summary {
    justify-content: flex-start;
    width: fit-content;
    color: var(--color-primary);
    font-weight: var(--weight-medium);
    cursor: pointer;
  }

  .help p {
    margin: var(--space-2) 0 0;
    color: var(--color-text-muted);
  }

  .card {
    display: grid;
  }

  /* Formulár a stav po prihlásení sa prelínajú na tom istom mieste. */
  .card > * {
    grid-area: 1 / 1;
  }

  .done {
    display: grid;
    place-items: center;
    min-height: 16rem;
    text-align: center;
  }

  .foot {
    display: flex;
    gap: var(--space-4);
    justify-content: space-between;
    padding-block: var(--space-6);
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  .foot a {
    color: inherit;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (max-width: 900px) {
    .content {
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: var(--space-8);
      align-items: start;
    }

    .pitch {
      display: none;
    }

    .card {
      width: 100%;
      max-width: 26rem;
    }

  }

  @media (max-width: 600px) {
    .top,
    .foot,
    .content {
      padding-inline: var(--space-4);
    }

    .card {
      padding: var(--space-6);
    }
  }
</style>
