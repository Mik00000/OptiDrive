"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';

interface User {
  id: string | number;
  name: string;
  email: string;
  workspaceId?: string;
  hasPassword?: boolean;
  avatarUrl?: string | null;
  isAdmin?: boolean;
}

interface WorkspaceRole {
  id: string;
  name: string;
  permissions: string[];
}

interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: string;
  isLocked?: boolean;
  membersCount?: number;
  role: WorkspaceRole;
  customS3Enabled?: boolean;
  s3AccessKeyId?: string | null;
  s3Endpoint?: string | null;
  s3BucketName?: string | null;
  s3Region?: string | null;
  s3PublicUrl?: string | null;
  migrationStatus?: string;
  migrationProgress?: string | null;
}

// A cold start of the backend was measured at ~52s, so leave some headroom.
const SESSION_TIMEOUT_MS = 90_000;

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionError: boolean;
  retrySession: () => void;
  workspaces: Workspace[];
  login: (token: string, user: User, skipRedirect?: boolean) => void;
  logout: () => void;
  fetchWorkspaces: () => Promise<void>;
  switchWorkspace: (workspaceId: string) => Promise<void>;
  createWorkspace: (name: string) => Promise<Workspace>;
}

// "//host" and "/\\host" also start with a slash but lead to another site.
const isInternalPath = (path: string | null): path is string =>
  !!path && path.startsWith('/') && new URL(path, window.location.origin).origin === window.location.origin;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);
  const router = useRouter();

  const fetchWorkspaces = async () => {
    try {
      const response = await apiClient.get<{ success: boolean; data: Workspace[] }>('/api/internal/workspace/list');
      if (response.success) {
        setWorkspaces(response.data);
      }
    } catch (error) {
      console.error('Помилка завантаження робочих просторів:', error);
    }
  };

  // Not awaited by the loader: the cached user is enough to render.
  const refreshProfile = async (sessionToken: string) => {
    try {
      const response = await apiClient.get<{ success: boolean; data: User }>('/api/internal/user/profile');
      // The user may have logged out or switched accounts while this was in flight.
      if (!response.success || localStorage.getItem('optidrive_token') !== sessionToken) return;

      const cachedUser = JSON.parse(localStorage.getItem('optidrive_user') || '{}');
      const updatedUser = { ...cachedUser, ...response.data };
      setUser(updatedUser);
      localStorage.setItem('optidrive_user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Failed to refresh user profile upon startup:', error);
      setUser((current) => current && { ...current, isAdmin: current.isAdmin ?? false });
    }
  };

  const restoreSession = async () => {
    const storedToken = localStorage.getItem('optidrive_token');
    const storedUser = localStorage.getItem('optidrive_user');

    if (!storedToken || !storedUser) {
      setIsLoading(false);
      // The backend host sleeps when idle, so start waking it before the visitor signs in.
      fetch('/api/public/status').catch(() => {});
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    } catch (error) {
      console.error('Failed to restore session:', error);
      localStorage.removeItem('optidrive_token');
      localStorage.removeItem('optidrive_user');
      setIsLoading(false);
      return;
    }

    refreshProfile(storedToken);

    try {
      const response = await apiClient.get<{ success: boolean; data: Workspace[] }>('/api/internal/workspace/list', {
        signal: AbortSignal.timeout(SESSION_TIMEOUT_MS),
      });
      if (response.success) {
        setWorkspaces(response.data);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load workspaces on startup:', error);
      if (localStorage.getItem('optidrive_token')) {
        setSessionError(true);
        return;
      }
      // apiClient drops the token on 401 and redirects to /login by itself.
      setToken(null);
      setUser(null);
      setIsLoading(false);
    }
  };

  const retrySession = () => {
    setSessionError(false);
    restoreSession();
  };

  useEffect(() => {
    restoreSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restore once on mount
  }, []);

  // Handle Safari/Chrome bfcache back-navigation freezing
  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setIsLoading(false);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const login = (newToken: string, newUser: User, skipRedirect = false) => {
    localStorage.setItem('optidrive_token', newToken);
    localStorage.setItem('optidrive_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    
    fetchWorkspaces().catch(console.error);
    // Callers also use login() to refresh the same session, which needs no new profile.
    if (newToken !== token) refreshProfile(newToken);

    if (skipRedirect) return;

    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get('returnTo');
    router.push(isInternalPath(returnTo) ? returnTo : '/dashboard');
  };

  const logout = () => {
    apiClient.post('/api/internal/logout').catch((err) => {
      console.error('Failed to logout on backend:', err);
    });
    localStorage.removeItem('optidrive_token');
    localStorage.removeItem('optidrive_user');
    setToken(null);
    setUser(null);
    setWorkspaces([]);
    window.location.href = '/login';
  };

  const switchWorkspace = async (workspaceId: string) => {
    try {
      const response = await apiClient.post<{ success: boolean; token: string; user: User }>('/api/internal/workspace/switch', { workspaceId });
      if (response.success) {
        localStorage.setItem('optidrive_token', response.token);
        localStorage.setItem('optidrive_user', JSON.stringify(response.user));
        setToken(response.token);
        setUser(response.user);
        
        await fetchWorkspaces();
        
        router.push('/dashboard');
        window.location.href = '/dashboard';
      }
    } catch (error) {
      throw error;
    }
  };

  const createWorkspace = async (name: string): Promise<Workspace> => {
    try {
      const response = await apiClient.post<{ success: boolean; data: Workspace }>('/api/internal/workspace/create', { name });
      if (response.success) {
        await fetchWorkspaces();
        return response.data;
      }
      throw new Error('Failed to create workspace');
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      isAuthenticated: !!token, 
      isLoading, 
      sessionError,
      retrySession,
      workspaces, 
      login, 
      logout, 
      fetchWorkspaces, 
      switchWorkspace,
      createWorkspace
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
