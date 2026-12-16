import React, { useState, useEffect } from 'react';
import { useConsent } from '../context/ConsentContext';
import './CookieConsent.css';

export default function CookieConsent() {
  const {
    consent,
    isBannerOpen,
    isCustomizing,
    setIsCustomizing,
    acceptAll,
    rejectOptional,
    savePreferences,
    closeBanner,
  } = useConsent();

  const [analytics, setAnalytics] = useState(Boolean(consent?.analytics));
  const [marketing, setMarketing] = useState(Boolean(consent?.marketing));

  useEffect(() => {
    setAnalytics(Boolean(consent?.analytics));
    setMarketing(Boolean(consent?.marketing));
  }, [consent, isBannerOpen]);

  if (!isBannerOpen) return null;

  return (
    <aside
      className="cookie-card"
      role="dialog"
      aria-label="Cookie preferences"
      aria-live="polite"
    >
      <div className="cookie-card__header">
        <svg
          width="34"
          height="34"
          viewBox="0 0 36 36"
          fill="none"
          className="cookie-card__botanical"
          aria-hidden="true"
        >
          <path
            d="M18 32V12M18 24C13.5 22.5 10.5 19 10 14C14.5 14.5 17.2 17.8 18 24ZM18 20C22.2 18.5 25.5 15 26 9.5C21.2 10.2 18.6 13.8 18 20Z"
            stroke="#1C2E24"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="16.5" stroke="#1C2E24" strokeOpacity="0.22" />
        </svg>

        <div>
          <h3 className="cookie-card__title">A little note about cookies.</h3>
          <p className="cookie-card__body">
            We use essential cookies to keep your shopping bag and account intact. Optional
            analytics and personalization cookies enable activity tracking (product views, cart,
            and checkout) for tailored botanical recommendations—and only activate with your
            consent.
          </p>
        </div>

        {consent && (
          <button
            type="button"
            className="cookie-card__close"
            onClick={closeBanner}
            aria-label="Close cookie preferences"
          >
            ✕
          </button>
        )}
      </div>

      {isCustomizing && (
        <div className="cookie-card__options">
          <div className="cookie-option">
            <div>
              <p className="cookie-option__title">Essential Cookies</p>
              <p className="cookie-option__desc">
                Required for cart persistence, authentication security, and core navigation.
              </p>
            </div>
            <span className="cookie-option__badge">Always Active</span>
          </div>

          <label className="cookie-option cookie-option--interactive">
            <div>
              <p className="cookie-option__title">Analytics &amp; Personalization</p>
              <p className="cookie-option__desc">
                Required for Salesforce Personalization activity tracking and tailored ecosystem
                recommendations.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="cookie-toggle"
            />
          </label>

          <label className="cookie-option cookie-option--interactive">
            <div>
              <p className="cookie-option__title">Marketing &amp; Seasonal Notes</p>
              <p className="cookie-option__desc">
                Supports tailored exhibition announcements and seasonal collection releases.
              </p>
            </div>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="cookie-toggle"
            />
          </label>
        </div>
      )}

      <div className="cookie-card__actions">
        {isCustomizing ? (
          <>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => setIsCustomizing(false)}
            >
              Back
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => savePreferences({ analytics, marketing })}
            >
              Save Preferences
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={acceptAll}
            >
              Accept All
            </button>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={rejectOptional}
            >
              Reject Optional
            </button>
            <button
              type="button"
              className="cookie-card__customize"
              onClick={() => setIsCustomizing(true)}
            >
              Customize
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
