import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const REMEMBER_EMAIL_KEY = 'mm_remembered_email';

export default function LoginPage() {
  const { signIn, resetPassword, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/account';

  const [email, setEmail] = useState(() => {
    try {
      return window.localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(email));
  const [forgotMode, setForgotMode] = useState(false);

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  const validate = () => {
    const next = {};
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (!forgotMode && !password) {
      next.password = 'Please enter your password.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (forgotMode) {
        const { error } = await resetPassword(email);
        if (error) {
          setFeedback({ type: 'error', text: error.message });
        } else {
          setFeedback({
            type: 'success',
            text: 'If an account matches that address, a password recovery link has been sent to your inbox.',
          });
        }
        return;
      }

      // Note: Only email preference is ever remembered in localStorage — never passwords.
      try {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim().toLowerCase());
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      const { data, error } = await signIn({ email, password });
      if (error) {
        setFeedback({ type: 'error', text: error.message });
      } else if (data?.session) {
        setFeedback({ type: 'success', text: 'Signed in. Returning to your studio account...' });
        navigate(redirectTarget, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split" data-sf-page-type="login">
      <div className="auth-split__media">
        <img
          src="/images/auth-split.jpg"
          alt="Misted glass dome terrarium with lush ferns and volcanic stone"
        />
        <div className="auth-split__media-caption">
          <p>“To tend a small piece of earth is to anchor the rhythm of the day.”</p>
          <span>MOSS &amp; MERIDIAN Conservatory</span>
        </div>
      </div>

      <div className="auth-split__panel">
        <div className="auth-card fade-up">
          <div className="auth-card__logo">
            <BrandLogo variant="dark" />
          </div>

          <h1 className="display-lg auth-card__title">
            {forgotMode ? 'Reset password.' : 'Welcome back.'}
          </h1>
          <p className="lead auth-card__subtitle">
            {forgotMode
              ? 'Enter the email connected to your studio account.'
              : 'Your little world is waiting.'}
          </p>

          {feedback && (
            <div
              className={`notice ${
                feedback.type === 'error' ? 'notice--error' : 'notice--success'
              }`}
              style={{ marginBottom: '1.5rem' }}
              role="alert"
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="field">
              <label htmlFor="login-email" className="field__label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`field__input ${errors.email ? 'field__input--error' : ''}`}
                placeholder="you@example.com"
              />
              {errors.email && <span className="field__error">{errors.email}</span>}
            </div>

            {!forgotMode && (
              <div className="field">
                <label htmlFor="login-password" className="field__label">
                  Password
                </label>
                <div className="password-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`field__input ${errors.password ? 'field__input--error' : ''}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && <span className="field__error">{errors.password}</span>}
              </div>
            )}

            {!forgotMode && (
              <div className="auth-row">
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember my email</span>
                </label>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => {
                    setForgotMode(true);
                    setErrors({});
                    setFeedback(null);
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : forgotMode
                  ? 'Send Recovery Link'
                  : 'Sign In'}
            </button>

            {forgotMode && (
              <button
                type="button"
                className="btn btn--outline btn--full"
                onClick={() => {
                  setForgotMode(false);
                  setErrors({});
                  setFeedback(null);
                }}
              >
                Back to Sign In
              </button>
            )}
          </form>

          <p className="auth-footer-note">
            New to MOSS &amp; MERIDIAN?
            <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
