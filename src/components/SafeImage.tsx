import { useState } from 'react';
import { Cat } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Purrpenny Illustration',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3ECFA] via-[#FCEBF3] to-[#F8F3EC] text-[#5E4585] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Cat className="w-8 h-8 mb-1.5 opacity-80" aria-hidden="true" />
        <span className="text-xs font-medium text-center text-[#645878]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
