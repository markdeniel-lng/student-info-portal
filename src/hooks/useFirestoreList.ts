// Generic hook: subscribe to a real-time Firestore list with loading and error states.
import { useEffect, useState } from 'react';

type Subscribe<T> = (onData: (items: T[]) => void, onError: (err: Error) => void) => () => void;

export function useFirestoreList<T>(subscribe: Subscribe<T>, enabled = true) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = subscribe(
      (data) => {
        setItems(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(
          (err as { code?: string }).code === 'permission-denied'
            ? 'You do not have permission to view this data.'
            : 'Could not load data. Please check your connection.',
        );
        setLoading(false);
      },
    );
    return unsubscribe; // stop listening when the component unmounts
  }, [subscribe, enabled]);

  return { items, loading, error };
}
