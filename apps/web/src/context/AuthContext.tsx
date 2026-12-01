'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export interface User {
  id: string;
  email?: string | null;
  name?: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pinCode?: string | null;
  createdAt?: string;
}

export interface ProfileUpdateInput {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  destination: string | null;
  authError: string | null;
  authSuccess: string | null;
  googleConfigured: boolean | null;
  openAuthModal: (dest?: string) => void;
  closeAuthModal: () => void;
  clearAuthMessages: () => void;
  signInWithGoogle: (dest?: string) => void;
  refreshUser: () => Promise<void>;
  updateProfile: (data: ProfileUpdateInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  cancelled: 'Google sign-in was cancelled. You can try again whenever you are ready.',
  invalid_state: 'Security check expired or did not match. Please try signing in with Google again.',
  oauth_not_configured:
    'Google Sign-In is not configured yet on the server. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
  account_restricted: 'This account has been restricted. Please contact UNSULID concierge.',
  google_verification_failed: 'Unable to verify your Google sign-in. Please try again.',
  oauth_failed: 'Google sign-in could not be completed. Please try again.',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [destination, setDestination] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(null);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.auth.me();
      if (res?.authenticated && res?.user) {
        setUser(res.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  // Check current session and OAuth callback query parameters on mount
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        const authParam = url.searchParams.get('auth');
        const errorParam = url.searchParams.get('auth_error');

        if (authParam === 'success') {
          setAuthSuccess('Signed in with Google successfully.');
          setAuthError(null);
          url.searchParams.delete('auth');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        } else if (errorParam) {
          setAuthError(OAUTH_ERROR_MESSAGES[errorParam] || 'Google authentication failed.');
          setAuthSuccess(null);
          setIsAuthModalOpen(true);
          url.searchParams.delete('auth_error');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        }
      }

      try {
        const [meRes, cfgRes] = await Promise.allSettled([api.auth.me(), api.auth.config()]);
        if (mounted) {
          if (meRes.status === 'fulfilled' && meRes.value?.authenticated && meRes.value?.user) {
            setUser(meRes.value.user);
          } else {
            setUser(null);
          }
          if (cfgRes.status === 'fulfilled' && typeof cfgRes.value?.googleConfigured === 'boolean') {
            setGoogleConfigured(cfgRes.value.googleConfigured);
          }
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, []);

  const openAuthModal = useCallback((dest?: string) => {
    setAuthError(null);
    if (dest) setDestination(dest);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthError(null);
  }, []);

  const clearAuthMessages = useCallback(() => {
    setAuthError(null);
    setAuthSuccess(null);
  }, []);

  const signInWithGoogle = useCallback(
    (dest?: string) => {
      setAuthError(null);
      setAuthSuccess(null);
      const target =
        dest ||
        destination ||
        (typeof window !== 'undefined' && window.location.pathname !== '/'
          ? window.location.pathname
          : '/account');
      const authUrl = api.auth.getGoogleSignInUrl(target);
      if (typeof window !== 'undefined') {
        window.location.href = authUrl;
      }
    },
    [destination]
  );

  const updateProfile = useCallback(async (data: ProfileUpdateInput) => {
    const res = await api.auth.updateProfile(data);
    if (res?.user) {
      setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      setUser(null);
      setAuthSuccess(null);
      setAuthError(null);
      router.push('/');
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isAuthModalOpen,
        destination,
        authError,
        authSuccess,
        googleConfigured,
        openAuthModal,
        closeAuthModal,
        clearAuthMessages,
        signInWithGoogle,
        refreshUser,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
