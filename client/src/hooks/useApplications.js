// Loads the applications list and keeps it in step with the filters and page.
import { useCallback, useEffect, useState } from 'react';
import { listApplications } from '../api/applications.api.js';

const FIRST_QUERY = { status: '', search: '', sort: 'newest', page: 1 };

/**
 * Provides one page of applications and the functions that change what is shown.
 * Any change to `query` triggers a new request.
 * @param {string} [initialStatus] the status to filter by at first; every status if left out
 */
export function useApplications(initialStatus = '') {
  const [query, setQuery] = useState({ ...FIRST_QUERY, status: initialStatus });
  // Remembers which query the result belongs to, so "loading" can be worked out from it.
  const [result, setResult] = useState({ query: null, data: null, error: null });

  useEffect(() => {
    // If the query changes before the reply arrives, ignore the outdated reply.
    let isCurrent = true;

    listApplications(query)
      .then((data) => {
        if (!isCurrent) return;

        // Deleting or editing the last item on a page can leave that page empty.
        const lastPage = Math.max(data.pagination.totalPages, 1);
        if (query.page > lastPage) {
          setQuery({ ...query, page: lastPage });
        } else {
          setResult({ query, data, error: null });
        }
      })
      .catch((error) => isCurrent && setResult({ query, data: null, error }));

    return () => {
      isCurrent = false;
    };
  }, [query]);

  // Changing a filter goes back to page 1, because the old page may no longer exist.
  const setFilters = useCallback(
    (changes) => setQuery((current) => ({ ...current, ...changes, page: 1 })),
    [],
  );
  const setPage = (page) => setQuery((current) => ({ ...current, page }));
  // A copy is a new object, so React runs the effect again.
  const reload = () => setQuery((current) => ({ ...current }));

  const isLoading = result.query !== query;

  return {
    items: result.data?.items ?? [],
    pagination: result.data?.pagination ?? null,
    error: isLoading ? null : result.error,
    isLoading,
    query,
    setFilters,
    setPage,
    reload,
  };
}
