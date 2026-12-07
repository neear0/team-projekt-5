<script lang="ts">
  import { screenshot_src } from '@ooko/client';
  import type { Screenshot } from '@ooko/contracts';

  let { screenshots }: { screenshots: Screenshot[] } = $props();

  function device_label(width: number): string {
    if (width <= 480) return 'Mobil';
    if (width <= 1024) return 'Tablet';
    return 'Desktop';
  }
</script>

{#if screenshots.length > 0}
  <div class="gallery">
    {#each screenshots as screenshot (screenshot.width)}
      <figure>
        <img
          src={screenshot_src(screenshot)}
          alt="Úvodná stránka pri šírke {screenshot.width}px"
          loading="lazy"
        />
        <figcaption>{device_label(screenshot.width)} · {screenshot.width}px</figcaption>
      </figure>
    {/each}
  </div>
{/if}

<style>
  .gallery {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: var(--space-3);
  }

  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  img {
    width: 100%;
    height: auto;
    max-height: 480px;
    object-fit: contain;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-bg);
  }

  figcaption {
    margin: 0;
    font-size: 0.8rem;
    color: var(--color-text-muted);
    text-align: center;
  }
</style>
