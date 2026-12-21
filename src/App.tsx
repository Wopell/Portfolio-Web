import { useLocation, Routes, Route } from 'react-router-dom';
import { Suspense, useEffect, useLayoutEffect } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import CvButton from './components/CvButton';
import LangButton from './components/LangButton';
import Home from './components/Home';
import NotFound from './components/NotFound';
import { WorksStateProvider } from './context/WorksStateContext';
import DevDataToggle from './components/DevDataToggle';
import { WorksPage } from './lib/worksPage';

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
  return (
    // reduced-motion del sistema: motion saca transformaciones y deja fundidos
    <MotionConfig reducedMotion="user">
      <WorksStateProvider>
        <div className="selection:bg-white selection:text-black min-h-screen">
          <ScrollToTop />
          <Navbar />
          <LangButton />
          <CvButton />
          {/* al navegar, la página anterior queda a la vista hasta que la nueva está lista;
              entrando directo a /works se ve el papel liso */}
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Home activeTab="works" />} />
              <Route path="/about" element={<Home activeTab="about" />} />
              <Route path="/works" element={<WorksPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          {import.meta.env.DEV && <DevDataToggle />}
        </div>
      </WorksStateProvider>
    </MotionConfig>
  );
}
