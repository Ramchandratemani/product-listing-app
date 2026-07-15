import { useEffect, useState } from 'react';

/**
 * Left-hand filter panel.
 * - Category: radio list fetched from /products/categories
 * - Price: min/max inputs, applied with a small debounce so the list
 *   updates as you type without firing on every keystroke
 * - Brand: multi-select checkboxes derived from the fetched products
 */
export default function FilterSidebar({
  categories,
  category,
  setCategory,
  minPrice,
  maxPrice,
  setPriceRange,
  brandOptions,
  brands,
  toggleBrand,
  clearFilters,
  hasActiveFilters,
  isOpen = false,   // mobile drawer state (ignored on desktop)
  onClose,          // closes the mobile drawer
}) {
  // Local input state so typing feels instant; committed after debounce.
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  // Keep inputs in sync when URL changes externally (e.g. Clear all, Back).
  useEffect(() => setMinInput(minPrice), [minPrice]);
  useEffect(() => setMaxInput(maxPrice), [maxPrice]);

  useEffect(() => {
    const id = setTimeout(() => {
      if (minInput !== minPrice || maxInput !== maxPrice) {
        setPriceRange(minInput, maxInput);
      }
    }, 450);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minInput, maxInput]);

  return (
    <aside
      id="filter-drawer"
      className={`filters ${isOpen ? 'is-open' : ''}`}
      aria-label="Product filters"
    >
      <div className="filters__head">
        <h2>Filters</h2>
        <div className="filters__head-actions">
          {hasActiveFilters && (
            <button className="filters__clear" onClick={clearFilters}>
              Clear all
            </button>
          )}
          {/* Mobile-only close button (hidden on desktop via CSS). */}
          <button
            className="filters__close"
            type="button"
            onClick={onClose}
            aria-label="Close filters"
          >
            ✕
          </button>
        </div>
      </div>

      <section className="filters__group">
        <h3>Category</h3>
        <ul className="filters__list">
          <li>
            <label className="filters__option">
              <input
                type="radio"
                name="category"
                checked={category === ''}
                onChange={() => setCategory('')}
              />
              <span>All categories</span>
            </label>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <label className="filters__option">
                <input
                  type="radio"
                  name="category"
                  checked={category === c.slug}
                  onChange={() => setCategory(c.slug)}
                />
                <span>{c.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="filters__group">
        <h3>Price range</h3>
        <div className="filters__price">
          <input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="Min"
            aria-label="Minimum price"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
          />
          <span className="filters__dash">–</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum price"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
          />
        </div>
      </section>

      <section className="filters__group">
        <h3>Brand</h3>
        {brandOptions.length === 0 ? (
          <p className="filters__empty">No brand data for this selection.</p>
        ) : (
          <ul className="filters__list filters__list--scroll">
            {brandOptions.map((b) => (
              <li key={b}>
                <label className="filters__option">
                  <input
                    type="checkbox"
                    checked={brands.includes(b)}
                    onChange={() => toggleBrand(b)}
                  />
                  <span>{b}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Mobile-only: confirm and return to the grid. Filters have already
          been applied live; this just closes the drawer. */}
      <button className="filters__done btn" type="button" onClick={onClose}>
        Show results
      </button>
    </aside>
  );
}
