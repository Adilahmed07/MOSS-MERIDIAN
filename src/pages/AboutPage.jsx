import React from 'react';
import { Link } from 'react-router-dom';
import './AboutPage.css';

export default function AboutPage() {
  return (
    <div className="about-page" data-sf-page-type="about">
      {/* Editorial Header */}
      <section className="section section--tight">
        <div className="container about-intro">
          <p className="eyebrow">Our Story · Bengaluru Botanical Studio</p>
          <h1 className="display-xl about-intro__title">
            Nature doesn&apos;t need a <em>destination.</em>
          </h1>
          <p className="lead about-intro__lead">
            Founded with a single hand-blown bell jar and an affection for monsoon moss, MOSS &amp;
            MERIDIAN designs self-sustaining botanical worlds for thoughtful interiors.
          </p>
        </div>

        <div className="container about-hero-image media-frame">
          <img
            src="/images/lifestyle-sanctuary.jpg"
            alt="Sunlit interior shelf displaying glass terrarium landscapes"
          />
        </div>
      </section>

      {/* Brand Philosophy */}
      <section className="section">
        <div className="container about-grid">
          <div className="about-grid__aside">
            <p className="eyebrow">01 / Philosophy</p>
            <h2 className="display-md">Slowness enclosed in glass.</h2>
          </div>
          <div className="about-grid__main">
            <p className="lead">
              In dense cities, wilderness often becomes something we schedule flights to visit. We
              wanted to restore the quiet encounter with living earth inside everyday rooms—beside
              morning tea, an architect&apos;s drafting desk, or a shaded reading chair.
            </p>
            <p>
              Every terrarium we assemble is a small study in biological reciprocity. Moisture
              evaporates from cushion moss, condenses on cool optical glass, and glides gently back
              into volcanic grit—sustaining delicate woodland flora with minimal intervention.
            </p>
          </div>
        </div>
      </section>

      {/* Why Miniature Ecosystems */}
      <section className="section section--linen">
        <div className="container about-split">
          <div className="media-frame about-split__img">
            <img
              src="/images/col-moss-stone.jpg"
              alt="Open shallow moss and basalt stone arrangement on warm travertine"
              loading="lazy"
            />
          </div>
          <div className="about-split__text">
            <p className="eyebrow">02 / Why Miniature Ecosystems</p>
            <h2 className="display-lg">Living sculpture with its own weather.</h2>
            <p>
              Unlike cut bouquets that fade within a week, a balanced terrarium deepens in character
              over years. Fern fronds unfurl toward window light, moss thickens across basalt
              ridges, and the vessel reflects the rhythm of the seasons outside.
            </p>
            <p>
              Each ecosystem teaches attentive observation without demanding constant upkeep—making
              it equally suited to seasoned collectors and first-time stewards.
            </p>
          </div>
        </div>
      </section>

      {/* Our Design Process */}
      <section className="section" id="process">
        <div className="container about-split about-split--reverse">
          <div className="media-frame about-split__img">
            <img
              src="/images/about-atelier.jpg"
              alt="Artisan hands sculpting cushion moss inside a clear glass dome with brass tweezers"
              loading="lazy"
            />
          </div>
          <div className="about-split__text">
            <p className="eyebrow">03 / Our Design Process</p>
            <h2 className="display-lg">Fourteen days of quiet observation.</h2>
            <ol className="process-steps">
              <li>
                <strong>Mineral Foundations</strong> — We wash river pebbles, layer porous
                volcanic scoria, and add activated bamboo charcoal for long-term microbial clarity.
              </li>
              <li>
                <strong>Topographic Composition</strong> — Stones, driftwood, and peat-free organic
                humus are contoured with fine brass tools to create natural drainage slopes.
              </li>
              <li>
                <strong>Botanical Placement</strong> — Shade-grown Leucobryum moss, ferns, and
                jewel orchids are anchored by hand and misted with rainwater.
              </li>
              <li>
                <strong>Conservatory Rest</strong> — Finished ecosystems remain under studio light
                for two weeks to verify condensation balance before shipping.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Sustainability Approach */}
      <section className="section section--forest">
        <div className="container about-sustainability">
          <div className="about-sustainability__intro">
            <p className="eyebrow eyebrow--light">04 / Sustainability</p>
            <h2 className="display-lg">Stewardship beyond the glass.</h2>
            <p className="lead" style={{ color: 'rgba(246, 243, 236, 0.82)' }}>
              A botanical brand cannot honour nature inside a dome while depleting wild habitats
              outside it.
            </p>
          </div>

          <div className="sustainability-list">
            <div className="sustainability-item">
              <h3>Zero Wild Harvesting</h3>
              <p>
                All mosses, ferns, and miniature ficus are propagated cleanly inside partner
                nurseries—never stripped from wild forest floors.
              </p>
            </div>
            <div className="sustainability-item">
              <h3>Peat-Free Substrates</h3>
              <p>
                We formulate our soils from aged coconut coir, pine bark, leaf mould, and volcanic
                pumice to protect fragile peatland carbon sinks.
              </p>
            </div>
            <div className="sustainability-item">
              <h3>Plastic-Free Crating</h3>
              <p>
                Our parcels ship in recycled corrugated timber collars, wood-wool cushioning, and
                unbleached cotton wraps—zero bubble wrap or polystyrene foam.
              </p>
            </div>
          </div>

          <div className="about-sustainability__cta">
            <Link to="/shop" className="btn btn--ivory">
              Explore Our Ecosystems
            </Link>
            <Link to="/collections" className="text-link text-link--light">
              Browse Collections
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
