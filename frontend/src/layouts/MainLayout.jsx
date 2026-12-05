import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/navbar/Navbar';
import Footer from '../components/footer/Footer';
import Preloader from '../components/loader/Preloader';
import ScrollToTop from '../components/common/ScrollToTop';
import FloatingActions from '../components/common/FloatingActions';
import { initLenis, destroyLenis } from '../animations/smooth-scroll/LenisScroll';

export default function MainLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) initLenis();
    return () => destroyLenis();
  }, []);

  return (
    <>
      <Preloader />
      <ScrollToTop />
      {!isHome && <div className="ambient" aria-hidden="true" />}
      <Navbar />
      <main>
        <Outlet />
      </main>
      {!isHome && <Footer />}
      <FloatingActions />
    </>
  );
}
