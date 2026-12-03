<script lang="ts">
  import '../app.css';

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
    <button type="button" class="logout" onclick={logout}>Odhlásiť sa</button>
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
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border-bottom: 1px solid var(--color-border);
  }

  .navbar-inner {
    max-width: 1120px;
    margin: 0 auto;
    padding: var(--space-3) var(--space-4);
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  .shell {
    max-width: 1120px;
    margin: 0 auto;
    padding: var(--space-6) var(--space-4) var(--space-8);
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
    font-size: 1.1rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .muted {
    flex: 1;
    min-width: 0;
    color: var(--color-text-muted);
    font-size: 0.85rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .logout {
    flex: none;
    padding: var(--space-2) var(--space-3);
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: none;
    color: var(--color-text-muted);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .logout:hover {
    background: var(--color-bg);
    border-color: var(--color-border);
    color: var(--color-text);
  }

  @media (max-width: 640px) {
    .muted {
      display: none;
    }
  }
</style>
