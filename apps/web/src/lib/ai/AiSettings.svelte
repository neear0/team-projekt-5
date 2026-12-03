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

<details class="settings" bind:open>
  <summary>{summary_text}</summary>

  <div class="fields">
    <label>
      Poskytovateľ AI
      <select
        value={draft.provider}
        onchange={(e) => on_provider_change(e.currentTarget.value as AiProvider)}
      >
        {#each available_providers as provider (provider)}
          <option value={provider}>{PROVIDER_LABELS[provider]}</option>
        {/each}
      </select>
    </label>

    {#if draft.provider !== 'none' && draft.provider !== 'server'}
      <label>
        Model
        <input type="text" bind:value={draft.model} placeholder="napr. gemini-flash-latest" />
      </label>

      {#if draft.provider === 'openai-compatible'}
        <label>
          Adresa servera
          <input type="url" bind:value={draft.base_url} placeholder="https://…" />
        </label>
        <label>
          API kľúč (voliteľný)
          <input type="password" bind:value={draft.api_key} autocomplete="off" />
        </label>
      {:else}
        <label>
          API kľúč
          <input type="password" bind:value={draft.api_key} autocomplete="off" />
        </label>
        {#if draft.provider === 'google'}
          <p class="hint">
            Bezplatný kľúč pre Gemini: <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer"
              >Google AI Studio</a
            >.
          </p>
        {/if}
      {/if}
    {/if}

    {#if !result.success}
      <p class="error">{result.issues.join(' ')}</p>
    {/if}

    <p class="hint">Kľúč sa neukladá natrvalo, iba v tejto karte prehliadača (sessionStorage).</p>

    <button type="button" class="reset" onclick={reset}>Zrušiť nastavenia AI</button>
  </div>
</details>

<style>
  .settings {
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
  }

  summary {
    padding: var(--space-3) var(--space-4);
    cursor: pointer;
    font-size: 0.9rem;
    color: var(--color-text-muted);
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: 0 var(--space-4) var(--space-4);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    font-size: 0.9rem;
  }

  input,
  select {
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    font-size: 1rem;
    background: var(--color-surface-solid);
    color: var(--color-text);
  }

  .hint {
    margin: 0;
    font-size: 0.8rem;
    color: var(--color-text-muted);
  }

  .error {
    margin: 0;
    font-size: 0.85rem;
    color: var(--color-error-text);
  }

  .reset {
    align-self: flex-start;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: transparent;
    color: var(--color-text-muted);
    font-size: 0.85rem;
    cursor: pointer;
  }
</style>
