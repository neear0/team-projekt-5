<!-- Rám aplikácie pre prihlásených: hlavička, obsah a pätička. Prihlásenie má vlastný vzhľad. -->
<script lang="ts">
  import { Button, Logo, ThemeToggle } from '@ooko/ui';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import CodeXml from '@lucide/svelte/icons/code-xml';
  import LogOut from '@lucide/svelte/icons/log-out';

  let { children } = $props();

  const PROJECT_URL = 'https://neear0.github.io/team-projekt-5/';
  const REPO_URL = 'https://github.com/neear0/team-projekt-5';

  async function logout() {
    await fetch('/api/logout', { method: 'POST' }).catch(() => undefined);
    location.href = '/login.html';
  }
</script>

<div class="frame">
  <header class="header">
    <div class="inner">
      <a class="brand" href="/" aria-label="OOKO, nová analýza">
        <Logo />
      </a>
      <span class="tagline">Kontrola webových projektov podľa rubriky</span>
      <nav class="nav" aria-label="Odkazy">
        <a href={PROJECT_URL} target="_blank" rel="noreferrer">
          <BookOpen aria-hidden="true" />
          <span>O projekte</span>
        </a>
      </nav>
      <ThemeToggle />
      <Button variant="ghost" size="sm" onclick={logout} aria-label="Odhlásiť sa">
        <LogOut aria-hidden="true" />
        <span class="action-label">Odhlásiť sa</span>
      </Button>
    </div>
  </header>

  <main class="main">
    {@render children()}
  </main>

  <footer class="footer">
    <div class="inner">
      <div class="about">
        <Logo size="sm" />
        <p>
          Hodnotí HTML, CSS a JavaScript projekty podľa rubriky učiteľa: validátory, Lighthouse,
          axe-core a AI. Tímový projekt č. 5.
        </p>
      </div>
      <p class="privacy">
        Server nič neukladá: kód sa stiahne len na dobu analýzy a report zostane iba v prehliadači.
        Kľúč k AI je uložený iba v tejto karte.
      </p>
      <ul class="links">
        <li><a href={PROJECT_URL} target="_blank" rel="noreferrer">Web projektu</a></li>
        <li>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            <CodeXml aria-hidden="true" />
            Zdrojový kód
          </a>
        </li>
      </ul>
    </div>
  </footer>
</div>

<style>
  .frame {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
  }

  .inner {
    max-width: var(--width-page);
    margin: 0 auto;
    padding-inline: var(--space-6);
  }

  .header {
    position: sticky;
    top: 0;
    z-index: 10;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .header .inner {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    min-height: 3.5rem;
  }

  .brand {
    display: inline-flex;
    padding: var(--space-1);
    margin-left: calc(-1 * var(--space-1));
    border-radius: var(--radius);
    text-decoration: none;
  }

  .tagline {
    flex: 1;
    min-width: 0;
    padding-left: var(--space-4);
    border-left: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nav a {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 2.25rem;
    padding: 0 var(--space-3);
    border-radius: var(--radius);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    text-decoration: none;
  }

  .nav a:hover {
    background: var(--color-sunken);
    color: var(--color-text);
  }

  .header :global(svg),
  .links :global(svg) {
    width: 1rem;
    height: 1rem;
    flex: none;
  }

  .main {
    flex: 1;
    width: 100%;
    max-width: var(--width-page);
    margin: 0 auto;
    padding: var(--space-8) var(--space-6) var(--space-16);
  }

  .footer {
    border-top: 1px solid var(--color-border);
    background: var(--color-sunken);
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  .footer .inner {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 2fr) auto;
    gap: var(--space-6) var(--space-8);
    align-items: start;
    padding-block: var(--space-8);
  }

  .footer p {
    margin: 0;
    max-width: 48ch;
  }

  .about {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .links {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .links a {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--color-text);
    text-decoration: none;
  }

  .links a:hover {
    color: var(--color-primary);
    text-decoration: underline;
  }

  @media (max-width: 760px) {
    .tagline,
    .nav span,
    .header :global(.action-label) {
      display: none;
    }

    .header .inner {
      gap: var(--space-2);
    }

    .brand {
      margin-right: auto;
    }

    .footer .inner {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 600px) {
    .inner,
    .main {
      padding-inline: var(--space-4);
    }
  }
</style>
