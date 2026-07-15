# ShopLite — Product Listing & Detail App

An Amazon-style product listing application built for the Leegality Frontend Engineer Assessment, using the public [DummyJSON Products API](https://dummyjson.com/docs/products).

## Features

- **Product grid** with image, title, price, and star rating on each card
- **Global search** in the header — matches product titles, descriptions, brands, categories, and tags; debounced live results on the listing page, and works from any page
- **Combined filters**: category (from the API), min/max price range, and multi-select brands — all work together with search
- **Sorting** by price (low→high / high→low) and rating
- **Client-side pagination** with a compact numbered window; resets automatically when any filter or search changes
- **Product detail page** with an **image gallery** (thumbnail switcher for all images the API provides), description, brand, category, stock, and reviews
- **Filter persistence** — the Back button returns to the exact filtered/searched/paginated view
- **Fully mobile responsive** — filters become a slide-in drawer, the search bar reflows below the logo, and the grid adapts down to small phones
- Loading skeletons, error states with retry, and search-aware empty states

## Setup instructions

Requires Node.js 18+.

```bash
npm install
npm run dev        # starts Vite dev server at http://localhost:5173
```

Production build:

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

## Assumptions made

1. **Combined filtering must be client-side.** DummyJSON has no endpoint that filters by category *and* price *and* brand *and* text at once. The category filter uses the server (`/products/category/{slug}`); search, price, and brand filters are applied on the client over that result set. `limit=0` fetches the full set for a category (the whole catalog is only ~200 items), so counts are always accurate. A `select` parameter keeps the list payload small (id, title, price, rating, thumbnail, brand, category, description, tags).
2. **Pagination is therefore client-side** (a slice equivalent to `limit`/`skip`). API-based `limit`/`skip` would paginate the *unfiltered* list and break combined filtering — the spec explicitly allows client-side filtering where required.
3. **Search is client-side rather than `/products/search`** because the API's search endpoint can't be combined with category/price/brand filtering. Client-side matching keeps every control composable. Every word typed must appear somewhere in the product's title, description, brand, category, or tags.
4. **Brand options depend on the selected category.** Brands are extracted from the currently fetched products, so the brand list always reflects what's actually available. Some DummyJSON items (e.g. groceries) have no `brand`; these show "—" on the detail page and are excluded from brand options.
5. **Category endpoint shape.** DummyJSON currently returns categories as `{ slug, name, url }` objects (older docs show plain strings). The API layer normalizes both shapes.
6. **Price inputs and search are debounced (~400–450 ms)** so the list updates "immediately" as you type without a re-render per keystroke.
7. **Cart and account icons are visual placeholders** per the assessment mockup — cart/auth functionality is out of the assignment's scope.

## Architectural decisions

```
src/
├── api/products.js             # All fetch calls + error handling in one place
├── hooks/useProductListing.js  # Single source of truth for listing state
├── components/                 # Reusable, presentation-focused components
│   ├── Header.jsx              # Logo, global search, cart/account icons
│   ├── FilterSidebar.jsx       # Category / price / brand controls
│   ├── ProductCard.jsx
│   ├── Pagination.jsx
│   ├── RatingStars.jsx
│   └── Status.jsx              # Loading / error / empty states
└── pages/
    ├── ListingPage.jsx         # Layout, sort, mobile filter drawer
    └── DetailPage.jsx          # Gallery, facts, description, reviews
```

- **All filter/search/sort/page state lives in the URL** (`?q=&category=&minPrice=&maxPrice=&brands=&sort=&page=`) via `useSearchParams`. This gives filter persistence on Back navigation for free, plus shareable and refresh-safe filtered views — no global store needed at this size.
- **`useProductListing` hook** encapsulates fetching, combined filtering (memoized), sorting, pagination math, and URL updates. Pages stay thin; components stay dumb and reusable.
- **Any filter or search change resets the page to 1**, per the spec, by deleting the `page` param on updates.
- **Back-navigation with filters:** each product card passes the current query string through router `Link` state; the detail page's Back button links to `/` + that query string (falls back to plain `/` on deep links).
- **Race-condition safety:** every effect uses a `cancelled` flag so a stale response can't overwrite newer state when filters change quickly.
- **Mobile strategy:** below 900px the sidebar unmounts from the flow and renders inside a slide-in drawer (with backdrop, body-scroll lock, and an active-filter count on the trigger button). The same `FilterSidebar` component is reused in both places.
- **No UI library** — plain CSS with a small token system and inline SVG icons, matching the guidance to avoid heavy dependencies.

## Improvements if given more time

- **React Query / SWR** for request caching, deduping, and background refetching
- **Tests**: unit tests for the search/filter/pagination logic in the hook (Vitest + React Testing Library), plus a Playwright happy-path e2e
- Prefetch product detail on card hover; image zoom on the detail gallery
- Price range **slider** in addition to inputs; "applied filter" chips above the grid
- A working **mini-cart** with quantity state (icons are currently placeholders per the mockup)
- Focus trap + Escape-to-close on the mobile filter drawer for a full accessibility pass
- URL-driven infinite scroll as an alternative to numbered pagination
- TypeScript for API response typing
