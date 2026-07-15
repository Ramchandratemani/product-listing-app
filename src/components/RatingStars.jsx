/**
 * Renders a 5-star rating with partial fill, plus the numeric value.
 */
export default function RatingStars({ rating, showValue = true }) {
  const pct = Math.max(0, Math.min(5, rating)) * 20;
  return (
    <span className="stars" title={`${rating} out of 5`} aria-label={`Rated ${rating} out of 5`}>
      <span className="stars__track" aria-hidden="true">
        ★★★★★
        <span className="stars__fill" style={{ width: `${pct}%` }}>
          ★★★★★
        </span>
      </span>
      {showValue && <span className="stars__value">({Number(rating).toFixed(1)})</span>}
    </span>
  );
}
