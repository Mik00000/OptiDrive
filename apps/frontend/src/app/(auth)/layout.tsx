"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import Link from 'next/link';
import { PageLoader } from '@/components/PageLoader';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, sessionError, retrySession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && isAuthenticated && pathname !== '/invite') {
      router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (isLoading) {
    return <PageLoader error={sessionError} onRetry={retrySession} />;
  }

  if (isAuthenticated && pathname !== '/invite') {
    return null;
  }

  return (
    <div className="theme-graphite grid min-h-screen bg-bg font-landing text-text-muted lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <Image src="/images/logo.svg" alt="" width={32} height={32} priority />
          <span className="text-lg font-bold tracking-tight text-text-light">OptiDrive</span>
        </Link>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</main>
      </div>
      <div className="relative hidden lg:block">
        {/* Lazy, so small screens that hide this column never download it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/landing/w2400-q50.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      </div>
    </div>
  );
}
