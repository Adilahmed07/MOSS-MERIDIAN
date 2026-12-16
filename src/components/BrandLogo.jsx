import React from 'react';
import { Link } from 'react-router-dom';
import './BrandLogo.css';

export function BrandEmblem({ className = '', size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="17.5" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
      <path d="M20 2.5V37.5" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.35" />
      <path
        d="M20 30C20 21.5 24.5 14.5 31 11C30 19.5 25.5 26 20 30Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M20 30C20 20.5 14.8 13.5 9 10.5C9.8 19.2 14.5 26 20 30Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BrandLogo({ variant = 'dark', size = 'md', to = '/' }) {
  const content = (
    <span className={`brand-logo brand-logo--${variant} brand-logo--${size}`}>
      <BrandEmblem className="brand-logo__emblem" size={size === 'sm' ? 24 : 30} />
      <span className="brand-logo__text">
        <span className="brand-logo__wordmark">MOSS &amp; MERIDIAN</span>
        <span className="brand-logo__sub">Botanical Atelier</span>
      </span>
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} className="brand-logo__link" aria-label="MOSS & MERIDIAN Home">
      {content}
    </Link>
  );
}
