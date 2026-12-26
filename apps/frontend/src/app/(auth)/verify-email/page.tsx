"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AUTH_LINK, AuthHeading, Field, FormMessage, SubmitButton } from '@/features/auth/AuthForm';
import { useAuth } from '@/contexts/AuthContext';
import { verifyEmailApi, resendVerificationEmailApi } from '@/features/auth/api';

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code || code.length !== 6) {
      setError('Please enter the 6-digit code.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await verifyEmailApi(email, code);

      if (response.success && response.token && response.user) {
        login(response.token, response.user);
      } else {
        setError('Failed to verify email. Please try again.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid or expired code.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;

    setIsResending(true);
    setError(null);
    setSuccess(null);

    try {
      await resendVerificationEmailApi(email);
      setSuccess('A new code has been sent! Check your inbox.');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend the code.';
      setError(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <AuthHeading title="Check your email">
        We sent a 6-digit code to <span className="font-semibold break-all text-text-light">{email || 'your address'}</span>.
      </AuthHeading>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      {success && <FormMessage tone="success">{success}</FormMessage>}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Field
          id="code"
          label="Code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          disabled={isLoading}
          className="font-mono tracking-[0.3em]"
        />
        <SubmitButton isLoading={isLoading} loadingLabel="Checking…" disabled={code.length !== 6}>Confirm email</SubmitButton>
      </form>

      <div className="flex flex-col gap-3 text-base">
        <p>
          No code?{' '}
          <button type="button" onClick={handleResend} disabled={isResending || !email} className={`${AUTH_LINK} cursor-pointer disabled:cursor-default disabled:opacity-60`}>
            {isResending ? 'Sending…' : 'Send a new one'}
          </button>
        </p>
        <p>
          Wrong address? <Link href="/register" className={AUTH_LINK}>Change email</Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailForm />
    </Suspense>
  );
}
