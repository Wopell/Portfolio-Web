import { useLocation, Routes, Route } from 'react-router-dom';
import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { MotionConfig } from 'motion/react';
import DevHome from './components/dev/DevHome';
import NotFound from './components/NotFound';
import { WorksStateProvider } from './context/WorksStateContext';

/* The developer landing (`/`) is what loads first. The motion / 3D portfolio
   (WebGL planet, GSAP scrollytelling) is split into its own chunks and only
   downloads when someone opens /motion, /works or /about. */
const Navbar = lazy(() => import('./components/Navbar'));
const Home = lazy(() => import('./components/Home'));
const WorksPage = lazy(() => import('./components/WorksPage'));
const DevDataToggle = lazy(() => import('./components/DevDataToggle'));

const MOTION_ROUTES = ['/motion', '/works', '/about'];

function ScrollToTop() {
  const { pathname } = useLocation();
  // la app maneja su propio scroll: que el navegador no restaure posiciones
  // viejas al ir Atrás (en la intro eso re-disparaba la navegación a /works)
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);
  // antes del primer pintado de la página nueva (y antes de que la intro mida
  // el scroll): la navbar navega sin subir primero
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isMotion = MOTION_ROUTES.includes(pathname);

  return (
    // reduced-motion del sistema: motion saca transformaciones y deja fundidos
    <MotionConfig reducedMotion="user">
      <WorksStateProvider>
        <div className={isMotion ? 'selection:bg-white selection:text-black bg-black min-h-screen' : 'min-h-screen'}>
          <ScrollToTop />
          <Suspense fallback={<div className={`min-h-screen ${isMotion ? 'bg-black' : 'bg-[#f2efe6]'}`} />}>
            {isMotion && <Navbar />}
            <Routes>
              <Route path="/" element={<DevHome />} />
              <Route path="/motion" element={<Home activeTab="works" />} />
              <Route path="/about" element={<Home activeTab="about" />} />
              <Route path="/works" element={<WorksPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            {import.meta.env.DEV && isMotion && <DevDataToggle />}
          </Suspense>
        </div>
      </WorksStateProvider>
    </MotionConfig>
  );
}
