'use client';

import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ProductImage({
  src,
  alt,
  className = '',
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-indigo-100 via-violet-100 to-fuchsia-100 ${className}`}>
        <ImageOff className="h-10 w-10 text-indigo-300" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />
  );
}
