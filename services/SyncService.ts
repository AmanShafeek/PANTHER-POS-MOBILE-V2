import { QueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

const SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

let syncIntervalId: ReturnType<typeof setInterval> | null = null;

/** Best-effort online check — pings Supabase health endpoint. */
export async function isOnline(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://usiddzxypndwdermgedi.supabase.co/rest/v1/', {
      method: 'HEAD',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res.ok || res.status === 400; // 400 = reached server (no API key), still online
  } catch {
    return false;
  }
}

/**
 * Invalidate all core queries so the UI refetches fresh data from Supabase.
 * Call this on app foreground and after key write operations.
 */
export function syncNow(queryClient: QueryClient): void {
  queryClient.invalidateQueries({ queryKey: ['products'] });
  queryClient.invalidateQueries({ queryKey: ['customers'] });
  queryClient.invalidateQueries({ queryKey: ['recent_bills'] });
}

/**
 * Start a periodic background sync every 5 minutes.
 * Call once from the root layout. Returns a cleanup function.
 */
export function startPeriodicSync(queryClient: QueryClient): () => void {
  if (syncIntervalId !== null) clearInterval(syncIntervalId);

  syncIntervalId = setInterval(async () => {
    const online = await isOnline();
    if (online) {
      syncNow(queryClient);
    }
  }, SYNC_INTERVAL_MS);

  return () => {
    if (syncIntervalId !== null) {
      clearInterval(syncIntervalId);
      syncIntervalId = null;
    }
  };
}
