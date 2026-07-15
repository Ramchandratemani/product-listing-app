const BASE_URL = 'https://dummyjson.com';

/**
 * Small fetch wrapper with consistent error handling.
 */
async function request(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText})`);
  }
  return res.json();
}

/**
 * Fetch every product (limit=0 returns the full list).
 * We fetch once and filter/paginate on the client because DummyJSON
 * has no combined category + price + brand server-side filtering.
 */
export function fetchAllProducts() {
  return request('/products?limit=0&select=id,title,price,rating,thumbnail,brand,category,description,tags');
}

/**
 * Fetch all products belonging to a single category.
 */
export function fetchProductsByCategory(category) {
  return request(
    `/products/category/${encodeURIComponent(category)}?limit=0&select=id,title,price,rating,thumbnail,brand,category,description,tags`
  );
}

/**
 * Fetch the category list. DummyJSON returns objects like
 * { slug, name, url } — older docs show plain strings, so both
 * shapes are normalised to { slug, name }.
 */
export async function fetchCategories() {
  const data = await request('/products/categories');
  return data.map((c) =>
    typeof c === 'string' ? { slug: c, name: prettify(c) } : { slug: c.slug, name: c.name }
  );
}

/**
 * Fetch a single product by id (full detail).
 */
export function fetchProductById(id) {
  return request(`/products/${id}`);
}

function prettify(slug) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
