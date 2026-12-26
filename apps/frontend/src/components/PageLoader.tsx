"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { PRIMARY_LINK } from '@/lib/public-styles';

const SLOW_HINT_DELAY_MS = 5000;

interface PageLoaderProps {
  error?: boolean;
  onRetry?: () => void;
}

export function PageLoader({ error = false, onRetry }: PageLoaderProps) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_HINT_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="theme-graphite fixed inset-0 z-50 flex items-center justify-center bg-bg p-5 font-landing text-text-muted">
      <div className="flex w-full max-w-sm flex-col items-start gap-5">
        <Image src="/images/logo.svg" alt="OptiDrive" width={40} height={40} />
        {error ? (
          <div role="alert" className="flex flex-col items-start gap-3">
            <p className="text-2xl font-semibold text-text-light">Couldn&apos;t reach the server</p>
            <p className="text-base leading-relaxed">It may still be starting up. Please try again in a moment.</p>
            <button type="button" onClick={onRetry} className={`${PRIMARY_LINK} mt-3 cursor-pointer`}>Try again</button>
          </div>
        ) : (
          <div className="w-full">
            <p className="text-2xl font-semibold text-text-light">Loading</p>
            <div aria-hidden="true" className="mt-4 h-1 overflow-hidden bg-border">
              <div className="h-full w-1/3 animate-loader-slide bg-text-light motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-50" />
            </div>
            <p role="status" className="mt-4 min-h-13 text-base leading-relaxed">
              {isSlow && 'The server is waking up after a quiet period. This can take up to a minute.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
