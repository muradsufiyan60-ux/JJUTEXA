import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';

interface MediaImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackText?: string;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackText,
}) => {
  const resolved = useResolvedMedia(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolved, src]);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5F5F5] text-[#6B7280] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="mb-1.5 h-6 w-6 opacity-50" />
        {fallbackText && (
          <span className="px-3 text-center text-xs font-medium">{fallbackText}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};
