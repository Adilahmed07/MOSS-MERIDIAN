import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const { signUp, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/account', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const passwordRules = {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /\d/.test(password),
  };

  const validate = () => {
    const next = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      next.email = 'Please enter a valid email address.';
    }
    const cleanPhone = phoneNumber.trim();
    if (!cleanPhone) {
      next.phoneNumber = 'Please enter your phone number for order & SMS updates.';
    } else if (!/^[+\d\s()-]{8,16}$/.test(cleanPhone)) {
      next.phoneNumber = 'Please enter a valid phone number (e.g. +91 98765 43210).';
    }
    if (!passwordRules.minLength || !passwordRules.hasLetter || !passwordRules.hasNumber) {
      next.password = 'Password must be at least 8 characters and include both letters and numbers.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      next.terms = 'Please accept the Terms & Conditions and Privacy Policy to continue.';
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
      const { data, error } = await signUp({ fullName, email, phoneNumber, password });
      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      if (data?.session) {
        setFeedback({
          type: 'success',
          text: 'Your studio account is ready. Redirecting to your account...',
        });
        navigate('/account', { replace: true });
      } else {
        setFeedback({
          type: 'success',
          text: 'Account created. Please check your inbox to confirm your email address, then sign in.',
        });
        setPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split auth-split--register" data-sf-page-type="register">
      <div className="auth-split__panel">
        <div className="auth-card fade-up">
          <div className="auth-card__logo">
            <BrandLogo variant="dark" />
          </div>

          <h1 className="display-lg auth-card__title">Create your own little world.</h1>
          <p className="lead auth-card__subtitle">
            Register to track your botanical commissions, care guides, and studio orders.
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
              <label htmlFor="reg-name" className="field__label">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`field__input ${errors.fullName ? 'field__input--error' : ''}`}
                placeholder="e.g. Ananya Deshmukh"
              />
              {errors.fullName && <span className="field__error">{errors.fullName}</span>}
            </div>

            <div className="field">
              <label htmlFor="reg-email" className="field__label">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`field__input ${errors.email ? 'field__input--error' : ''}`}
                placeholder="you@example.com"
              />
              {errors.email && <span className="field__error">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="reg-phone" className="field__label">
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={`field__input ${errors.phoneNumber ? 'field__input--error' : ''}`}
                placeholder="+91 98765 43210"
              />
              {errors.phoneNumber && <span className="field__error">{errors.phoneNumber}</span>}
            </div>

            <div className="field">
              <label htmlFor="reg-password" className="field__label">
                Password
              </label>
              <div className="password-wrap">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`field__input ${errors.password ? 'field__input--error' : ''}`}
                  placeholder="Minimum 8 characters"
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
              <div className="password-rules">
                <span className={passwordRules.minLength ? 'password-rule--met' : ''}>
                  8+ characters
                </span>
                <span className={passwordRules.hasLetter ? 'password-rule--met' : ''}>
                  1 letter
                </span>
                <span className={passwordRules.hasNumber ? 'password-rule--met' : ''}>
                  1 number
                </span>
              </div>
              {errors.password && <span className="field__error">{errors.password}</span>}
            </div>

            <div className="field">
              <label htmlFor="reg-confirm" className="field__label">
                Confirm Password
              </label>
              <div className="password-wrap">
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`field__input ${errors.confirmPassword ? 'field__input--error' : ''}`}
                  placeholder="Re-enter your password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm((s) => !s)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="field__error">{errors.confirmPassword}</span>
              )}
            </div>

            <div className="field">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" style={{ textDecoration: 'underline' }}>
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" style={{ textDecoration: 'underline' }}>
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.terms && <span className="field__error">{errors.terms}</span>}
            </div>

            <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer-note">
            Already have a MOSS &amp; MERIDIAN account?
            <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>

      <div className="auth-split__media">
        <img
          src="/images/register-split.jpg"
          alt="Sunlit conservatory shelf holding apothecary glass terrariums and trailing vines"
        />
        <div className="auth-split__media-caption">
          <p>“Each vessel arrives rested, balanced, and ready to breathe alongside your home.”</p>
          <span>Handcrafted in Bengaluru</span>
        </div>
      </div>
    </div>
  );
}
