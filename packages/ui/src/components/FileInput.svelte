<!--
  Nahratie jedného súboru kliknutím alebo pretiahnutím. Natívny input zostáva prístupný
  z klávesnice (je len vizuálne skrytý), plocha okolo je jeho druhý <label>.
-->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import Upload from '@lucide/svelte/icons/upload';

  type Props = Omit<HTMLInputAttributes, 'type' | 'value' | 'onchange'> & {
    id: string;
    prompt?: string;
    onfile: (file: File) => void;
  };

  let {
    id,
    prompt = 'Vyber súbor alebo ho sem pretiahni',
    onfile,
    disabled,
    ...rest
  }: Props = $props();

  let dragging = $state(false);
  let file_name = $state<string | null>(null);

  function take(file: File | undefined) {
    if (!file) return;
    file_name = file.name;
    onfile(file);
  }

  function on_change(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    take(input.files?.[0]);
    input.value = '';
  }

  function on_drop(event: DragEvent) {
    event.preventDefault();
    dragging = false;
    if (!disabled) take(event.dataTransfer?.files[0]);
  }
</script>

<div
  class="file"
  class:dragging
  class:disabled
  role="presentation"
  ondragover={(e) => {
    e.preventDefault();
    if (!disabled) dragging = true;
  }}
  ondragleave={() => (dragging = false)}
  ondrop={on_drop}
>
  <input {id} type="file" class="native" {disabled} onchange={on_change} {...rest} />
  <label for={id} class="zone">
    <Upload aria-hidden="true" />
    <span class="prompt">{prompt}</span>
    {#if file_name}
      <span class="name">{file_name}</span>
    {/if}
  </label>
</div>

<style>
  .native {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .zone {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
    min-height: 2.75rem;
    padding: var(--space-3) var(--space-4);
    border: 1px dashed var(--color-border-control);
    border-radius: var(--radius);
    background: var(--color-surface);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    cursor: pointer;
    transition:
      border-color var(--duration-fast) var(--ease-out),
      background-color var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out);
  }

  .zone:hover,
  .dragging .zone {
    border-color: var(--color-primary);
    background: var(--color-sunken);
    color: var(--color-text);
  }

  .native:focus-visible + .zone {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }

  .disabled .zone {
    background: var(--color-sunken);
    cursor: not-allowed;
    opacity: 0.6;
  }

  .zone :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
    flex: none;
  }

  .name {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    color: var(--color-text);
    overflow-wrap: anywhere;
  }
</style>
