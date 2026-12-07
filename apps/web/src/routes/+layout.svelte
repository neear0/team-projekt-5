<script lang="ts">
  import '@ooko/ui/index.css';
  import { Button } from '@ooko/ui';

  let { children } = $props();

  async function logout() {
    await fetch('/api/logout', { method: 'POST' }).catch(() => undefined);
    location.href = '/login.html';
  }
</script>

<header class="navbar">
  <div class="navbar-inner">
    <div class="logo">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M2 16C2 16 9 6 16 6C23 6 30 16 30 16C30 16 23 26 16 26C9 26 2 16 2 16Z"
          fill="none"
          stroke="currentColor"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="16" cy="16" r="5" fill="currentColor" />
      </svg>
      <strong>ooko</strong>
    </div>
    <span class="muted">Autonómny agent na kontrolu webových projektov</span>
    <Button variant="ghost" size="sm" onclick={logout}>Odhlásiť sa</Button>
  </div>
</header>

<main class="shell">
  {@render children()}
</main>

<style>
  .navbar {
    position: sticky;
    top: 0;
    z-index: 10;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .navbar-inner {
    max-width: var(--width-page);
    margin: 0 auto;
    padding: var(--space-2) var(--space-4);
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  .shell {
    max-width: var(--width-page);
    margin: 0 auto;
    padding: var(--space-8) var(--space-4) var(--space-16);
  }

  .logo {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
    color: var(--color-primary);
  }

  .logo svg {
    width: 1.4rem;
    height: 1.4rem;
    flex: none;
  }

  .logo strong {
    color: var(--color-text);
    font-family: var(--font-display);
    font-size: var(--text-lg);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .muted {
    flex: 1;
    min-width: 0;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }


  @media (max-width: 640px) {
    .muted {
      display: none;
    }
  }
</style>
