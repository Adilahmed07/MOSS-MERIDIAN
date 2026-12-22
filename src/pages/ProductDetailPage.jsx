import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById, getRelatedProducts } from '../data/products';
import { COLLECTIONS } from '../data/collections';
import { formatINR, formatDate, SHIPPING_THRESHOLD_INR } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useConsent } from '../context/ConsentContext';
import { SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { id } = useParams();
  const product = getProductById(id);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { analyticsAllowed } = useConsent();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!product) return;
    trackPersonalizationEvent(
      SF_EVENTS.PRODUCT_VIEW,
      {
        productId: product.id,
        productName: product.name,
        category: product.category,
        collection: product.collection,
        price: product.price,
        availability: product.availability,
        imageUrl: product.images?.[0] || product.fallbackImage,
        url: `/product/${product.id}`,
      },
      user
        ? {
            id: user.id,
            email: user.email,
            fullName: user.user_metadata?.full_name,
          }
        : null
    );
  }, [product, user, analyticsAllowed]);

  if (!product) {
    return (
      <section className="section container" style={{ textAlign: 'center', paddingBlock: '6rem' }}>
        <p className="eyebrow">Specimen Not Found</p>
        <h1 className="display-lg" style={{ marginTop: '0.75rem', marginBottom: '1.25rem' }}>
          We could not locate that botanical piece.
        </h1>
        <Link to="/shop" className="btn btn--primary">
          Return to Shop
        </Link>
      </section>
    );
  }

  const gallery = product.images?.length ? product.images : [product.fallbackImage];
  const activeImage = gallery[selectedImageIdx] || gallery[0];
  const related = getRelatedProducts(product, 3);
  const collectionObj = COLLECTIONS.find((c) => c.id === product.collection);

  const handleImgError = (e) => {
    if (product.fallbackImage && e.currentTarget.src !== window.location.origin + product.fallbackImage) {
      e.currentTarget.src = product.fallbackImage;
    }
  };

  return (
    <div
      className="product-page"
      data-sf-page-type="product"
      data-sf-product-id={product.id}
      data-sf-product-name={product.name}
      data-sf-category={product.category}
      data-sf-collection={product.collection}
      data-sf-price={product.price}
      data-sf-currency="INR"
      data-sf-availability={product.availability}
      data-sf-url={`/product/${product.id}`}
    >
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/shop">Shop</Link>
          <span>/</span>
          <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>
          <span>/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="pdp-grid">
          {/* Gallery */}
          <div className="pdp-gallery">
            <div className="pdp-gallery__main media-frame">
              <img src={activeImage} alt={`${product.name} — view ${selectedImageIdx + 1}`} onError={handleImgError} />
            </div>

            {gallery.length > 1 && (
              <div className="pdp-gallery__thumbs" role="group" aria-label="Product images">
                {gallery.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    className={`pdp-thumb media-frame ${
                      idx === selectedImageIdx ? 'pdp-thumb--active' : ''
                    }`}
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`Show image ${idx + 1} of ${product.name}`}
                    aria-pressed={idx === selectedImageIdx}
                  >
                    <img src={src} alt={`${product.name} thumbnail ${idx + 1}`} onError={handleImgError} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="pdp-info">
            <div className="pdp-info__top">
              <span className="eyebrow">
                {product.category} · {product.id}
              </span>
              <span className="pdp-availability">{product.availability}</span>
            </div>

            <h1 className="display-lg pdp-title">{product.name}</h1>
            <p className="pdp-price">{formatINR(product.price)}</p>
            <p className="pdp-short">{product.shortDescription}</p>
            <p className="pdp-desc">{product.description}</p>

            {/* Purchase Controls */}
            <div className="pdp-purchase">
              <div className="qty-stepper" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn--primary pdp-add-btn"
                data-sf-action="add-to-cart"
                data-sf-product-id={product.id}
                data-sf-quantity={quantity}
                onClick={() => addToCart(product, quantity)}
              >
                Add to Bag · {formatINR(product.price * quantity)}
              </button>
            </div>

            {collectionObj && (
              <p className="pdp-collection-note">
                Part of{' '}
                <Link to={`/shop?collection=${collectionObj.id}`} className="text-link">
                  {collectionObj.name}
                </Link>
              </p>
            )}

            {/* Specifications Table */}
            <div className="pdp-specs">
              <h2 className="pdp-section-heading">Botanical &amp; Craft Specifications</h2>
              <dl className="specs-list">
                <div>
                  <dt>Dimensions</dt>
                  <dd>{product.dimensions}</dd>
                </div>
                <div>
                  <dt>Vessel</dt>
                  <dd>{product.specs.vessel}</dd>
                </div>
                <div>
                  <dt>Living Flora</dt>
                  <dd>{product.specs.flora}</dd>
                </div>
                <div>
                  <dt>Substrate Strata</dt>
                  <dd>{product.specs.substrate}</dd>
                </div>
                <div>
                  <dt>Light Preference</dt>
                  <dd>{product.specs.light}</dd>
                </div>
                <div>
                  <dt>Watering Rhythm</dt>
                  <dd>{product.specs.watering}</dd>
                </div>
                <div>
                  <dt>Care Level</dt>
                  <dd>{product.specs.careLevel}</dd>
                </div>
              </dl>
            </div>

            {/* Delivery Information */}
            <div className="pdp-delivery">
              <h2 className="pdp-section-heading">Delivery &amp; Acclimatization</h2>
              <p>{product.deliveryNote}</p>
              <p className="pdp-delivery__free">
                Complimentary studio crating &amp; delivery on orders above{' '}
                {formatINR(SHIPPING_THRESHOLD_INR)}.
              </p>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="pdp-reviews section--tight">
          <div className="pdp-reviews__head">
            <div>
              <p className="eyebrow">Collector Reflections</p>
              <h2 className="display-md">Customer Reviews ({product.reviews.length})</h2>
            </div>
          </div>

          <div className="pdp-reviews__list">
            {product.reviews.map((rev) => (
              <article key={rev.id} className="review-card">
                <div className="review-card__head">
                  <div>
                    <p className="review-card__author">{rev.author}</p>
                    <p className="review-card__meta">
                      {rev.city} · {formatDate(rev.date)}
                    </p>
                  </div>
                  <span className="review-card__rating" aria-label={`Rated ${rev.rating} out of 5`}>
                    {rev.rating}.0 / 5
                  </span>
                </div>
                <p className="review-card__body">“{rev.comment}”</p>
              </article>
            ))}
          </div>
        </section>

        {/* Related Products */}
        <section className="section--tight pdp-related">
          <div className="section-head">
            <div>
              <p className="eyebrow">Complementary Worlds</p>
              <h2 className="display-md">You May Also Appreciate</h2>
            </div>
            <Link to="/shop" className="text-link">
              View full catalogue
            </Link>
          </div>
          <div className="pdp-related__grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
