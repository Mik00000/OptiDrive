"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';

export default function LandingNav() {
  const { isAuthenticated } = useAuth();

  return (
    <nav className="w-full border-b border-border bg-sidebar z-50 sticky top-0">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3.5 md:px-10">
        {/* Логотип */}
        <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
          <Image src="/images/logo.svg" alt="" width={32} height={32} />
          <span className="font-headings font-bold text-lg text-text-light tracking-tight">OptiDrive</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/#features" className="text-sm text-text-muted hover:text-text-light transition-colors font-medium">Features</Link>
          <Link href="/pricing" className="text-sm text-text-muted hover:text-text-light transition-colors font-medium">Pricing</Link>
          <Link href="/api-docs" className="text-sm text-text-muted hover:text-text-light transition-colors font-medium">Documentation</Link>
          <Link href="/#developer" className="text-sm text-text-muted hover:text-text-light transition-colors font-medium">API</Link>
        </div>

        {/* Кнопки дій */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-accent-strong">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="inline-flex min-h-11 items-center px-3 text-sm font-medium whitespace-nowrap text-text-muted transition-colors hover:text-text-light">
                Log in
              </Link>
              <Link href="/register" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-accent-strong max-sm:hidden">
                Create free account
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
