import { TestBed } from '@angular/core/testing';
import { ApiError } from '../api/api.models';
import { DemoVaultApi } from '../api/demo-vault-api';
import { VaultApi } from '../api/vault-api';
import { VaultStore } from '../vault/vault.store';
import { SessionService } from './session.service';

/** Node 26 + jsdom exposes no usable localStorage; the demo API needs one. */
class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  dump(): string {
    return JSON.stringify([...this.map.entries()]);
  }
}

describe('SessionService with the demo API', () => {
  let session: SessionService;
  let vault: VaultStore;
  let api: VaultApi;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
    TestBed.configureTestingModule({ providers: [{ provide: VaultApi, useClass: DemoVaultApi }] });
    session = TestBed.inject(SessionService);
    vault = TestBed.inject(VaultStore);
    api = TestBed.inject(VaultApi);
  });

  afterEach(() => session.lock());

  it('registers, stores only ciphertext, and survives password change and recovery', async () => {
    const code = await session.register('demo@ejemplo.test', 'primera-maestra-larga');
    await session.login('demo@ejemplo.test', 'primera-maestra-larga');
    await vault.load();
    await vault.add({ service: 'Gmail', username: 'yo', password: 'secreto-ñ-123', url: 'mail.google.com', notes: '' });

    const stored = storage.dump();
    expect(stored).toContain("protectedVaultKey");
    expect(stored).not.toContain('secreto-ñ-123');
    expect(stored).not.toContain('Gmail');
    expect(stored).not.toContain('primera-maestra-larga');

    await expect(session.changeMasterPassword('equivocada', 'segunda-maestra-larga')).rejects.toBeInstanceOf(ApiError);
    await session.changeMasterPassword('primera-maestra-larga', 'segunda-maestra-larga');
    session.lock();
    await expect(session.login('demo@ejemplo.test', 'primera-maestra-larga')).rejects.toMatchObject({ code: 'invalid_credentials' });
    await session.login('demo@ejemplo.test', 'segunda-maestra-larga');
    await vault.load();
    expect(vault.credentials()[0].password).toBe('secreto-ñ-123');
    session.lock();

    const next = await session.recover('demo@ejemplo.test', code.toLowerCase(), 'tercera-maestra-larga');
    expect(next).not.toBe(code);
    await expect(session.recover('demo@ejemplo.test', code, 'otra')).rejects.toMatchObject({ code: 'invalid_recovery' });
    await session.login('demo@ejemplo.test', 'tercera-maestra-larga');
    await vault.load();
    expect(vault.credentials().map((c) => c.service)).toEqual(['Gmail']);
  }, 60_000);

  it('answers prelogin for unknown emails without revealing they do not exist', async () => {
    const a = await api.prelogin('nadie@ejemplo.test');
    const b = await api.prelogin('nadie@ejemplo.test');
    expect(a.kdf.salt).toBe(b.kdf.salt);
    await expect(session.login('nadie@ejemplo.test', 'x')).rejects.toMatchObject({ code: 'invalid_credentials' });
  }, 30_000);
});
