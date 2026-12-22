import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../lib/format';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const primaryImage = product.images?.[0] || product.fallbackImage;

  const handleImgError = (e) => {
    if (product.fallbackImage && e.currentTarget.src !== window.location.origin + product.fallbackImage) {
      e.currentTarget.src = product.fallbackImage;
    }
  };

  return (
    <article
      className="product-card"
      data-sf-product-id={product.id}
      data-sf-product-name={product.name}
      data-sf-category={product.category}
      data-sf-collection={product.collection}
      data-sf-price={product.price}
      data-sf-currency="INR"
      data-sf-availability={product.availability}
      data-sf-url={`/product/${product.id}`}
    >
      <Link
        to={`/product/${product.id}`}
        className="product-card__media media-frame media-frame--hover"
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          onError={handleImgError}
        />
        <div className="product-card__badges">
          {product.isNew && <span className="product-badge product-badge--new">New</span>}
          {product.availability !== 'In Stock' && (
            <span className="product-badge">{product.availability}</span>
          )}
        </div>
      </Link>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">{product.category}</span>
          <span className="product-card__id">{product.id}</span>
        </div>

        <div className="product-card__title-row">
          <h3 className="product-card__title">
            <Link to={`/product/${product.id}`}>{product.name}</Link>
          </h3>
          <span className="product-card__price">{formatINR(product.price)}</span>
        </div>

        <p className="product-card__desc">{product.shortDescription}</p>

        <div className="product-card__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            data-sf-action="add-to-cart"
            data-sf-product-id={product.id}
            data-sf-quantity="1"
            onClick={() => addToCart(product, 1)}
          >
            Add to Bag
          </button>
          <Link to={`/product/${product.id}`} className="text-link">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
