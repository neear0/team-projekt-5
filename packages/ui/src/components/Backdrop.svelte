<!--
  Pozadie úvodných obrazoviek: jemné žiary v akcentovej farbe, milimetrová mriežka a veľké oko,
  ktorého zrenička sa pomaly rozhliada. Vyplní najbližšieho rodiča s position: relative
  a ten by mal mať isolation: isolate, aby pozadie zostalo pod obsahom.
-->
<script lang="ts">
  let { eye = 'right' }: { eye?: 'right' | 'left' | 'none' } = $props();
</script>

<div class="backdrop" aria-hidden="true">
  {#if eye !== 'none'}
    <svg class="eye {eye}" viewBox="0 0 32 32">
      <path
        d="M2 16C2 16 9 6 16 6C23 6 30 16 30 16C30 16 23 26 16 26C9 26 2 16 2 16Z"
        fill="none"
        stroke="currentColor"
        stroke-width="0.35"
        stroke-linejoin="round"
      />
      <circle class="pupil" cx="16" cy="16" r="5" fill="currentColor" />
    </svg>
  {/if}
</div>

<style>
  .backdrop {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
    background-color: light-dark(#f3f5fa, #0c0f17);
    background-image:
      radial-gradient(
        55% 50% at 12% 18%,
        color-mix(in oklab, var(--color-primary) 16%, transparent),
        transparent 70%
      ),
      radial-gradient(
        45% 45% at 88% 82%,
        light-dark(rgb(96 165 250 / 0.2), rgb(37 72 200 / 0.24)),
        transparent 70%
      ),
      radial-gradient(40% 40% at 70% 20%, light-dark(#ffffff, transparent), transparent 70%);
  }

  /* Mriežka ako milimetrový papier, smerom k okrajom sa stráca. */
  .backdrop::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(
        to right,
        light-dark(rgb(21 23 28 / 0.04), rgb(255 255 255 / 0.035)) 1px,
        transparent 1px
      ),
      linear-gradient(
        to bottom,
        light-dark(rgb(21 23 28 / 0.04), rgb(255 255 255 / 0.035)) 1px,
        transparent 1px
      );
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 75%);
  }

  .eye {
    position: absolute;
    top: 50%;
    width: min(70vw, 900px);
    color: color-mix(in oklab, var(--color-primary) 13%, transparent);
    transform: translateY(-50%);
    animation: appear 1200ms var(--ease-out) both;
  }

  .right {
    right: -6vw;
  }

  .left {
    left: -6vw;
  }

  .pupil {
    transform-box: fill-box;
    transform-origin: center;
    animation: look 20s ease-in-out infinite;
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

  @keyframes appear {
    from {
      opacity: 0;
    }
  }

  @media (max-width: 900px) {
    .eye {
      left: 50%;
      right: auto;
      width: 140vw;
      transform: translate(-50%, -50%);
    }
  }
</style>
