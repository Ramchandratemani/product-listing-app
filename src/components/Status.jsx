/** Skeleton grid shown while products load. */
export function LoadingGrid({ count = 8 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div className="card card--skeleton" key={i}>
          <div className="skeleton skeleton--img" />
          <div className="card__body">
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Centered spinner for the detail page. */
export function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="status" role="status">
      <div className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

/** Error state with a retry action. */
export function ErrorState({ message, onRetry }) {
  return (
    <div className="status status--error" role="alert">
      <p className="status__title">Couldn't load products</p>
      <p className="status__detail">{message}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Empty state when filters/search match nothing. */
export function EmptyState({ query, onClear }) {
  return (
    <div className="status">
      <p className="status__title">
        {query ? `No results for “${query}”` : 'No products match these filters'}
      </p>
      <p className="status__detail">
        {query
          ? 'Check the spelling or try a broader search term.'
          : 'Try widening the price range or removing a brand.'}
      </p>
      {onClear && (
        <button className="btn" onClick={onClear}>
          Clear all filters
        </button>
      )}
    </div>
  );
}
