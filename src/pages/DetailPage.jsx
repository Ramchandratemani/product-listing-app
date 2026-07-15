import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { fetchProductById } from '../api/products';
import RatingStars from '../components/RatingStars';
import { LoadingSpinner, ErrorState } from '../components/Status';

export default function DetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  // Index of the currently shown image in the product's gallery.
  const [activeImage, setActiveImage] = useState(0);

  // The listing's query string travels here via Link state, so Back
  // returns to the exact filtered view. Falls back to "/" on deep links.
  const backTo = `/${location.state?.fromSearch || ''}`;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setActiveImage(0); // reset gallery when navigating between products
    fetchProductById(id)
      .then((p) => !cancelled && setProduct(p))
      .catch((e) => !cancelled && setError(e.message || 'Failed to load product.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, retryKey]);

  return (
    <main className="detail">
      <Link to={backTo} className="btn btn--ghost detail__back">
        ← Back to products
      </Link>

      {loading ? (
        <LoadingSpinner label="Loading product…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setRetryKey((k) => k + 1)} />
      ) : (
        <article className="detail__panel">
          {(() => {
            // DummyJSON provides an `images` array per product; fall back
            // to the thumbnail if it's ever missing.
            const images = product.images?.length ? product.images : [product.thumbnail];
            return (
              <div className="detail__gallery">
                <div className="detail__media">
                  <img src={images[activeImage] || images[0]} alt={product.title} />
                </div>
                {images.length > 1 && (
                  <div className="detail__thumbs" role="group" aria-label="Product images">
                    {images.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        className={`detail__thumb ${i === activeImage ? 'is-active' : ''}`}
                        aria-label={`View image ${i + 1} of ${images.length}`}
                        aria-pressed={i === activeImage}
                        onClick={() => setActiveImage(i)}
                      >
                        <img src={src} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="detail__info">
            <p className="detail__category">{product.category}</p>
            <h1 className="detail__title">{product.title}</h1>

            <div className="detail__pricing">
              <span className="detail__price">${product.price}</span>
              <RatingStars rating={product.rating} />
            </div>

            <dl className="detail__facts">
              <div>
                <dt>Brand</dt>
                <dd>{product.brand || '—'}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{product.category}</dd>
              </div>
              {product.stock != null && (
                <div>
                  <dt>Stock</dt>
                  <dd>{product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</dd>
                </div>
              )}
            </dl>

            <section className="detail__section">
              <h2>Description</h2>
              <p>{product.description}</p>
            </section>

            {product.reviews?.length > 0 && (
              <section className="detail__section">
                <h2>Reviews</h2>
                <ul className="reviews">
                  {product.reviews.map((r, i) => (
                    <li key={i} className="reviews__item">
                      <div className="reviews__head">
                        <strong>{r.reviewerName}</strong>
                        <RatingStars rating={r.rating} />
                      </div>
                      <p>{r.comment}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>
      )}
    </main>
  );
}
