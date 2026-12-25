"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';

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

  if (error) {
    return (
      <div role="alert" className="flex min-h-screen items-center justify-center bg-background text-text-light fixed inset-0 z-50 p-4">
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <span className="text-base font-semibold tracking-wide font-headings">Couldn&apos;t reach the server</span>
          <p className="text-sm text-text-muted">It may still be starting up. Please try again in a moment.</p>
          <Button variant="accent" onClick={onRetry}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-text-light fixed inset-0 z-50">
      <div className="flex flex-col items-center gap-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-full blur-xl bg-accent/30 animate-pulse" />
          <div className="size-16 rounded-2xl bg-gradient-to-tr from-accent to-accent/50 shadow-2xl shadow-accent/20 flex items-center justify-center animate-bounce">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white drop-shadow-md">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="text-base font-semibold text-text-light tracking-wide font-headings">Loading Workspace</span>
          <div className="flex items-center gap-1.5 opacity-60">
            <div className="size-1.5 rounded-full bg-accent animate-ping" style={{ animationDelay: '0ms' }} />
            <div className="size-1.5 rounded-full bg-accent animate-ping" style={{ animationDelay: '150ms' }} />
            <div className="size-1.5 rounded-full bg-accent animate-ping" style={{ animationDelay: '300ms' }} />
          </div>
          <p role="status" className="mt-2 min-h-10 max-w-xs px-4 text-center text-sm text-text-muted">
            {isSlow && 'The server is waking up after a period of inactivity. This can take up to a minute.'}
          </p>
        </div>
      </div>
    </div>
  );
}
