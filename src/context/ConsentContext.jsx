import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  readConsentPreferences,
  clearPersonalizationIdentity,
  initSalesforceBeaconIfConsented,
  syncSalesforceConsent,
} from '../lib/personalization';

const CONSENT_KEY = 'mm_cookie_consent_v1';

const ConsentContext = createContext(null);

export function ConsentProvider({ children }) {
  const [consent, setConsent] = useState(() => readConsentPreferences());
  const [isBannerOpen, setIsBannerOpen] = useState(() => !readConsentPreferences());
  const [isCustomizing, setIsCustomizing] = useState(false);

  // Initialize Salesforce Personalization beacon only if visitor already granted analytics consent
  useEffect(() => {
    if (consent?.analytics) {
      initSalesforceBeaconIfConsented();
      syncSalesforceConsent(consent);
    }
  }, [consent]);

  const savePreferences = useCallback((nextPrefs) => {
    const record = {
      essential: true,
      analytics: Boolean(nextPrefs.analytics),
      marketing: Boolean(nextPrefs.marketing),
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage errors in restricted environments
    }

    syncSalesforceConsent(record);
    console.info('[MOSS & MERIDIAN][Interaction] Consent Updated', {
      essential: record.essential,
      analytics: record.analytics,
      marketing: record.marketing,
    });
    if (record.analytics) {
      initSalesforceBeaconIfConsented();
    } else {
      clearPersonalizationIdentity();
    }

    setConsent(record);
    setIsBannerOpen(false);
    setIsCustomizing(false);
  }, []);

  const acceptAll = useCallback(() => {
    savePreferences({ analytics: true, marketing: true });
  }, [savePreferences]);

  const rejectOptional = useCallback(() => {
    savePreferences({ analytics: false, marketing: false });
  }, [savePreferences]);

  const openPreferences = useCallback((customizeDirectly = true) => {
    setIsCustomizing(customizeDirectly);
    setIsBannerOpen(true);
  }, []);

  const closeBanner = useCallback(() => {
    if (consent) {
      setIsBannerOpen(false);
      setIsCustomizing(false);
    }
  }, [consent]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === CONSENT_KEY) {
        setConsent(readConsentPreferences());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        hasConsented: Boolean(consent),
        analyticsAllowed: Boolean(consent?.analytics),
        marketingAllowed: Boolean(consent?.marketing),
        isBannerOpen,
        isCustomizing,
        setIsCustomizing,
        acceptAll,
        rejectOptional,
        savePreferences,
        openPreferences,
        closeBanner,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error('useConsent must be used within a ConsentProvider');
  }
  return ctx;
}
