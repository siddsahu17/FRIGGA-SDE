// Loads the dashboard numbers.
import { useEffect, useState } from 'react';
import { getStats } from '../api/applications.api.js';

/**
 * Fetches the stats when the dashboard opens, and again each time `retry` is called.
 * @returns {{ stats: object | null, error: Error | null, isLoading: boolean, retry: () => void }}
 */
export function useStats() {
  const [attempt, setAttempt] = useState(1);
  const [result, setResult] = useState({ attempt: 0, stats: null, error: null });

  useEffect(() => {
    let isCurrent = true;

    getStats()
      .then((stats) => isCurrent && setResult({ attempt, stats, error: null }))
      .catch((error) => isCurrent && setResult({ attempt, stats: null, error }));

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  return {
    stats: result.stats,
    error: result.error,
    isLoading: result.attempt !== attempt,
    retry: () => setAttempt((current) => current + 1),
  };
}
