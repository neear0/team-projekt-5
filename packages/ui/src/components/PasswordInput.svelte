<!--
  Pole pre heslo s tlačidlom na zobrazenie a so zisťovaním Caps Lock (bind:caps_lock),
  aby stránka mohla upozorniť skôr, než používateľ odošle zlé heslo.
-->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';

  type Props = Omit<HTMLInputAttributes, 'type'> & { caps_lock?: boolean };

  let { value = $bindable(), caps_lock = $bindable(false), disabled, ...rest }: Props = $props();

  let visible = $state(false);

  function check_caps(event: KeyboardEvent) {
    caps_lock = event.getModifierState('CapsLock');
  }
</script>

<div class="password">
  <input
    class="ui-control"
    type={visible ? 'text' : 'password'}
    bind:value
    {disabled}
    onkeydown={check_caps}
    onkeyup={check_caps}
    {...rest}
  />
  <button
    type="button"
    class="reveal"
    aria-label={visible ? 'Skryť heslo' : 'Zobraziť heslo'}
    aria-pressed={visible}
    title={visible ? 'Skryť heslo' : 'Zobraziť heslo'}
    {disabled}
    onclick={() => (visible = !visible)}
  >
    {#if visible}<EyeOff aria-hidden="true" />{:else}<Eye aria-hidden="true" />{/if}
  </button>
</div>

<style>
  .password {
    position: relative;
    display: flex;
  }

  input {
    padding-right: 3rem;
  }

  .reveal {
    position: absolute;
    top: 50%;
    right: var(--space-1);
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    transform: translateY(-50%);
    border: 0;
    border-radius: var(--radius);
    background: transparent;
    color: var(--color-text-muted);
    cursor: pointer;
  }

  .reveal:hover:not(:disabled) {
    background: var(--color-sunken);
    color: var(--color-text);
  }

  .reveal:disabled {
    cursor: not-allowed;
  }

  .reveal :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
</style>
