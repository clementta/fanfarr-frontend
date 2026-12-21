import { useState } from 'react';
import { cn } from '@/lib/utils';

/** Album art from the Cover Art Archive, with a neutral placeholder when missing. */
export function Cover({
  src,
  alt,
  className,
}: {
  src?: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const base = cn('aspect-square shrink-0 rounded-md bg-muted object-cover', className);
  if (!src || failed) {
    return <div className={base} role="img" aria-label={alt} />;
  }
  return (
    <img src={src} alt={alt} loading="lazy" className={base} onError={() => setFailed(true)} />
  );
}
