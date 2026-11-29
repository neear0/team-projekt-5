import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clear_ai_config, load_ai_config, save_ai_config } from './key_storage.ts';

function fake_session_storage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  };
}

beforeEach(() => {
  vi.stubGlobal('sessionStorage', fake_session_storage());
});

describe('save_ai_config / load_ai_config', () => {
  it('vráti null, keď nič nie je uložené', () => {
    expect(load_ai_config()).toBeNull();
  });

  it('uloží a načíta platnú konfiguráciu', () => {
    save_ai_config({ provider: 'none' });
    expect(load_ai_config()).toEqual({ provider: 'none' });
  });

  it('ignoruje neplatné dáta v úložisku', () => {
    sessionStorage.setItem('ooko.ai_config', '{"provider":"neznamy"}');
    expect(load_ai_config()).toBeNull();
  });

  it('clear_ai_config vymaže uložené dáta', () => {
    save_ai_config({ provider: 'server' });
    clear_ai_config();
    expect(load_ai_config()).toBeNull();
  });

  it('nevyhodí chybu, keď sessionStorage nie je dostupné', () => {
    vi.stubGlobal('sessionStorage', undefined);
    expect(() => {
      save_ai_config({ provider: 'none' });
    }).not.toThrow();
    expect(load_ai_config()).toBeNull();
  });
});
