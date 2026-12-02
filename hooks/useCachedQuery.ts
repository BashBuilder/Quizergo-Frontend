"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import {
  QUERY_CACHE_TTL,
  readQueryCache,
  writeQueryCache,
} from "@/lib/query-cache";

interface CachedQueryOptions<T> {
  queryKey: QueryKey;
  /** Stable localStorage key, e.g. `study:topics:biology`. */
  cacheKey: string;
  queryFn: () => Promise<T>;
  enabled?: boolean;
  staleTime?: number;
}

/**
 * A GET query that renders its last localStorage copy first and only refetches
 * once that copy is older than `staleTime`. The cache is read after mount so
 * the server render and the first client render stay identical.
 */
export function useCachedQuery<T>({
  queryKey,
  cacheKey,
  queryFn,
  enabled = true,
  staleTime = QUERY_CACHE_TTL,
}: CachedQueryOptions<T>) {
  const queryClient = useQueryClient();
  const [store, setStore] = useState<{
    key: string;
    fresh: boolean;
  } | null>(null);

  // A stable dependency for hooks that build a new queryKey array each render.
  const queryKeyHash = JSON.stringify(queryKey);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const entry = readQueryCache<T>(cacheKey);
    if (entry) {
      queryClient.setQueryData(
        JSON.parse(queryKeyHash) as QueryKey,
        entry.data,
        { updatedAt: entry.savedAt },
      );
    }
    setStore({
      key: cacheKey,
      fresh: entry != null && Date.now() - entry.savedAt < staleTime,
    });
  }, [cacheKey, queryKeyHash, queryClient, staleTime]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const ready = store?.key === cacheKey;
  const fresh = ready && store.fresh;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const data = await queryFn();
      writeQueryCache(cacheKey, data);
      return data;
    },
    enabled: enabled && ready && !fresh,
    staleTime,
    retry: 1,
  });

  return {
    ...query,
    isLoading: ready ? query.isLoading : enabled,
    isError: query.isError && query.data === undefined,
  };
}
