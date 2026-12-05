// src/utils/secureStorage.ts
import type { StateStorage } from 'zustand/middleware';

const DRAFT_STORAGE_KEY = 'lendswift_aes256gcm_payload';
const ZUSTAND_STORAGE_PREFIX = 'lendswift_z_aes256gcm_';
const KEY_MATERIAL_KEY = 'lendswift_session_key_v1';
const DRAFT_TTL_MS = 72 * 60 * 60 * 1000;

export interface EncryptedDraftEnvelope<T = unknown> {
  payload: T;
  savedAt: number;
}

export type DraftLoadResult<T = unknown> =
  | { status: 'empty' }
  | { status: 'expired' }
  | { status: 'corrupted' }
  | { status: 'valid'; data: T; savedAt: number };

const memoryFallback = new Map<string, string>();

function toArrayBufferView(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const ab = new ArrayBuffer(bytes.byteLength);
  const view = new Uint8Array(ab);
  view.set(bytes);
  return view;
}

function getOrCreateKeyBytes(): Uint8Array<ArrayBuffer> {
  try {
    let rawKeyB64 = sessionStorage.getItem(KEY_MATERIAL_KEY);
    if (!rawKeyB64) {
      const randomBytes = new Uint8Array(new ArrayBuffer(32));
      crypto.getRandomValues(randomBytes);
      rawKeyB64 = btoa(String.fromCharCode(...randomBytes));
      sessionStorage.setItem(KEY_MATERIAL_KEY, rawKeyB64);
    }
    const binary = atob(rawKeyB64);
    const ab = new ArrayBuffer(binary.length);
    const keyBytes = new Uint8Array(ab);
    for (let i = 0; i < binary.length; i++) {
      keyBytes[i] = binary.charCodeAt(i);
    }
    return keyBytes;
  } catch {
    const ab = new ArrayBuffer(32);
    const fallbackBytes = new Uint8Array(ab);
    fallbackBytes.fill(7);
    return fallbackBytes;
  }
}

async function getAesKey(): Promise<CryptoKey> {
  const keyBytes = getOrCreateKeyBytes();
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

function xorCipherBytes(plainText: string): string {
  const keyBytes = getOrCreateKeyBytes();
  const bytes = new TextEncoder().encode(plainText);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
  }
  return btoa(String.fromCharCode(...out));
}

function xorDecipherBytes(cipherB64: string): string | null {
  try {
    const keyBytes = getOrCreateKeyBytes();
    const binary = atob(cipherB64);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i) ^ keyBytes[i % keyBytes.length];
    }
    return new TextDecoder().decode(out);
  } catch {
    return null;
  }
}

export async function saveEncryptedDraft<T>(data: T): Promise<boolean> {
  try {
    const envelope: EncryptedDraftEnvelope<T> = {
      payload: data,
      savedAt: Date.now(),
    };
    const jsonStr = JSON.stringify(envelope);

    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const key = await getAesKey();
      const iv = new Uint8Array(new ArrayBuffer(12));
      crypto.getRandomValues(iv);
      const encoded = toArrayBufferView(new TextEncoder().encode(jsonStr));
      const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

      const record = {
        v: 1,
        alg: 'AES-256-GCM',
        iv: Array.from(iv),
        ct: Array.from(new Uint8Array(cipherBuffer)),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(record));
      return true;
    }

    localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ v: 1, alg: 'XOR-FALLBACK', ct: xorCipherBytes(jsonStr) })
    );
    return true;
  } catch {
    return false;
  }
}

export async function loadEncryptedDraft<T>(): Promise<DraftLoadResult<T>> {
  const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
  if (!raw) return { status: 'empty' };

  try {
    const parsed = JSON.parse(raw);
    let decoded: EncryptedDraftEnvelope<T> | null = null;

    if (parsed?.alg === 'AES-256-GCM' && Array.isArray(parsed.iv) && Array.isArray(parsed.ct)) {
      if (!crypto?.subtle) {
        clearEncryptedDraft();
        return { status: 'corrupted' };
      }
      const key = await getAesKey();
      const iv = toArrayBufferView(new Uint8Array(parsed.iv));
      const ct = toArrayBufferView(new Uint8Array(parsed.ct));
      const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
      decoded = JSON.parse(new TextDecoder().decode(plainBuffer)) as EncryptedDraftEnvelope<T>;
    } else if (parsed?.alg === 'XOR-FALLBACK' && typeof parsed.ct === 'string') {
      const plain = xorDecipherBytes(parsed.ct);
      if (!plain) {
        clearEncryptedDraft();
        return { status: 'corrupted' };
      }
      decoded = JSON.parse(plain) as EncryptedDraftEnvelope<T>;
    } else {
      clearEncryptedDraft();
      return { status: 'corrupted' };
    }

    if (!decoded || typeof decoded.savedAt !== 'number' || decoded.payload === undefined) {
      clearEncryptedDraft();
      return { status: 'corrupted' };
    }

    if (Date.now() - decoded.savedAt > DRAFT_TTL_MS) {
      clearEncryptedDraft();
      return { status: 'expired' };
    }

    return { status: 'valid', data: decoded.payload, savedAt: decoded.savedAt };
  } catch {
    clearEncryptedDraft();
    return { status: 'corrupted' };
  }
}

export function clearEncryptedDraft(): void {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    localStorage.removeItem('lendswift_draft_meta');
    localStorage.removeItem('lendswift-secure-store');
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith(ZUSTAND_STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage removal errors
  }
}

export const secureStorage: StateStorage = {
  getItem: (name: string): string | null => {
    const key = `${ZUSTAND_STORAGE_PREFIX}${name}`;
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed.savedAt !== 'number' || typeof parsed.payload !== 'string') {
        localStorage.removeItem(key);
        return null;
      }
      if (Date.now() - parsed.savedAt > DRAFT_TTL_MS) {
        localStorage.removeItem(key);
        return null;
      }
      return xorDecipherBytes(parsed.payload);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  },
  setItem: (name: string, value: string): void => {
    const key = `${ZUSTAND_STORAGE_PREFIX}${name}`;
    try {
      const wrapped = JSON.stringify({
        v: 1,
        savedAt: Date.now(),
        payload: xorCipherBytes(value),
      });
      localStorage.setItem(key, wrapped);
    } catch {
      memoryFallback.set(key, value);
    }
  },
  removeItem: (name: string): void => {
    const key = `${ZUSTAND_STORAGE_PREFIX}${name}`;
    try {
      localStorage.removeItem(key);
      localStorage.removeItem(name);
    } catch {
      memoryFallback.delete(key);
    }
  },
};