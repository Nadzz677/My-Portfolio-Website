import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';

interface StudioImageProps {
  src: string;
  alt: string;
  title?: string;
  fallbackAccent?: string;
  className?: string;
  priority?: boolean;
}

export function StudioImage({
  src,
  alt,
  title,
  fallbackAccent = 'from-[#1E293B]/50 via-[#111114] to-[#09090B]',
  className = '',
  priority = false,
}: StudioImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackAccent} p-6 text-center ${className}`}
      >
        <Layers className="h-7 w-7 text-[#60A5FA]/70 mb-3" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-[#F4F4F5]/90">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
