import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  clearLocalSession,
  getLocalSessionUser,
  localSignIn,
  localSignUp,
  localUpdateProfile,
} from '../lib/localStore';
import {
  clearPersonalizationIdentity,
  SF_EVENTS,
  trackPersonalizationEvent,
} from '../lib/personalization';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const emitIdentity = useCallback((authedUser, source) => {
    if (!authedUser) return;
    trackPersonalizationEvent(
      SF_EVENTS.IDENTITY_SYNC,
      { source },
      {
        id: authedUser.id,
        email: authedUser.email,
        fullName: authedUser.user_metadata?.full_name,
      }
    );
  }, []);

  useEffect(() => {
    const localUser = getLocalSessionUser();
    setUser(localUser);
    setLoading(false);
  }, []);

  const signUp = useCallback(
    async ({ fullName, email, password }) => {
      try {
        const result = await localSignUp({ fullName, email, password });
        if (!result.error && result.data?.user) {
          setUser(result.data.user);
          emitIdentity(result.data.user, 'local_register');
        }
        return result;
      } catch (err) {
        return { data: null, error: err };
      }
    },
    [emitIdentity]
  );

  const signIn = useCallback(
    async ({ email, password }) => {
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
    },
    [emitIdentity]
  );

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
    async ({ fullName }) => {
      if (!user?.id) {
        return { error: new Error('Not signed in.') };
      }
      const res = localUpdateProfile({ userId: user.id, fullName });
      if (!res.error && res.data?.user) {
        setUser(res.data.user);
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
