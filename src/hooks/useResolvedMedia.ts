import { useEffect, useState } from 'react';
import { isIndexedDbMediaRef, resolveMediaUrl } from '../services/mediaDb';

export function resolvePublicAssetUrl(src: string): string {
  if (src.startsWith('/images/') || src.startsWith('/logo/')) {
    const metaEnv = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
    const base = metaEnv?.BASE_URL ?? '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}${src.slice(1)}`;
  }
  return src;
}

export function useResolvedMedia(src?: string): string {
  const [resolved, setResolved] = useState<string>(() =>
    src && !isIndexedDbMediaRef(src) ? resolvePublicAssetUrl(src) : ''
  );

  useEffect(() => {
    let active = true;
    if (!src) {
      setResolved('');
      return;
    }

    if (!isIndexedDbMediaRef(src)) {
      setResolved(resolvePublicAssetUrl(src));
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
