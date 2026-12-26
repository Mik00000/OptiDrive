"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthHeading, AuthResult, Field, FormMessage, SubmitButton } from '@/features/auth/AuthForm';
import { resetPasswordApi } from '@/features/auth/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();

  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setError('Invalid or missing reset token.');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setError(null);

    if (!token) {
      setError('Invalid or missing reset token.');
      return;
    }

    if (!password) {
      setPasswordError('Please enter a new password');
      return;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    if (password !== passwordConfirm) {
      setPasswordError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await resetPasswordApi(token, password);
      setIsSuccess(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reset password. Token might be expired.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthResult title="Your password was changed" linkLabel="Log in">
        You can now log in with the new password.
      </AuthResult>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <AuthHeading title="Choose a new password">Use at least 6 characters.</AuthHeading>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Field
          id="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading || !token}
          error={passwordError}
        />
        <Field
          id="passwordConfirm"
          label="Repeat the password"
          type="password"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          disabled={isLoading || !token}
        />
        <SubmitButton isLoading={isLoading} loadingLabel="Saving…" disabled={!token}>Save password</SubmitButton>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
