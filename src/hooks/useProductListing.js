import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchAllProducts, fetchProductsByCategory } from '../api/products';

export const PAGE_SIZE = 12;

/**
 * Owns all listing-page state. Filter state lives in the URL
 * (?q=&category=&minPrice=&maxPrice=&brands=&sort=&page=) so that:
 *   1. Navigating to a product and coming Back restores every filter.
 *   2. Filtered views are shareable / refresh-safe.
 *
 * Data flow:
 *   - category filter   -> server-side (/products/category/{slug})
 *   - search/price/brand -> client-side on the fetched set
 *   - sorting            -> client-side, after filtering
 *   - pagination         -> client-side slice (limit/skip equivalent)
 */
export function useProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || '';
  const brands = useMemo(
    () => (searchParams.get('brands') ? searchParams.get('brands').split(',') : []),
    [searchParams]
  );
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Re-fetch whenever the category changes (server-side filter)
  // or a retry is requested after an error.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const promise = category ? fetchProductsByCategory(category) : fetchAllProducts();

    promise
      .then((data) => {
        if (!cancelled) setAllProducts(data.products || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Something went wrong while loading products.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, refreshKey]);

  // Brand options come from the current category's product set.
  const brandOptions = useMemo(() => {
    const set = new Set();
    allProducts.forEach((p) => p.brand && set.add(p.brand));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [allProducts]);

  // Combined client-side filtering: search + price range + brands
  // (applied on top of the server-side category filter).
  // Search matches title, description, brand, category, and tags —
  // every word typed must appear somewhere in the product's text.
  const filtered = useMemo(() => {
    const min = minPrice !== '' ? Number(minPrice) : -Infinity;
    const max = maxPrice !== '' ? Number(maxPrice) : Infinity;
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    return allProducts.filter((p) => {
      if (p.price < min || p.price > max) return false;
      if (brands.length > 0 && !brands.includes(p.brand)) return false;
      if (terms.length > 0) {
        const haystack = [p.title, p.description, p.brand, p.category, ...(p.tags || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!terms.every((t) => haystack.includes(t))) return false;
      }
      return true;
    });
  }, [allProducts, query, minPrice, maxPrice, brands]);

  // Optional sorting, applied after filtering and before pagination.
  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const copy = [...filtered];
    if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') copy.sort((a, b) => b.rating - a.rating);
    return copy;
  }, [filtered, sort]);

  // Client-side pagination (equivalent of limit/skip).
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  /** Merge new params into the URL. Any filter change resets page to 1. */
  function updateParams(changes, { resetPage = true } = {}) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value == null || (Array.isArray(value) && value.length === 0)) {
        next.delete(key);
      } else {
        next.set(key, Array.isArray(value) ? value.join(',') : String(value));
      }
    });
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: false });
  }

  return {
    // data
    products: pageItems,
    totalResults: sorted.length,
    totalPages,
    loading,
    error,
    brandOptions,
    // current filter values
    query,
    category,
    minPrice,
    maxPrice,
    brands,
    sort,
    page: safePage,
    // actions
    setCategory: (slug) => updateParams({ category: slug, brands: [] }),
    setPriceRange: (min, max) => updateParams({ minPrice: min, maxPrice: max }),
    toggleBrand: (brand) => {
      const next = brands.includes(brand) ? brands.filter((b) => b !== brand) : [...brands, brand];
      updateParams({ brands: next });
    },
    setSort: (value) => updateParams({ sort: value }),
    clearFilters: () => {
      // Keep the search query; clear only sidebar filters.
      const next = new URLSearchParams();
      if (query) next.set('q', query);
      setSearchParams(next, { replace: false });
    },
    setPage: (p) => updateParams({ page: p }, { resetPage: false }),
    retry: () => setRefreshKey((k) => k + 1),
  };
}
