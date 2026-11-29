import { useEffect } from 'react';

export function usePersistStorage() {
  useEffect(() => {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {
        // Silently fail — not all browsers support this
      });
    }
  }, []);
}
