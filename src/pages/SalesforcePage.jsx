import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useConsent } from '../context/ConsentContext';
import { useAuth } from '../context/AuthContext';
import {
  getPersonalizationDiagnostics,
  saveCustomBeaconUrl,
  SF_EVENTS,
  trackPersonalizationEvent,
} from '../lib/personalization';
import './SalesforcePage.css';

export default function SalesforcePage() {
  const { analyticsAllowed, openPreferences } = useConsent();
  const { user } = useAuth();
  const [diag, setDiag] = useState(() => getPersonalizationDiagnostics());
  const [beaconInput, setBeaconInput] = useState(() => diag?.beaconUrl || '');
  const [feedback, setFeedback] = useState(null);

  const refreshDiag = () => {
    setDiag(getPersonalizationDiagnostics());
  };

  useEffect(() => {
    const onInteraction = () => refreshDiag();
    window.addEventListener('mm:interaction', onInteraction);
    const timer = window.setInterval(refreshDiag, 1000);
    return () => {
      window.removeEventListener('mm:interaction', onInteraction);
      window.clearInterval(timer);
    };
  }, []);

  const handleSaveBeacon = (e) => {
    e.preventDefault();
    setFeedback(null);
    const res = saveCustomBeaconUrl(beaconInput);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    refreshDiag();
    setFeedback({
      type: 'success',
      text: res.url
        ? 'Salesforce Web SDK URL saved. If Analytics consent is enabled, the beacon is now loading.'
        : 'Custom Salesforce Web SDK URL cleared.',
    });
  };

  const handleSendTestEvent = () => {
    setFeedback(null);
    if (!analyticsAllowed) {
      setFeedback({
        type: 'error',
        text: 'Enable Analytics & Personalization cookies first so tracking is permitted.',
      });
      openPreferences(true);
      return;
    }
    const ok = trackPersonalizationEvent(
      SF_EVENTS.PAGE_VIEW,
      {
        pageType: 'diagnostics_test',
        url: '/salesforce',
        title: 'Salesforce Diagnostics Test',
      },
      user ? { id: user.id, email: user.email } : null
    );
    refreshDiag();
    if (ok) {
      setFeedback({
        type: 'success',
        text: diag?.sdkDetected
          ? 'Test event logged to Console and forwarded to SalesforceInteractions.sendEvent().'
          : 'Test event logged to Console and window.mmDataLayer. Connect your Salesforce Web SDK URL above to send /web/event/ network requests.',
      });
    }
  };

  return (
    <div className="sf-page" data-sf-page-type="salesforce_diagnostics">
      <section className="section section--tight sf-head">
        <div className="container">
          <p className="eyebrow">Salesforce Data Cloud &amp; Personalization</p>
          <h1 className="display-lg">SDK Connector &amp; Event Log</h1>
          <p className="lead">
            Verify cookie consent, attach your Salesforce Web SDK CDN URL (`c360a.min.js` or
            `evergage.min.js`), and inspect live captured interactions.
          </p>
        </div>
      </section>

      <section className="container sf-grid">
        <div className="sf-panel">
          <h2 className="display-md">1. Connection Status</h2>
          <dl className="sf-status-list">
            <div>
              <dt>Analytics &amp; Personalization Consent</dt>
              <dd>
                <span className={`sf-pill ${analyticsAllowed ? 'sf-pill--ok' : 'sf-pill--warn'}`}>
                  {analyticsAllowed ? 'Granted' : 'Not Granted'}
                </span>
                <button
                  type="button"
                  className="auth-link-btn"
                  style={{ marginLeft: '0.75rem' }}
                  onClick={() => openPreferences(true)}
                >
                  Cookie Settings
                </button>
              </dd>
            </div>
            <div>
              <dt>Salesforce Web SDK (`window.SalesforceInteractions`)</dt>
              <dd>
                <span className={`sf-pill ${diag?.sdkDetected ? 'sf-pill--ok' : 'sf-pill--warn'}`}>
                  {diag?.sdkDetected ? 'Loaded & Active' : 'Not Detected on Page'}
                </span>
              </dd>
            </div>
            <div>
              <dt>Pending SDK Queue</dt>
              <dd>{diag?.queuedCount ?? 0} event(s)</dd>
            </div>
          </dl>

          <form onSubmit={handleSaveBeacon} className="sf-form">
            <div className="field">
              <label htmlFor="sf-beacon-url" className="field__label">
                Salesforce Web SDK CDN URL (c360a.min.js / evergage.min.js)
              </label>
              <input
                id="sf-beacon-url"
                type="url"
                value={beaconInput}
                onChange={(e) => setBeaconInput(e.target.value)}
                className="field__input"
                placeholder="https://cdn.c360a.salesforce.com/beacon/c360a/.../scripts/c360a.min.js"
              />
              <span className="field__hint">
                Saved in this browser&apos;s localStorage (or configure `VITE_SALESFORCE_BEACON_URL`
                in Netlify Environment Variables for all visitors).
              </span>
            </div>

            {feedback && (
              <div
                className={`notice ${
                  feedback.type === 'error' ? 'notice--error' : 'notice--success'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="sf-actions">
              <button type="submit" className="btn btn--primary btn--sm">
                Save SDK URL
              </button>
              <button type="button" className="btn btn--outline btn--sm" onClick={handleSendTestEvent}>
                Fire Test Event
              </button>
            </div>
          </form>
        </div>

        <div className="sf-panel">
          <div className="sf-panel__head">
            <h2 className="display-md">
              2. Captured Events ({diag?.capturedEvents?.length || 0})
            </h2>
            <Link to="/shop" className="text-link">
              Browse Shop
            </Link>
          </div>

          {!diag?.capturedEvents?.length ? (
            <p className="sf-empty">
              No events captured yet in this page session. Accept Analytics cookies and browse
              products, add items to your bag, or click &ldquo;Fire Test Event&rdquo;.
            </p>
          ) : (
            <div className="sf-events-list">
              {[...diag.capturedEvents].reverse().map((ev, i) => (
                <article key={`${ev.timestamp}-${i}`} className="sf-event-item">
                  <div className="sf-event-item__top">
                    <strong>{ev.event}</strong>
                    <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <pre className="sf-event-item__json">
                    {JSON.stringify(ev.salesforcePayload, null, 2)}
                  </pre>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
