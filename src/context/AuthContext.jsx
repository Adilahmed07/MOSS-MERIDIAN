import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  clearLocalSession,
  getLocalSessionUser,
  localSignIn,
  localSignUp,
  localUpdateProfile,
} from '../lib/localStore';
import { clearPersonalizationIdentity, SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import { useConsent } from './ConsentContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { analyticsAllowed } = useConsent();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const prevAnalyticsRef = useRef(analyticsAllowed);

  const emitIdentity = useCallback((authedUser, source) => {
    if (typeof window === 'undefined' || !authedUser) return;

    const fullName = authedUser.user_metadata?.full_name || '';

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts.shift() || '';
    const lastName = nameParts.join(' ');

    const detail = {
      customerId: authedUser.id,
      id: authedUser.id,
      email: authedUser.email,
      firstName,
      lastName,
      fullName,
      phoneNumber: authedUser.user_metadata?.phone_number || '',
      source,
    };

    // Keep the existing customer identity synchronization.
    trackPersonalizationEvent(
      SF_EVENTS.IDENTITY_SYNC,
      { source },
      {
        id: authedUser.id,
        email: authedUser.email,
        fullName,
      }
    );

    // Send the events that the active sitemap is listening for.
    const eventName =
      source === 'local_register'
        ? 'mm:registration-success'
        : source === 'local_profile_update'
          ? 'mm:profile-updated'
          : 'mm:login-success';

    window.dispatchEvent(new CustomEvent(eventName, { detail }));
  }, []);

  useEffect(() => {
    const localUser = getLocalSessionUser();
    setUser(localUser);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!prevAnalyticsRef.current && analyticsAllowed && user?.id && user?.email) {
      emitIdentity(user, 'local_login');
    }
    prevAnalyticsRef.current = analyticsAllowed;
  }, [analyticsAllowed, user, emitIdentity]);

  const signUp = useCallback(async ({ fullName, email, phoneNumber, password }) => {
    try {
      const result = await localSignUp({ fullName, email, phoneNumber, password });
      if (!result.error && result.data?.user) {
        setUser(result.data.user);
        emitIdentity(result.data.user, 'local_register');
      }
      return result;
    } catch (err) {
      return { data: null, error: err };
    }
  }, [emitIdentity]);

  const signIn = useCallback(async ({ email, password }) => {
    try {
      const result = await localSignIn({ email, password });
      if (!result.error && result.data?.user) {
        setUser(result.data.user);
        emitIdentity(result.data.user, 'local_login');
      }
      return result;
    } catch (err) {
      return { data: null, error: err };
    }
  }, [emitIdentity]);

  const signOut = useCallback(async () => {
    clearPersonalizationIdentity();
    clearLocalSession();
    setUser(null);
    return { error: null };
  }, []);

  const resetPassword = useCallback(async () => {
    return {
      data: null,
      error: new Error(
        'This static storefront uses browser localStorage without an email server. Please create a new account or clear browser site data to reset.'
      ),
    };
  }, []);

  const updateProfile = useCallback(
    async ({ fullName, phoneNumber }) => {
      if (!user?.id) {
        return { error: new Error('Not signed in.') };
      }
      const res = localUpdateProfile({ userId: user.id, fullName, phoneNumber });
      if (!res.error && res.data?.user) {
        setUser(res.data.user);
        emitIdentity(res.data.user, 'local_profile_update');
      }
      return res;
    },
    [user, emitIdentity]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
