<!--
  Načítavanie v štýle značky: zrenička oka prechádza zo strany na stranu, občas žmurkne.
  S label je to role="status" s viditeľným textom, bez neho iba aria-label. decorative skryje
  oko pred čítačkou (keď stav ohlasuje okolie, napr. Alert).
-->
<script lang="ts">
  type Props = { size?: 'sm' | 'md' | 'lg'; label?: string; decorative?: boolean };

  let { size = 'md', label, decorative = false }: Props = $props();
</script>

<span
  class="loader {size}"
  role={decorative ? undefined : 'status'}
  aria-label={decorative || label ? undefined : 'Načítava sa'}
  aria-hidden={decorative ? 'true' : undefined}
>
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <g class="eye">
      <path
        d="M2 16C2 16 9 6 16 6C23 6 30 16 30 16C30 16 23 26 16 26C9 26 2 16 2 16Z"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle class="pupil" cx="16" cy="16" r="5" fill="currentColor" />
    </g>
  </svg>
  {#if label}<span class="label">{label}</span>{/if}
</span>

<style>
  .loader {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
    color: var(--color-primary);
  }

  svg {
    flex: none;
    overflow: visible;
  }

  .sm svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .md svg {
    width: 2rem;
    height: 2rem;
  }

  .lg svg {
    width: 3.5rem;
    height: 3.5rem;
  }

  .label {
    color: var(--color-text);
    font-size: var(--text-sm);
  }

  .eye {
    transform-box: fill-box;
    transform-origin: center;
    animation: blink 3.6s var(--ease-out) infinite;
  }

  .pupil {
    transform-box: fill-box;
    transform-origin: center;
    animation: scan 1.8s ease-in-out infinite;
  }

  @keyframes scan {
    0%,
    100% {
      transform: translateX(0);
    }

    25% {
      transform: translateX(-5px);
    }

    75% {
      transform: translateX(5px);
    }
  }

  @keyframes blink {
    0%,
    88%,
    100% {
      transform: scaleY(1);
    }

    92% {
      transform: scaleY(0.1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .eye,
    .pupil {
      animation: none;
    }

    svg {
      animation: pulse 2s ease-in-out infinite !important;
      animation-duration: 2s !important;
      animation-iteration-count: infinite !important;
    }

    @keyframes pulse {
      50% {
        opacity: 0.45;
      }
    }
  }
</style>
