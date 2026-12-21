import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ProgressiveImageProps {
  src: string;
  alt: string;
  /** Used when `src` fails (e.g. a resized thumbnail that does not exist). */
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Dark placeholder for images that sit on dark slides. */
  tone?: 'light' | 'dark';
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  src,
  alt,
  fallbackSrc,
  className = '',
  imgClassName = '',
  priority = false,
  tone = 'light',
}) => {
  const [current, setCurrent] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrent(src);
    setLoaded(false);
    setFailed(false);
  }, [src]);

  const base = tone === 'dark' ? 'bg-[#101d38]' : 'bg-[#e9eef6]';

  return (
    <div className={`relative overflow-hidden ${base} ${className}`}>
      {!loaded && !failed && (
        <div
          className={`absolute inset-0 animate-pulse ${
            tone === 'dark' ? 'bg-[#16264a]' : 'bg-[#dde5f1]'
          }`}
        />
      )}

      {!failed ? (
        <img
          src={current}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (fallbackSrc && current !== fallbackSrc) {
              setCurrent(fallbackSrc);
            } else {
              setFailed(true);
            }
          }}
          className={`h-full w-full object-cover transition-opacity duration-700 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center gap-2 ${
            tone === 'dark' ? 'text-white/40' : 'text-slate/50'
          }`}
        >
          <ImageOff className="h-6 w-6" />
          <span className="px-4 text-center text-xs">{alt}</span>
        </div>
      )}
    </div>
  );
};
