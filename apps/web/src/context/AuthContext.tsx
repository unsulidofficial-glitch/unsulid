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
  signInWithGoogle: (dest?: string) => Promise<boolean>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: ProfileUpdateInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GOOGLE_UNAVAILABLE_MESSAGE =
  'Google Sign-In is temporarily unavailable. Please try again later.';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  GOOGLE_AUTH_UNAVAILABLE: GOOGLE_UNAVAILABLE_MESSAGE,
  GOOGLE_AUTH_CANCELLED: 'Google sign-in was cancelled. You can try again whenever you are ready.',
  GOOGLE_AUTH_EXPIRED: 'Your sign-in session expired. Please try again.',
  GOOGLE_AUTH_FAILED: 'We could not complete Google Sign-In right now. Please try again.',
  ACCOUNT_RESTRICTED: 'This account has been restricted. Please contact UNSULID support.',
  NETWORK_ERROR: 'Unable to connect right now. Please check your connection and try again.',
  // Safe aliases
  cancelled: 'Google sign-in was cancelled. You can try again whenever you are ready.',
  invalid_state: 'Your sign-in session expired. Please try again.',
  oauth_not_configured: GOOGLE_UNAVAILABLE_MESSAGE,
  account_restricted: 'This account has been restricted. Please contact UNSULID support.',
  google_verification_failed: 'We could not complete Google Sign-In right now. Please try again.',
  oauth_failed: 'We could not complete Google Sign-In right now. Please try again.',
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
      let hasAuthSuccessParam = false;
      let hasAuthErrorParam = false;

      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        const authParam = url.searchParams.get('auth');
        const errorParam = url.searchParams.get('auth_error');

        if (errorParam) {
          hasAuthErrorParam = true;
          setAuthError(OAUTH_ERROR_MESSAGES[errorParam] || OAUTH_ERROR_MESSAGES.GOOGLE_AUTH_FAILED);
          setAuthSuccess(null);
          if (errorParam === 'GOOGLE_AUTH_UNAVAILABLE' || errorParam === 'oauth_not_configured') {
            setGoogleConfigured(false);
          }
          setIsAuthModalOpen(true);
          url.searchParams.delete('auth_error');
          url.searchParams.delete('auth');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        } else if (authParam === 'success') {
          hasAuthSuccessParam = true;
          url.searchParams.delete('auth');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        }
      }

      try {
        const [meRes, cfgRes] = await Promise.allSettled([api.auth.me(), api.auth.config()]);
        if (mounted) {
          if (meRes.status === 'fulfilled' && meRes.value?.authenticated && meRes.value?.user) {
            setUser(meRes.value.user);
            if (hasAuthSuccessParam && !hasAuthErrorParam) {
              setAuthSuccess('Signed in with Google successfully.');
              setAuthError(null);
            }
            if (typeof window !== 'undefined') {
              try {
                const pendingRedirect = localStorage.getItem('unsulid_post_login_redirect');
                if (pendingRedirect && pendingRedirect.startsWith('/')) {
                  localStorage.removeItem('unsulid_post_login_redirect');
                  if (
                    window.location.pathname !== pendingRedirect &&
                    (hasAuthSuccessParam || pendingRedirect === '/checkout')
                  ) {
                    router.replace(pendingRedirect);
                  }
                }
              } catch {}
            }
          } else {
            setUser(null);
            if (hasAuthSuccessParam && !hasAuthErrorParam) {
              setAuthSuccess(null);
              setAuthError(OAUTH_ERROR_MESSAGES.GOOGLE_AUTH_FAILED);
            }
          }
          if (cfgRes.status === 'fulfilled' && typeof cfgRes.value?.googleConfigured === 'boolean') {
            setGoogleConfigured(cfgRes.value.googleConfigured);
          } else if (cfgRes.status === 'rejected') {
            setGoogleConfigured(false);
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
    async (dest?: string): Promise<boolean> => {
      setAuthError(null);
      setAuthSuccess(null);

      let oauthStartBase = '/api/auth/google';
      try {
        const cfg = await api.auth.config();
        if (!cfg?.googleConfigured) {
          setGoogleConfigured(false);
          setAuthError(GOOGLE_UNAVAILABLE_MESSAGE);
          return false;
        }
        setGoogleConfigured(true);
        if (cfg.oauthStartUrl && typeof cfg.oauthStartUrl === 'string') {
          oauthStartBase = cfg.oauthStartUrl;
        }
      } catch {
        setAuthError(GOOGLE_UNAVAILABLE_MESSAGE);
        return false;
      }

      const target =
        dest ||
        destination ||
        (typeof window !== 'undefined' && window.location.pathname !== '/'
          ? window.location.pathname
          : '/account');
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('unsulid_post_login_redirect', target);
        } catch {}
        const startUrl = new URL(oauthStartBase, window.location.origin);
        startUrl.searchParams.set('redirect', target);
        startUrl.searchParams.set('origin', window.location.origin);
        window.location.href = startUrl.toString();
      }
      return true;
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
