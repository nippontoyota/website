"use client";

import type { PublicStoreData } from '@/lib/types/publicStore';

const CLIENT_CACHE_TTL_MS = 60_000;

let cachedStore: PublicStoreData | null = null;
let cachedAt = 0;
let inFlightStoreRequest: Promise<PublicStoreData | null> | null = null;

export function getCachedPublicStore(): PublicStoreData | null {
  if (!cachedStore) return null;
  if (Date.now() - cachedAt > CLIENT_CACHE_TTL_MS) {
    return null;
  }
  return cachedStore;
}

export function seedPublicStore(data: PublicStoreData | null | undefined): void {
  if (!data || !Array.isArray(data.vehicles)) return;
  cachedStore = data;
  cachedAt = Date.now();
}

export async function fetchPublicStore(): Promise<PublicStoreData | null> {
  const cached = getCachedPublicStore();
  if (cached) {
    return cached;
  }

  if (inFlightStoreRequest) {
    return inFlightStoreRequest;
  }

  inFlightStoreRequest = fetch('/api/public/store')
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as PublicStoreData;
      if (data && Array.isArray(data.vehicles)) {
        cachedStore = data;
        cachedAt = Date.now();
        return data;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inFlightStoreRequest = null;
    });

  return inFlightStoreRequest;
}
