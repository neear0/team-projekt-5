<!--
  Prihlásenie jedným spoločným heslom (apps/api: /api/login nastaví cookie ooko_session).
  Výstup buildu je login.html, na ktorý presmeruje middleware aj aplikácia.
-->
<script lang="ts">
  import { Alert, Button, Field, Input, Logo } from '@ooko/ui';
  import Check from '@lucide/svelte/icons/check';

  let password = $state('');
  let submitting = $state(false);
  let error_message = $state<string | null>(null);

  const CHECKS = [
    'Validácia HTML, CSS a JavaScriptu',
    'Prístupnosť a výkon cez axe-core a Lighthouse',
    'Posúdenie kritérií rubriky pomocou AI',
    'Odkaz na súbor a riadok pri každej výhrade',
  ];

  /** Presmerovať iba v rámci tejto stránky, nie na cudziu adresu. */
  function target(): string {
    const next = new URL(
      new URLSearchParams(location.search).get('next') ?? '/',
      location.href,
    );
    return next.origin === location.origin ? next.pathname + next.search + next.hash : '/';
  }

  async function on_submit(event: SubmitEvent) {
    event.preventDefault();
    submitting = true;
    error_message = null;
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        location.replace(target());
        return;
      }
      const body = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      error_message = body?.error?.message ?? 'Prihlásenie zlyhalo.';
      password = '';
    } catch {
      error_message = 'Server neodpovedá. Skús to znova.';
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head>
  <title>Prihlásenie · OOKO</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="page">
  <aside class="intro">
    <Logo size="lg" />
    <div class="pitch">
      <h1>Kontrola webových projektov podľa rubriky</h1>
      <p class="lead">
        Vlož odkaz na GitHub repozitár, vyber zadanie a dostaneš hodnotenie s bodmi za každé
        kritérium.
      </p>
      <ul class="checks">
        {#each CHECKS as check (check)}
          <li><Check aria-hidden="true" />{check}</li>
        {/each}
      </ul>
    </div>
    <p class="meta">Tímový projekt č. 5</p>
  </aside>

  <main class="form-side">
    <div class="form-box">
      <span class="mobile-logo"><Logo /></span>
      <h2>Prihlásenie</h2>
      <p class="sub">Aplikácia je chránená spoločným heslom. Dostaneš ho od učiteľa alebo tímu.</p>

      <form onsubmit={on_submit}>
        <Field label="Heslo">
          {#snippet children(control)}
            <Input
              {...control}
              type="password"
              name="password"
              autocomplete="current-password"
              required
              autofocus
              bind:value={password}
            />
          {/snippet}
        </Field>

        {#if error_message}
          <Alert status="error">{error_message}</Alert>
        {/if}

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Prihlasujem…' : 'Prihlásiť sa'}
        </Button>
      </form>
    </div>
  </main>
</div>

<style>
  .page {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    min-height: 100dvh;
  }

  .intro {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-12);
    padding: var(--space-12) clamp(var(--space-6), 5vw, var(--space-16));
    background: var(--color-sunken);
    border-right: 1px solid var(--color-border);
  }

  .pitch {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    max-width: 30rem;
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
    padding: var(--space-6) 0 0;
    border-top: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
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
    color: var(--color-primary);
  }

  .meta {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .form-side {
    display: grid;
    place-items: center;
    padding: var(--space-12) var(--space-6);
  }

  .form-box {
    width: 100%;
    max-width: 22rem;
  }

  .mobile-logo {
    display: none;
  }

  h2 {
    font-size: var(--text-xl);
  }

  .sub {
    margin: var(--space-2) 0 var(--space-8);
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  @media (max-width: 860px) {
    .page {
      grid-template-columns: 1fr;
    }

    .intro {
      display: none;
    }

    .form-side {
      place-items: start center;
      padding-top: var(--space-16);
    }

    .mobile-logo {
      display: block;
      margin-bottom: var(--space-8);
    }
  }
</style>
