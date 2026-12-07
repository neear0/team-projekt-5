<!-- Značka OOKO: oko a nápis. Oko má farbu akcentu, nápis farbu textu. -->
<script lang="ts">
  let { size = 'md', label = true }: { size?: 'sm' | 'md' | 'lg'; label?: boolean } = $props();
</script>

<span class="logo {size}">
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
  {#if label}<span class="word">OOKO</span>{:else}<span class="sr">OOKO</span>{/if}
</span>

<style>
  .logo {
    display: inline-flex;
    align-items: center;
    gap: 0.45em;
    color: var(--color-primary);
    line-height: 1;
  }

  svg {
    width: 1.35em;
    height: 1.35em;
    flex: none;
  }

  .word {
    color: var(--color-text);
    font-family: var(--font-display);
    font-weight: var(--weight-semibold);
    letter-spacing: 0.06em;
  }

  .sm {
    font-size: var(--text-sm);
  }

  .md {
    font-size: var(--text-lg);
  }

  .lg {
    font-size: var(--text-xl);
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
