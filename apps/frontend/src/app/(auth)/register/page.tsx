"use client";

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AUTH_LINK, AuthHeading, Field, FormMessage, SubmitButton } from '@/features/auth/AuthForm';
import { registerApi } from '@/features/auth/api';
import { Suspense } from 'react';
import { SocialLoginButtons } from '@/features/auth/SocialLoginButtons';

function RegisterForm() {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  
  // Стани форми
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Стани валідації та помилок
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    let isValid = true;
    setNameError(null);
    setEmailError(null);
    setPasswordError(null);
    setError(null);

    if (!name.trim()) {
      setNameError('Please enter your full name');
      isValid = false;
    }

    if (!email) {
      setEmailError('Please enter your email address');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Invalid email format');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Please enter a password');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
  };

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await registerApi(email, password, name);

      if (response.success && response.requiresVerification) {
        let verifyUrl = `/verify-email?email=${encodeURIComponent(email)}`;
        if (returnTo) {
          verifyUrl += `&returnTo=${encodeURIComponent(returnTo)}`;
        }
        router.push(verifyUrl);
      } else {
        setError('Failed to create account. Please try again later.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed. This user might already exist.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <AuthHeading title="Create a free account">Upload images, change them from a URL, and invite your team.</AuthHeading>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Field
          id="name"
          label="Name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isLoading}
          error={nameError}
        />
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
        <Field
          id="password"
          label="Password, at least 6 characters"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          error={passwordError}
        />
        <SubmitButton isLoading={isLoading} loadingLabel="Creating account…">Create free account</SubmitButton>
      </form>

      <SocialLoginButtons />

      <p className="text-base">
        Already have an account? <Link href="/login" className={AUTH_LINK}>Log in</Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
