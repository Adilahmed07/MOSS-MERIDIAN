import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { COLLECTIONS } from '../data/collections';
import { PRODUCTS } from '../data/products';
import { saveNewsletterSubscriber } from '../lib/localStore';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

const TESTIMONIALS = [
  {
    quote:
      '“The Meridian Dome completely altered the stillness of my studio. Watching morning condensation collect and clear inside the glass feels quietly restorative.”',
    author: 'Aarav Kulkarni',
    location: 'Architect, Bengaluru',
    piece: 'The Meridian Dome',
  },
  {
    quote:
      '“Every detail—from the unbleached linen substrate pouches to the weight of the brass mister—reads like a thoughtful design object rather than a garden product.”',
    author: 'Meera Krishnan',
    location: 'Interior Stylist, Chennai',
    piece: 'Solstice Apothecary Flask',
  },
  {
    quote:
      '“We commissioned three Wardian houses for our library alcove. Six months later, the jewel orchids are thriving in low indirect light without fuss.”',
    author: 'Siddharth & Kavya Kapoor',
    location: 'New Delhi',
    piece: 'Wardian Brass Conservatory',
  },
];

export default function HomePage() {
  const bestsellers = PRODUCTS.filter((p) => p.isBestseller).slice(0, 4);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterNotice, setNewsletterNotice] = useState(null);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsletterNotice({
        type: 'error',
        text: 'Please enter a valid email address to join our studio journal.',
      });
      return;
    }
    saveNewsletterSubscriber(cleaned);
    setNewsletterNotice({
      type: 'success',
      text: 'Welcome to the journal. Expect seasonal ecosystem notes and private atelier releases.',
    });
    setNewsletterEmail('');
  };

  return (
    <div className="home-page" data-sf-page-type="home">
      {/* Editorial Asymmetric Hero */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content fade-up">
            <p className="eyebrow">MOSS &amp; MERIDIAN · A little world of your own</p>
            <h1 className="display-xl hero__title">
              Bring a little <em>wilderness</em> home.
            </h1>
            <p className="lead hero__subtitle">
              Discover handcrafted miniature ecosystems designed to bring nature closer to your
              everyday life.
            </p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn--primary">
                Explore the collection
              </Link>
              <Link to="/about" className="text-link">
                Discover our story
              </Link>
            </div>
            <div className="hero__notes">
              <div>
                <span className="hero__note-num">14</span>
                <span className="hero__note-label">Living Botanical Editions</span>
              </div>
              <div>
                <span className="hero__note-num">100%</span>
                <span className="hero__note-label">Peat-Free Studio Substrates</span>
              </div>
              <div>
                <span className="hero__note-num">6–8 wk</span>
                <span className="hero__note-label">Self-Cycling Moisture Rhythm</span>
              </div>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero__image-wrap media-frame">
              <img
                src="/images/hero-terrarium.jpg"
                alt="Handcrafted clear glass dome terrarium filled with cushion moss and delicate maidenhair ferns on a warm travertine plinth"
              />
            </div>
            <p className="hero__caption">
              Plate 01 — The Meridian Dome in morning daylight, Bengaluru Studio
            </p>
          </div>
        </div>
      </section>

      {/* Featured Collections — Asymmetric Composition */}
      <section className="section section--linen">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Curated Worlds</p>
              <h2 className="display-lg">Featured Collections</h2>
            </div>
            <Link to="/collections" className="text-link">
              View all collections
            </Link>
          </div>

          <div className="collections-mosaic">
            {COLLECTIONS.map((col, idx) => (
              <Link
                key={col.id}
                to={`/shop?collection=${col.id}`}
                className={`collection-tile ${
                  idx === 0 ? 'collection-tile--featured' : ''
                }`}
              >
                <div className="collection-tile__media media-frame media-frame--hover">
                  <img
                    src={col.image}
                    alt={`${col.name} — ${col.subtitle}`}
                    loading="lazy"
                  />
                </div>
                <div className="collection-tile__info">
                  <span className="eyebrow">{col.accent}</span>
                  <h3 className="collection-tile__title">{col.name}</h3>
                  <p className="collection-tile__sub">{col.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bestselling Terrariums */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Studio Signatures</p>
              <h2 className="display-lg">Bestselling Terrariums</h2>
            </div>
            <Link to="/shop" className="text-link">
              Shop the full catalogue
            </Link>
          </div>

          <div className="product-grid">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Brand Story Split */}
      <section className="section section--linen">
        <div className="container story-split">
          <div className="story-split__media media-frame">
            <img
              src="/images/about-atelier.jpg"
              alt="Botanical artisan placing cushion moss with fine brass tweezers inside a hand-blown glass dome"
              loading="lazy"
            />
          </div>
          <div className="story-split__content">
            <p className="eyebrow">The Atelier Philosophy</p>
            <h2 className="display-lg">
              Architecture in glass, <em>choreographed</em> with living moss.
            </h2>
            <p className="lead">
              Each Moss &amp; Meridian vessel begins as an inquiry into stillness. We layer volcanic
              scoria, activated bamboo charcoal, and ethically propagated forest mosses by hand—so
              water rises as mist, condenses along crystal glass, and returns to the roots in quiet
              perpetuity.
            </p>
            <p className="story-split__detail">
              Every composition is rested in our conservatory for fourteen days before dispatch,
              ensuring ecological equilibrium before it enters your home.
            </p>
            <div>
              <Link to="/about" className="btn btn--outline">
                Read Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Lifestyle Photography Interlude */}
      <section className="lifestyle-banner">
        <img
          src="/images/lifestyle-sanctuary.jpg"
          alt="Sunlit Japandi living room with oak shelves showcasing three glass terrarium ecosystems"
          className="lifestyle-banner__img"
          loading="lazy"
        />
        <div className="lifestyle-banner__overlay">
          <div className="container lifestyle-banner__inner">
            <p className="eyebrow eyebrow--light">Interior Sanctuaries</p>
            <h2 className="display-lg lifestyle-banner__title">
              “A quiet landscape that breathes beside your daily rituals.”
            </h2>
            <Link to="/shop?category=Miniature%20Forests" className="btn btn--ivory">
              Explore Miniature Forests
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose MOSS & MERIDIAN */}
      <section className="section section--forest">
        <div className="container">
          <div className="section-head section-head--light">
            <div>
              <p className="eyebrow eyebrow--light">Craft &amp; Provenance</p>
              <h2 className="display-lg">Why Choose MOSS &amp; MERIDIAN</h2>
            </div>
          </div>

          <div className="pillars-grid">
            <div className="pillar">
              <span className="pillar__num">01</span>
              <h3 className="pillar__title">Nursery-Propagated Flora</h3>
              <p className="pillar__desc">
                Never wild-harvested. Our mosses, jewel orchids, and ferns are cultivated in small
                shaded greenhouses for resilient indoor adaptation.
              </p>
            </div>
            <div className="pillar">
              <span className="pillar__num">02</span>
              <h3 className="pillar__title">Optical Hand-Blown Glass</h3>
              <p className="pillar__desc">
                Lead-free borosilicate domes and recycled laboratory flasks chosen for crystalline
                light transmission and refined silhouette.
              </p>
            </div>
            <div className="pillar">
              <span className="pillar__num">03</span>
              <h3 className="pillar__title">Living Soil Architecture</h3>
              <p className="pillar__desc">
                Custom peat-free mineral strata blended with volcanic pumice, pine bark, and
                bamboo charcoal prevent stagnation for years.
              </p>
            </div>
            <div className="pillar">
              <span className="pillar__num">04</span>
              <h3 className="pillar__title">Protected Botanical Transit</h3>
              <p className="pillar__desc">
                Delivered upright across India in custom moisture-balanced timber and linen crating,
                backed by our 30-day acclimatization support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Collector Notes</p>
              <h2 className="display-lg">Lived-In Calm</h2>
            </div>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((item) => (
              <blockquote key={item.author} className="testimonial">
                <p className="testimonial__quote">{item.quote}</p>
                <footer className="testimonial__footer">
                  <span className="testimonial__author">{item.author}</span>
                  <span className="testimonial__meta">
                    {item.location} · {item.piece}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="section section--linen">
        <div className="container newsletter-band">
          <div className="newsletter-band__copy">
            <p className="eyebrow">Seasonal Correspondence</p>
            <h2 className="display-md">Receive quiet notes from the conservatory.</h2>
            <p className="lead">
              Monthly care essays, limited Wardian releases, and studio workshop invitations—never
              noisy promotions.
            </p>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="newsletter-band__form" noValidate>
            <label htmlFor="home-newsletter" className="sr-only">
              Email address
            </label>
            <input
              id="home-newsletter"
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="field__input"
            />
            <button type="submit" className="btn btn--primary">
              Subscribe
            </button>
            {newsletterNotice && (
              <p
                className={`newsletter-band__msg notice ${
                  newsletterNotice.type === 'error' ? 'notice--error' : 'notice--success'
                }`}
              >
                {newsletterNotice.text}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
