import { useEffect, useState } from 'react';
import { fetchCategories } from '../api/products';
import { useProductListing } from '../hooks/useProductListing';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import { LoadingGrid, ErrorState, EmptyState } from '../components/Status';

export default function ListingPage() {
  const listing = useProductListing();
  const [categories, setCategories] = useState([]);
  const [catError, setCatError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  // Mobile-only: the sidebar becomes a slide-in drawer under 900px.
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchCategories()
      .then((cats) => !cancelled && setCategories(cats))
      .catch(() => !cancelled && setCatError('Categories unavailable'));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const activeFilterCount =
    (listing.category ? 1 : 0) +
    (listing.minPrice || listing.maxPrice ? 1 : 0) +
    listing.brands.length;

  const hasActiveFilters = activeFilterCount > 0;

  const sidebar = (
    <FilterSidebar
      categories={categories}
      category={listing.category}
      setCategory={listing.setCategory}
      minPrice={listing.minPrice}
      maxPrice={listing.maxPrice}
      setPriceRange={listing.setPriceRange}
      brandOptions={listing.brandOptions}
      brands={listing.brands}
      toggleBrand={listing.toggleBrand}
      clearFilters={listing.clearFilters}
      hasActiveFilters={hasActiveFilters}
      onClose={() => setDrawerOpen(false)}
    />
  );

  return (
    <div className="layout">
      {/* Desktop sidebar */}
      <div className="layout__sidebar">{sidebar}</div>

      {/* Mobile drawer + backdrop */}
      {drawerOpen && (
        <div className="drawer" role="dialog" aria-label="Filters">
          <div className="drawer__backdrop" onClick={() => setDrawerOpen(false)} />
          <div className="drawer__panel">{sidebar}</div>
        </div>
      )}

      <main className="content">
        <div className="content__bar">
          <p className="content__count" aria-live="polite">
            {listing.loading
              ? 'Loading products…'
              : `${listing.totalResults} product${listing.totalResults === 1 ? '' : 's'}` +
                (listing.query ? ` for “${listing.query}”` : '')}
          </p>

          <div className="content__controls">
            {catError && <span className="content__warn">{catError}</span>}
            <label className="content__sort">
              <span>Sort</span>
              <select
                value={listing.sort}
                onChange={(e) => listing.setSort(e.target.value)}
                aria-label="Sort products"
              >
                <option value="">Relevance</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Rating</option>
              </select>
            </label>
            <button className="content__filter-btn" onClick={() => setDrawerOpen(true)}>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>
        </div>

        {listing.loading ? (
          <LoadingGrid />
        ) : listing.error ? (
          <ErrorState
            message={listing.error}
            onRetry={() => {
              setReloadKey((k) => k + 1); // also retries categories if they failed
              listing.retry();
            }}
          />
        ) : listing.products.length === 0 ? (
          <EmptyState query={listing.query} onClear={listing.clearFilters} />
        ) : (
          <>
            <div className="grid">
              {listing.products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <Pagination
              page={listing.page}
              totalPages={listing.totalPages}
              onPageChange={(p) => {
                listing.setPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </main>
    </div>
  );
}
