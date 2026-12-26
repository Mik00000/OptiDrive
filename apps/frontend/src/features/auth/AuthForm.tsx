"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import Link from 'next/link';
import { FIELD, PRIMARY_LINK } from '@/lib/public-styles';

const SLOW_HINT_DELAY_MS = 5000;

export const AUTH_LINK = 'font-semibold text-text-light underline decoration-text-muted underline-offset-4 hover:decoration-text-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-[-0.02em] text-balance text-text-light">{title}</h1>
      {children && <p className="mt-3 text-base leading-relaxed">{children}</p>}
    </div>
  );
}

export function FormMessage({ tone, children }: { tone: 'error' | 'success'; children: ReactNode }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-md border bg-card px-4 py-3 text-base text-text-light ${tone === 'error' ? 'border-error' : 'border-success'}`}
    >
      {children}
    </p>
  );
}

interface FieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  error?: string | null;
  hint?: ReactNode;
}

export function Field({ id, label, error, hint, className = '', ...inputProps }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4 text-base">
        <label htmlFor={id} className="font-semibold text-text-light">{label}</label>
        {hint}
      </div>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${FIELD} disabled:opacity-60 aria-invalid:border-error ${className}`}
        {...inputProps}
      />
      {error && <p id={`${id}-error`} className="text-base text-[#ff7b7b]">{error}</p>}
    </div>
  );
}

function SlowServerHint() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_HINT_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return <p role="status" className="text-base">{isSlow && 'The server is waking up after a quiet period. This can take up to a minute.'}</p>;
}

interface SubmitButtonProps {
  isLoading: boolean;
  loadingLabel: string;
  disabled?: boolean;
  children: ReactNode;
}

export function SubmitButton({ isLoading, loadingLabel, disabled = false, children }: SubmitButtonProps) {
  return (
    <>
      <button type="submit" disabled={isLoading || disabled} className={`${PRIMARY_LINK} w-full cursor-pointer disabled:cursor-default disabled:opacity-60`}>
        {isLoading ? loadingLabel : children}
      </button>
      {isLoading && <SlowServerHint />}
    </>
  );
}

/** The final step of a flow: what happened, and one link onward. */
export function AuthResult({ title, linkLabel, children }: { title: string; linkLabel: string; children: ReactNode }) {
  return (
    <div role="status" className="flex flex-col gap-8">
      <AuthHeading title={title}>{children}</AuthHeading>
      <Link href="/login" className={PRIMARY_LINK}>{linkLabel}</Link>
    </div>
  );
}
