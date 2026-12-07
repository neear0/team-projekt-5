<script lang="ts">
  import '@ooko/ui/index.css';
  import { onNavigate } from '$app/navigation';
  import { navigating } from '$app/state';
  import { ProgressBar } from '@ooko/ui';
  import { prefersReducedMotion } from 'svelte/motion';

  let { children } = $props();

  // Prechod medzi stránkami ako plynulé prelínanie (View Transitions API), ak ho prehliadač má.
  onNavigate((navigation) => {
    if (prefersReducedMotion.current || !('startViewTransition' in document)) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<ProgressBar active={navigating.to !== null} />
{@render children()}
