<script lang="ts">
  import type { AiConfig } from '@ooko/contracts';
  import {
    AI_PROVIDERS,
    build_ai_config,
    draft_from_config,
    empty_draft,
    type AiProvider,
  } from './ai_config_form.ts';
  import { clear_ai_config, load_ai_config, save_ai_config } from './key_storage.ts';
  import { Button, Field, Input, motion, Select } from '@ooko/ui';
  import { slide } from 'svelte/transition';

  let { server_ai, value = $bindable() }: { server_ai: boolean; value: AiConfig } = $props();

  const PROVIDER_LABELS: Record<AiProvider, string> = {
    server: 'Server (predvolený kľúč)',
    none: 'Bez AI',
    google: 'Google (Gemini)',
    anthropic: 'Anthropic (Claude)',
    openai: 'OpenAI',
    'openai-compatible': 'Vlastný server (napr. OpenRouter)',
  };

  const available_providers = $derived(AI_PROVIDERS.filter((p) => p !== 'server' || server_ai));

  const stored = load_ai_config();
  let draft = $state(stored ? draft_from_config(stored) : empty_draft('none'));
  let open = $state(false);
  /** Kým používateľ nič nevyberie a nie je nič uložené, sleduje sa server_ai (prichádza z health() po chvíli). */
  let touched = $state(false);

  $effect(() => {
    if (!stored && !touched) draft = empty_draft(server_ai ? 'server' : 'none');
  });

  const result = $derived(build_ai_config(draft));

  const summary_text = $derived.by(() => {
    if (draft.provider === 'server') return 'AI: model servera';
    if (draft.provider === 'none') return 'AI: vypnutá';
    const label = PROVIDER_LABELS[draft.provider];
    return draft.model ? `AI: ${label} (${draft.model})` : `AI: ${label}`;
  });

  $effect(() => {
    if (result.success) {
      value = result.config;
      save_ai_config(result.config);
    }
  });

  function on_provider_change(provider: AiProvider) {
    touched = true;
    draft = empty_draft(provider);
  }

  function reset() {
    touched = false;
    draft = empty_draft(server_ai ? 'server' : 'none');
    clear_ai_config();
  }
</script>

{#snippet gemini_hint()}
  Bezplatný kľúč pre Gemini:
  <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer">Google AI Studio</a>.
{/snippet}

<details class="settings" bind:open>
  <summary class="ui-summary">{summary_text}</summary>

  <div class="fields">
    <Field label="Poskytovateľ AI">
      {#snippet children(control)}
        <Select
          {...control}
          value={draft.provider}
          onchange={(e) => on_provider_change(e.currentTarget.value as AiProvider)}
        >
          {#each available_providers as provider (provider)}
            <option value={provider}>{PROVIDER_LABELS[provider]}</option>
          {/each}
        </Select>
      {/snippet}
    </Field>

    {#if draft.provider !== 'none' && draft.provider !== 'server'}
      <div class="provider-fields" transition:slide={{ duration: motion(220) }}>
      <Field label="Model">
        {#snippet children(control)}
          <Input
            {...control}
            type="text"
            bind:value={draft.model}
            placeholder="napr. gemini-flash-latest"
          />
        {/snippet}
      </Field>

      {#if draft.provider === 'openai-compatible'}
        <Field label="Adresa servera">
          {#snippet children(control)}
            <Input {...control} type="url" bind:value={draft.base_url} placeholder="https://…" />
          {/snippet}
        </Field>
        <Field label="API kľúč" optional>
          {#snippet children(control)}
            <Input {...control} type="password" bind:value={draft.api_key} autocomplete="off" />
          {/snippet}
        </Field>
      {:else}
        <Field label="API kľúč" hint={draft.provider === 'google' ? gemini_hint : undefined}>
          {#snippet children(control)}
            <Input {...control} type="password" bind:value={draft.api_key} autocomplete="off" />
          {/snippet}
        </Field>
      {/if}
      </div>
    {/if}

    {#if !result.success}
      <p class="error">{result.issues.join(' ')}</p>
    {/if}

    <p class="hint">Kľúč sa ukladá iba v tejto karte prehliadača.</p>

    <div>
      <Button variant="ghost" size="sm" onclick={reset}>Zrušiť nastavenia AI</Button>
    </div>
  </div>
</details>

<style>
  .settings {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  summary {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-lg);
    cursor: pointer;
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
  }

  summary:hover {
    background: var(--color-sunken);
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-4) var(--space-4);
  }

  .provider-fields {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .hint {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }

  .error {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--color-error-text);
  }
</style>
