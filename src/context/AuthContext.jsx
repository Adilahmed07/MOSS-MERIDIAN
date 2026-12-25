import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  clearLocalSession,
  getLocalSessionUser,
  localSignIn,
  localSignUp,
  localUpdateProfile,
} from '../lib/localStore';
import { clearPersonalizationIdentity, splitFullName } from '../lib/personalization';
import { useConsent } from './ConsentContext';

const AuthContext = createContext(null);

function dispatchCustomerEvent(eventName, authedUser, source) {
  if (typeof window === 'undefined' || !authedUser?.id || !authedUser?.email) return;
  const fullName = authedUser.user_metadata?.full_name || '';
  const { firstName, lastName } = splitFullName(fullName);
  window.dispatchEvent(
    new CustomEvent(eventName, {
      detail: {
        customerId: authedUser.id,
        email: authedUser.email,
        firstName,
        lastName,
        fullName,
        phoneNumber: authedUser.user_metadata?.phone_number || '',
        source,
      },
    })
  );
}

export function AuthProvider({ children }) {
  const { analyticsAllowed } = useConsent();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const prevAnalyticsRef = useRef(analyticsAllowed);

  useEffect(() => {
    const localUser = getLocalSessionUser();
    setUser(localUser);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!prevAnalyticsRef.current && analyticsAllowed && user?.id && user?.email) {
      dispatchCustomerEvent('mm:login-success', user, 'local_login');
    }
    prevAnalyticsRef.current = analyticsAllowed;
  }, [analyticsAllowed, user]);

  const signUp = useCallback(async ({ fullName, email, phoneNumber, password }) => {
    try {
      const result = await localSignUp({ fullName, email, phoneNumber, password });
      if (!result.error && result.data?.user) {
        setUser(result.data.user);
        dispatchCustomerEvent('mm:registration-success', result.data.user, 'local_register');
      }
      return result;
    } catch (err) {
      return { data: null, error: err };
    }
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    try {
      const result = await localSignIn({ email, password });
      if (!result.error && result.data?.user) {
        setUser(result.data.user);
        dispatchCustomerEvent('mm:login-success', result.data.user, 'local_login');
      }
      return result;
    } catch (err) {
      return { data: null, error: err };
    }
  }, []);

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
        dispatchCustomerEvent('mm:profile-updated', res.data.user, 'local_profile_update');
      }
      return res;
    },
    [user]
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
