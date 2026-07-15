import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

/**
 * Global header: logo, search bar, cart + account icons (per the
 * assessment mockup; the icons are visual placeholders since cart and
 * auth are out of scope).
 *
 * Search writes to the `q` URL param, so it combines with the sidebar
 * filters and survives Back navigation like every other filter:
 *  - On the listing page it applies live (debounced ~400 ms).
 *  - On any other page, submitting navigates back to the listing
 *    with the query applied.
 */
export default function Header() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const urlQuery = searchParams.get('q') || '';
  const [input, setInput] = useState(urlQuery);
  const isListing = location.pathname === '/';
  const skipNextDebounce = useRef(false);

  // Sync the box when the URL changes externally (Back button, clear).
  useEffect(() => {
    skipNextDebounce.current = true;
    setInput(urlQuery);
  }, [urlQuery]);

  // Live search on the listing page, debounced.
  useEffect(() => {
    if (skipNextDebounce.current) {
      skipNextDebounce.current = false;
      return;
    }
    if (!isListing) return;
    const id = setTimeout(() => applyQuery(input), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  function applyQuery(value) {
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('q', value.trim());
    else next.delete('q');
    next.delete('page'); // new search resets pagination
    if (isListing) {
      setSearchParams(next);
    } else {
      navigate(`/?${next.toString()}`);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    applyQuery(input);
  }

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo">
          Shop<span>Lite</span>
        </Link>

        <form className="header__search" role="search" onSubmit={onSubmit}>
          <svg className="header__search-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.4-1.4-5.4-5.4A8 8 0 0 0 10 2zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"
            />
          </svg>
          <input
            type="search"
            placeholder="Search products, brands, categories…"
            aria-label="Search products"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </form>

        <div className="header__actions">
          <button className="header__icon-btn" aria-label="Cart (demo)" title="Cart">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                fill="currentColor"
                d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 2v2h2l3.6 7.6-1.4 2.5A2 2 0 0 0 9 17h11v-2H9.4l1.1-2h6.9a2 2 0 0 0 1.8-1.1L22.7 6a1 1 0 0 0-.9-1.5H6.2L5.3 2H3z"
              />
            </svg>
          </button>
          <button className="header__icon-btn" aria-label="Account (demo)" title="Account">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 12c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
