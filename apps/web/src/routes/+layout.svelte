<script lang="ts">
  import '@ooko/ui/index.css';
  import { navigating } from '$app/state';
  import { ProgressBar } from '@ooko/ui';

  let { children } = $props();
</script>

<ProgressBar active={navigating.to !== null} />
{@render children()}
