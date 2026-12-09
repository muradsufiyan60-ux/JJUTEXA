import { useEffect, useState } from 'react';
import { isIndexedDbMediaRef, resolveMediaUrl } from '../services/mediaDb';

export function useResolvedMedia(src?: string): string {
  const [resolved, setResolved] = useState<string>(() =>
    src && !isIndexedDbMediaRef(src) ? src : ''
  );

  useEffect(() => {
    let active = true;
    if (!src) {
      setResolved('');
      return;
    }

    if (!isIndexedDbMediaRef(src)) {
      setResolved(src);
      return;
    }

    resolveMediaUrl(src)
      .then((url) => {
        if (active) setResolved(url);
      })
      .catch(() => {
        if (active) setResolved('');
      });

    return () => {
      active = false;
    };
  }, [src]);

  return resolved;
}
