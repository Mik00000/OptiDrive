"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AUTH_LINK, AuthHeading, Field, FormMessage, SubmitButton } from '@/features/auth/AuthForm';
import { useAuth } from '@/contexts/AuthContext';
import { loginApi } from '@/features/auth/api';
import { SocialLoginButtons } from '@/features/auth/SocialLoginButtons';

import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  
  // Стани форми
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Стани валідації та помилок
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const userB64 = params.get('user');
      const errorParam = params.get('error');

      if (errorParam === 'oauth_failed') {
        setError('Failed to log in with social account. Please try again.');
      }

      if (token && userB64) {
        try {
          // In URL query parameters, '+' characters are often converted to spaces (' '). 
          // We need to restore them before decoding base64.
          const base64Decoded = atob(userB64.replace(/ /g, '+'));
          const userStr = decodeURIComponent(
            base64Decoded.split('').map(function(c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join('')
          );
          const userObj = JSON.parse(userStr);
          
          // Clear query parameters from URL history immediately to prevent logout redirect loop
          window.history.replaceState(window.history.state, '', window.location.pathname);
          
          login(token, userObj, true);
          router.replace('/dashboard');
        } catch (err) {
          console.error('Failed to parse user from URL', err);
        }
      }
    }
  }, [login, router]);

  // Валідація полів перед сабмітом
  const validateForm = (): boolean => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);
    setError(null);

    if (!email) {
      setEmailError('Please enter your email address');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Invalid email format');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Please enter your password');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Робимо POST запит на бекенд для логіну
      const response = await loginApi(email, password);

      if (response.success && response.requiresVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(email)}`);
      } else if (response.success && response.token && response.user) {
        login(response.token, response.user);
      } else {
        setError('Failed to log in. Please try again later.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid email or password';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <AuthHeading title="Log in" />
      {error && <FormMessage tone="error">{error}</FormMessage>}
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
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          error={passwordError}
          hint={<Link href="/forgot-password" className={AUTH_LINK}>Forgot password?</Link>}
        />
        <SubmitButton isLoading={isLoading} loadingLabel="Logging in…">Log in</SubmitButton>
      </form>

      <SocialLoginButtons />

      <p className="text-base">
        No account yet? <Link href="/register" className={AUTH_LINK}>Create a free account</Link>
      </p>
    </div>
  );
}
