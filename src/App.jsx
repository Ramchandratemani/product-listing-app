import { Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import ListingPage from './pages/ListingPage';
import DetailPage from './pages/DetailPage';

export default function App() {
  return (
    <div className="app">
      <Header />
      <Routes>
        <Route path="/" element={<ListingPage />} />
        <Route path="/product/:id" element={<DetailPage />} />
        <Route
          path="*"
          element={
            <main className="status">
              <p className="status__title">Page not found</p>
              <Link className="btn" to="/">
                Back to products
              </Link>
            </main>
          }
        />
      </Routes>
    </div>
  );
}
