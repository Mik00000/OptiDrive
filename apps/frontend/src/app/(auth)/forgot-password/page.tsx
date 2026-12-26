"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { AUTH_LINK, AuthHeading, AuthResult, Field, SubmitButton } from '@/features/auth/AuthForm';
import { forgotPasswordApi } from '@/features/auth/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);

    if (!email) {
      setEmailError('Please enter your email address');
      return;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Invalid email format');
      return;
    }

    setIsLoading(true);
    try {
      await forgotPasswordApi(email);
      setIsSent(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send reset link';
      setEmailError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSent) {
    return (
      <AuthResult title="Check your email" linkLabel="Back to log in">
        If an account exists for <strong className="font-semibold break-all text-text-light">{email}</strong>, a link to reset the password is on its way.
      </AuthResult>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <AuthHeading title="Reset your password">Enter your email and we will send you a link.</AuthHeading>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          error={emailError}
        />
        <SubmitButton isLoading={isLoading} loadingLabel="Sending…">Send reset link</SubmitButton>
      </form>

      <p className="text-base">
        Remember your password? <Link href="/login" className={AUTH_LINK}>Log in</Link>
      </p>
    </div>
  );
}
