import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PRODUCTS, PRODUCT_CATEGORIES } from '../data/products';
import { COLLECTIONS } from '../data/collections';
import { useAuth } from '../context/AuthContext';
import { useConsent } from '../context/ConsentContext';
import { SF_EVENTS, trackPersonalizationEvent } from '../lib/personalization';
import ProductCard from '../components/ProductCard';
import './ShopPage.css';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-3500', label: 'Under ₹3,500', min: 0, max: 3499 },
  { id: '3500-6500', label: '₹3,500 – ₹6,500', min: 3500, max: 6500 },
  { id: 'above-6500', label: 'Above ₹6,500', min: 6501, max: Infinity },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { analyticsAllowed } = useConsent();

  const initialCategory = searchParams.get('category') || 'All';
  const initialCollection = searchParams.get('collection') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [category, setCategory] = useState(
    PRODUCT_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [collectionFilter, setCollectionFilter] = useState(initialCollection);
  const [priceRange, setPriceRange] = useState('all');
  const [spotlight, setSpotlight] = useState('all'); // 'all' | 'popular' | 'new'
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramCol = searchParams.get('collection');
    const paramQ = searchParams.get('q');

    setCategory(paramCat && PRODUCT_CATEGORIES.includes(paramCat) ? paramCat : 'All');
    setCollectionFilter(paramCol || 'all');
    setSearchQuery(paramQ || '');
  }, [searchParams]);

  const updateUrlFilters = (nextCategory, nextCollection, nextQuery) => {
    const next = new URLSearchParams();
    if (nextCategory && nextCategory !== 'All') next.set('category', nextCategory);
    if (nextCollection && nextCollection !== 'all') next.set('collection', nextCollection);
    if (nextQuery && nextQuery.trim()) next.set('q', nextQuery.trim());
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    updateUrlFilters(cat, collectionFilter, searchQuery);
  };

  const handleCollectionChange = (colId) => {
    setCollectionFilter(colId);
    updateUrlFilters(category, colId, searchQuery);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    updateUrlFilters(category, collectionFilter, val);
  };

  const clearAllFilters = () => {
    setCategory('All');
    setCollectionFilter('all');
    setPriceRange('all');
    setSpotlight('all');
    setSortBy('featured');
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const activeCollectionObj = COLLECTIONS.find((c) => c.id === collectionFilter);

  const filteredProducts = useMemo(() => {
    const rangeObj = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (collectionFilter !== 'all' && item.collection !== collectionFilter) return false;
      if (item.price < rangeObj.min || item.price > rangeObj.max) return false;
      if (spotlight === 'new' && !item.isNew) return false;
      if (spotlight === 'popular' && item.popularity < 90) return false;
      if (q) {
        const hay = `${item.name} ${item.category} ${item.shortDescription} ${item.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      sorted.sort((a, b) => b.popularity - a.popularity);
    }
    return sorted;
  }, [category, collectionFilter, priceRange, spotlight, sortBy, searchQuery]);

  const hasActiveFilters =
    category !== 'All' ||
    collectionFilter !== 'all' ||
    priceRange !== 'all' ||
    spotlight !== 'all' ||
    Boolean(searchQuery.trim());

  useEffect(() => {
    trackPersonalizationEvent(
      SF_EVENTS.CATEGORY_VIEW,
      {
        category: category !== 'All' ? category : 'All Products',
        collection: collectionFilter !== 'all' ? collectionFilter : undefined,
        searchQuery: searchQuery.trim() || undefined,
      },
      user ? { id: user.id, email: user.email } : null
    );
  }, [category, collectionFilter, searchQuery, user, analyticsAllowed]);

  return (
    <div
      className="shop-page"
      data-sf-page-type="category"
      data-sf-category={category}
      data-sf-collection={collectionFilter}
    >
      <section className="shop-header section--tight">
        <div className="container">
          <p className="eyebrow">
            {activeCollectionObj ? `Collection · ${activeCollectionObj.subtitle}` : 'Botanical Catalogue'}
          </p>
          <h1 className="display-xl">
            {activeCollectionObj ? activeCollectionObj.name : 'All Living Objects'}
          </h1>
          <p className="lead shop-header__lead">
            {activeCollectionObj
              ? activeCollectionObj.description
              : 'Hand-assembled terrariums, moss basins, DIY ecosystem studios, and solid brass care instruments crafted in small batches.'}
          </p>
        </div>
      </section>

      <section className="container shop-workspace">
        {/* Category & Collection Filter Bar */}
        <div className="shop-categories" role="tablist" aria-label="Product Categories">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`cat-pill ${category === cat ? 'cat-pill--active' : ''}`}
              onClick={() => handleCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Refinement & Sorting Toolbar */}
        <div className="shop-toolbar">
          <div className="shop-toolbar__filters">
            <div className="shop-control">
              <label htmlFor="shop-search" className="shop-control__label">
                Search
              </label>
              <input
                id="shop-search"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Name, flora, or ID..."
                className="shop-control__input"
              />
            </div>

            <div className="shop-control">
              <label htmlFor="shop-collection" className="shop-control__label">
                Collection
              </label>
              <select
                id="shop-collection"
                value={collectionFilter}
                onChange={(e) => handleCollectionChange(e.target.value)}
                className="shop-control__select"
              >
                <option value="all">All Collections</option>
                {COLLECTIONS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-control">
              <label htmlFor="shop-price" className="shop-control__label">
                Price Range
              </label>
              <select
                id="shop-price"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="shop-control__select"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-control">
              <label htmlFor="shop-spotlight" className="shop-control__label">
                Highlight
              </label>
              <select
                id="shop-spotlight"
                value={spotlight}
                onChange={(e) => setSpotlight(e.target.value)}
                className="shop-control__select"
              >
                <option value="all">All Editions</option>
                <option value="popular">Most Popular</option>
                <option value="new">New Arrivals</option>
              </select>
            </div>
          </div>

          <div className="shop-toolbar__sort">
            <span className="shop-count">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'edition' : 'editions'}
            </span>
            <div className="shop-control">
              <label htmlFor="shop-sort" className="shop-control__label">
                Sort By
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="shop-control__select"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="shop-active-bar">
            <button type="button" className="text-link" onClick={clearAllFilters}>
              Reset all filters
            </button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="shop-empty">
            <h2 className="display-md">No botanical pieces match those filters.</h2>
            <p className="lead">
              Try widening your price bracket or resetting active collection filters.
            </p>
            <button type="button" className="btn btn--primary" onClick={clearAllFilters}>
              Show All {PRODUCTS.length} Editions
            </button>
          </div>
        ) : (
          <div className="shop-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
