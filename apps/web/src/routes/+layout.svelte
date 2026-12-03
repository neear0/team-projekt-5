<script lang="ts">
  import '../app.css';

  let { children } = $props();

  async function logout() {
    await fetch('/api/logout', { method: 'POST' }).catch(() => undefined);
    location.href = '/login.html';
  }
</script>

<div class="shell">
  <header>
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
  </header>
  <main>
    {@render children()}
  </main>
</div>

<style>
  .shell {
    max-width: 1120px;
    margin: 0 auto;
    padding: var(--space-6) var(--space-4) var(--space-8);
  }

  header {
    display: flex;
    align-items: baseline;
    gap: var(--space-3);
    margin-bottom: var(--space-6);
  }

  .logo {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--color-primary);
  }

  .logo svg {
    width: 1.3rem;
    height: 1.3rem;
    flex: none;
  }

  .logo strong {
    color: var(--color-text);
  }

  .muted {
    color: var(--color-text-muted);
    font-size: 0.9rem;
  }

  .logout {
    margin-left: auto;
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-primary);
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }
</style>
