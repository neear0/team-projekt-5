<!--
  Prepínač témy: systém, svetlá, tmavá. Natívne rádiové tlačidlá, takže funguje šípkami
  aj čítačkou obrazovky; viditeľné sú iba ikony s popisom v title.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import Monitor from '@lucide/svelte/icons/monitor';
  import Moon from '@lucide/svelte/icons/moon';
  import Sun from '@lucide/svelte/icons/sun';
  import { with_view_transition } from '../motion.ts';
  import { apply_theme, read_theme, type Theme } from '../theme.ts';

  const OPTIONS = [
    { value: 'system', label: 'Podľa systému', icon: Monitor },
    { value: 'light', label: 'Svetlá téma', icon: Sun },
    { value: 'dark', label: 'Tmavá téma', icon: Moon },
  ] as const;

  const name = $props.id();
  let theme = $state<Theme>('system');

  onMount(() => {
    theme = read_theme();
  });
</script>

<fieldset class="toggle">
  <legend class="sr">Farebná téma</legend>
  {#each OPTIONS as option (option.value)}
    <label title={option.label}>
      <input
        type="radio"
        {name}
        value={option.value}
        bind:group={theme}
        onchange={() => {
          with_view_transition(() => {
            apply_theme(option.value);
          });
        }}
      />
      <option.icon aria-hidden="true" />
      <span class="sr">{option.label}</span>
    </label>
  {/each}
</fieldset>

<style>
  .toggle {
    display: inline-flex;
    margin: 0;
    padding: 2px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-sunken);
  }

  label {
    transition:
      background-color var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out),
      box-shadow var(--duration-fast) var(--ease-out);
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius);
    color: var(--color-text-muted);
    cursor: pointer;
  }

  label:hover {
    color: var(--color-text);
  }

  label:has(:checked) {
    background: var(--color-surface);
    color: var(--color-text);
    box-shadow: 0 0 0 1px var(--color-border);
  }

  label:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 1px;
  }

  input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }

  label :global(svg) {
    width: 1rem;
    height: 1rem;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
