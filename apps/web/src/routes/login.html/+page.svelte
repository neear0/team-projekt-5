<!--
  Prihlásenie jedným spoločným heslom (apps/api: /api/login nastaví cookie ooko_session).
  Výstup buildu je login.html, na ktorý presmeruje middleware aj aplikácia.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { Button, Field, Loader, Logo, motion, PasswordInput, ThemeToggle } from '@ooko/ui';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Check from '@lucide/svelte/icons/check';
  import LockKeyhole from '@lucide/svelte/icons/lock-keyhole';

  const PROJECT_URL = 'https://neear0.github.io/team-projekt-5/';

  const CHECKS = [
    'Validácia HTML, CSS a JavaScriptu',
    'Prístupnosť a výkon cez axe-core a Lighthouse',
    'Posúdenie kritérií rubriky pomocou AI',
    'Odkaz na súbor a riadok pri každej výhrade',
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
  <svg class="backdrop-eye" viewBox="0 0 32 32" aria-hidden="true">
    <path
      d="M2 16C2 16 9 6 16 6C23 6 30 16 30 16C30 16 23 26 16 26C9 26 2 16 2 16Z"
      fill="none"
      stroke="currentColor"
      stroke-width="0.35"
      stroke-linejoin="round"
    />
    <circle class="backdrop-pupil" cx="16" cy="16" r="5" fill="currentColor" />
  </svg>

  <header class="top">
    <Logo />
    <ThemeToggle />
  </header>

  <main class="content">
    <section class="pitch" aria-labelledby="pitch-title">
      <h1 id="pitch-title">Kontrola webových projektov podľa rubriky</h1>
      <p class="lead">
        Vlož odkaz na GitHub repozitár, vyber zadanie a dostaneš hodnotenie s bodmi za každé
        kritérium.
      </p>
      <ul class="checks">
        {#each CHECKS as check (check)}
          <li><Check aria-hidden="true" />{check}</li>
        {/each}
      </ul>
    </section>

    <div class="card">
      {#if redirecting}
        <div class="done" in:fade={{ duration: motion(250), delay: motion(120) }}>
          <Loader size="lg" label="Prihlásené. Otváram aplikáciu…" />
        </div>
      {:else}
        <div class="card-body" class:shake out:fly={{ y: -8, duration: motion(160) }}>
        <div class="card-head">
          <span class="badge"><LockKeyhole aria-hidden="true" /></span>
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
            {#if !ready}
              Načítavam…
            {:else if submitting}
              <Loader size="sm" decorative />
              Overujem heslo…
            {:else}
              Prihlásiť sa
              <ArrowRight aria-hidden="true" />
            {/if}
          </Button>
        </form>

        <details class="help">
          <summary>Nemáš heslo?</summary>
          <p>
            Heslo je spoločné pre celý predmet alebo tím, účty sa nezakladajú. Požiadaj oň učiteľa
            alebo člena tímu, ktorý aplikáciu spravuje.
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
    background-color: light-dark(#eef1f8, #0b0e16);
    background-image:
      radial-gradient(
        55% 50% at 12% 18%,
        color-mix(in oklab, var(--color-primary) 26%, transparent),
        transparent 70%
      ),
      radial-gradient(
        45% 45% at 88% 82%,
        light-dark(rgb(96 165 250 / 0.3), rgb(37 72 200 / 0.35)),
        transparent 70%
      ),
      radial-gradient(40% 40% at 70% 20%, light-dark(#ffffff, transparent), transparent 70%);
  }

  /* Jemná mriežka ako milimetrový papier, smerom k okrajom sa stráca. */
  .scene::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background-image:
      linear-gradient(to right, light-dark(rgb(21 23 28 / 0.06), rgb(255 255 255 / 0.05)) 1px, transparent 1px),
      linear-gradient(to bottom, light-dark(rgb(21 23 28 / 0.06), rgb(255 255 255 / 0.05)) 1px, transparent 1px);
    background-size: 40px 40px;
    mask-image: radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 75%);
  }

  .backdrop-eye {
    position: absolute;
    z-index: -1;
    top: 50%;
    right: -6vw;
    width: min(70vw, 900px);
    transform: translateY(-50%);
    color: color-mix(in oklab, var(--color-primary) 22%, transparent);
    pointer-events: none;
  }

  .backdrop-pupil {
    transform-box: fill-box;
    transform-origin: center;
    animation: look 14s ease-in-out infinite;
  }

  @keyframes look {
    0%,
    100% {
      transform: translate(0, 0);
    }

    30% {
      transform: translate(-3px, -1px);
    }

    60% {
      transform: translate(2.5px, 1px);
    }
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

  .backdrop-eye {
    animation: appear 1200ms var(--ease-out) both;
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }

  @keyframes appear {
    from {
      opacity: 0;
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
    padding-inline: var(--space-6);
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-block: var(--space-6);
  }

  .content {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
    gap: var(--space-16);
    align-items: center;
    padding-block: var(--space-8);
  }

  .pitch {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    max-width: 32rem;
  }

  h1 {
    font-size: var(--text-2xl);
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
    gap: var(--space-3);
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

  /* Sklenená karta: priesvitná plocha s rozmazaným pozadím a svetlou hranou. */
  .card {
    padding: var(--space-8);
    border: 1px solid light-dark(rgb(255 255 255 / 0.75), rgb(255 255 255 / 0.1));
    border-radius: 16px;
    background: color-mix(in oklab, var(--color-surface) 68%, transparent);
    backdrop-filter: blur(24px) saturate(160%);
    -webkit-backdrop-filter: blur(24px) saturate(160%);
    box-shadow:
      inset 0 1px 0 light-dark(rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.08)),
      0 30px 80px -30px light-dark(rgb(30 50 120 / 0.35), rgb(0 0 0 / 0.7));
  }

  @supports not (backdrop-filter: blur(1px)) {
    .card {
      background: var(--color-surface);
    }
  }

  .card-head {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    margin-bottom: var(--space-8);
  }

  .badge {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    flex: none;
    border-radius: 12px;
    background: var(--color-primary);
    color: var(--color-primary-contrast);
    box-shadow: 0 8px 20px -8px var(--color-primary);
  }

  .badge :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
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
    gap: var(--space-6);
  }

  .help {
    margin-top: var(--space-6);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    font-size: var(--text-sm);
  }

  .help summary {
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

    .backdrop-eye {
      right: auto;
      left: 50%;
      width: 140vw;
      transform: translate(-50%, -50%);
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
