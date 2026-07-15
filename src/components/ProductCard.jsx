import { Link, useLocation } from 'react-router-dom';
import RatingStars from './RatingStars';

/**
 * A single product tile. The current query string is passed along in
 * navigation state so the detail page's Back button can restore filters.
 */
export default function ProductCard({ product }) {
  const location = useLocation();

  return (
    <Link
      to={`/product/${product.id}`}
      state={{ fromSearch: location.search }}
      className="card"
    >
      <div className="card__media">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
      </div>
      <div className="card__body">
        <h3 className="card__title">{product.title}</h3>
        <div className="card__meta">
          <span className="card__price">${product.price}</span>
          <RatingStars rating={product.rating} />
        </div>
      </div>
    </Link>
  );
}
