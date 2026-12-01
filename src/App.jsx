import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import AddedDialog from './components/AddedDialog';
import Toasts from './components/Toasts';
import Home from './pages/Home';
import Search from './pages/Search';
import BookDetail from './pages/BookDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderDone from './pages/OrderDone';
import Wishlist from './pages/Wishlist';
import Bestsellers from './pages/Bestsellers';
import Shipping from './pages/Shipping';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Header />
      <main className="container page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hladat" element={<Search />} />
          <Route path="/kategoria/:catId" element={<Search />} />
          <Route path="/predpredaj" element={<Search preset="predpredaj" />} />
          <Route path="/novinky" element={<Search preset="novinky" />} />
          <Route path="/e-knihy" element={<Search preset="ekniha" />} />
          <Route path="/audioknihy" element={<Search preset="audiokniha" />} />
          <Route path="/rebricek" element={<Bestsellers />} />
          <Route path="/kniha/:id" element={<BookDetail />} />
          <Route path="/kosik" element={<Cart />} />
          <Route path="/pokladna/:step" element={<Checkout />} />
          <Route path="/objednavka-prijata" element={<OrderDone />} />
          <Route path="/odlozene" element={<Wishlist />} />
          <Route path="/doprava-a-postovne" element={<Shipping />} />
          <Route path="/prihlasenie" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <AddedDialog />
      <Toasts />
    </>
  );
}
