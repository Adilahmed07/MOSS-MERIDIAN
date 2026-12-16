import React from 'react';
import { Link } from 'react-router-dom';
import { COLLECTIONS } from '../data/collections';
import './CollectionsPage.css';

export default function CollectionsPage() {
  return (
    <div className="collections-page" data-sf-page-type="collections">
      <section className="section section--tight">
        <div className="container collections-hero">
          <p className="eyebrow">Curated Botanical Chapters</p>
          <h1 className="display-xl">Collections</h1>
          <p className="lead collections-hero__lead">
            Five distinct approaches to living miniature landscapes—each pairing architectural
            glassware with nursery-propagated flora and mineral strata.
          </p>
        </div>
      </section>

      <section className="container collections-list">
        {COLLECTIONS.map((collection, index) => {
          const isReversed = index % 2 === 1;
          return (
            <article
              key={collection.id}
              className={`collection-banner ${isReversed ? 'collection-banner--reversed' : ''}`}
            >
              <Link
                to={`/shop?collection=${collection.id}`}
                className="collection-banner__media media-frame media-frame--hover"
              >
                <img
                  src={collection.image}
                  alt={collection.name}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </Link>

              <div className="collection-banner__body">
                <div className="collection-banner__meta">
                  <span className="eyebrow">
                    0{index + 1} · {collection.accent}
                  </span>
                  <span className="collection-banner__count">{collection.itemCountLabel}</span>
                </div>
                <h2 className="display-lg">{collection.name}</h2>
                <p className="collection-banner__subtitle">{collection.subtitle}</p>
                <p className="collection-banner__desc">{collection.description}</p>
                <div className="collection-banner__cta">
                  <Link
                    to={`/shop?collection=${collection.id}`}
                    className="btn btn--primary"
                  >
                    Explore {collection.name}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
