import { useState } from 'react';
import { Sun } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEEF2] to-[#E2D8E0] dark:from-[#1E232A] dark:to-[#2B1F29] text-[#5B6472] dark:text-[#9BA4B2] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sun className="h-7 w-7 opacity-60 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-tight">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
