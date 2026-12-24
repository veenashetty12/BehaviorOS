"use client";

import useSWR from "swr";

// ── Global fetcher for SWR ──
// All API calls go through this — cached for 30s, revalidates in background
const fetcher = async (url: string) => {
  const res = await fetch(url);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((json as { error?: string })?.error || `Request failed (${res.status})`);
  }
  return json;
};

/**
 * Cached API hook — prevents re-fetching on tab switch / page navigation
 * Data stays fresh for 30s, then revalidates silently in background
 * Mobile-friendly: saves bandwidth on slow 3G networks
 */
export function useAPI<T>(url: string | null) {
  const { data, error, isLoading, mutate } = useSWR<{ success: boolean; data: T }>(
    url,
    fetcher,
    {
      revalidateOnFocus: false,     // Don't re-fetch when user switches tabs
      dedupingInterval: 60_000,     // Cache for 60 seconds for instant page switching
      errorRetryCount: 1,           // Fail fast if DB is unreachable
      keepPreviousData: true,       // Show stale data while revalidating
    }
  );

  return {
    data: data?.data ?? null,
    error: error ? (error instanceof Error ? error.message : String(error)) : (data && !data.success ? "API error" : null),
    loading: isLoading,
    refresh: mutate,
    mutate,
  };
}
