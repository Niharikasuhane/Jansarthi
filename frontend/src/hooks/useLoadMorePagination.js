import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Reusable Load More pagination hook with:
 * - Automatic ID deduplication & malformed-record filtering
 * - Additive batch appending (never drops previously loaded records)
 * - Keyed synchronous reset when filters or search change (zero effect cascading renders)
 * - Loading indicator state + active-request guard
 * - Graceful error state and retry action
 */
export function useLoadMorePagination(items, { pageSize = 9, resetKey = '', dataError = null } = {}) {
  const compositeKey = `${resetKey}::${pageSize}`;
  const [pagination, setPagination] = useState({ key: compositeKey, count: pageSize });
  const [loadingKey, setLoadingKey] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const timerRef = useRef(null);
  const activeKeyRef = useRef(compositeKey);

  useEffect(() => {
    activeKeyRef.current = compositeKey;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [compositeKey]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Deduplicate and sanitize items so malformed/null objects or duplicate IDs never render
  const { safeItems, validationError } = useMemo(() => {
    if (dataError) {
      return { safeItems: [], validationError: dataError };
    }
    if (!Array.isArray(items)) {
      return {
        safeItems: [],
        validationError: 'Unable to read scheme directory records. Please retry.',
      };
    }

    const seen = new Set();
    const clean = [];
    for (const entry of items) {
      if (!entry || typeof entry !== 'object' || !entry.id) continue;
      if (seen.has(entry.id)) continue;
      seen.add(entry.id);
      clean.push(entry);
    }
    return { safeItems: clean, validationError: null };
  }, [items, dataError]);

  const effectiveVisibleCount =
    pagination.key === compositeKey ? Math.max(pageSize, pagination.count) : pageSize;
  const isLoadingMore = loadingKey === compositeKey;
  const loadError = errorState?.key === compositeKey ? errorState.message : null;

  const displayedItems = useMemo(
    () => safeItems.slice(0, effectiveVisibleCount),
    [safeItems, effectiveVisibleCount]
  );

  const remainingCount = Math.max(0, safeItems.length - displayedItems.length);
  const hasMore = remainingCount > 0;
  const effectiveError = validationError || loadError;

  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore || validationError) return;

    const targetKey = compositeKey;
    setErrorState(null);
    setLoadingKey(targetKey);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      try {
        if (activeKeyRef.current !== targetKey) return;
        setPagination((prev) => {
          const baseCount = prev.key === targetKey ? prev.count : pageSize;
          return {
            key: targetKey,
            count: Math.min(safeItems.length, baseCount + pageSize),
          };
        });
      } catch (err) {
        setErrorState({
          key: targetKey,
          message: err?.message || 'Failed to load remaining schemes.',
        });
      } finally {
        setLoadingKey((cur) => (cur === targetKey ? null : cur));
        timerRef.current = null;
      }
    }, 180);
  }, [isLoadingMore, hasMore, validationError, compositeKey, pageSize, safeItems.length]);

  const retry = useCallback(() => {
    setErrorState(null);
    if (hasMore) {
      loadMore();
    } else {
      setPagination({ key: compositeKey, count: pageSize });
    }
  }, [hasMore, loadMore, compositeKey, pageSize]);

  return {
    safeItems,
    displayedItems,
    totalCount: safeItems.length,
    remainingCount,
    hasMore,
    isLoadingMore,
    error: effectiveError,
    loadMore,
    retry,
  };
}
