import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { TourProvider, useTour } from './contexts/TourContext';
import Backdrop from './components/Backdrop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Cursor from './components/Cursor';
import ScrollProgress from './components/ScrollProgress';
import Preloader from './components/Preloader';
import Curtain from './components/Curtain';
import ExploreTracker from './components/ExploreTracker';
import NextSection from './components/NextSection';
import ClickSpark from './components/vendor/reactbits/ClickSpark';
import { SECTIONS, sectionIndex } from './lib/sections';
import { prefersReduced, useGlassPointer } from './lib/motion';
import Home from './pages/Home';
import About from './pages/About';
import Work from './pages/Work';
import Education from './pages/Education';
import Skills from './pages/Skills';
import Projects from './pages/Projects';
import Certifications from './pages/Certifications';
import Reading from './pages/Reading';
import Resume from './pages/Resume';
import data from './data/portfolio.json';

function Shell() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const curtain = useRef(null);
  const { markVisited } = useTour();
  useGlassPointer();

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('motion-ok', !prefersReduced());
    // Real lens refraction only where backdrop-filter: url() works (Chromium)
    const chromium = /Chrome\//.test(navigator.userAgent);
    document.documentElement.classList.toggle('liquid', chromium);
  }, []);

  // Route change → curtain wipe → swap page underneath → reveal
  useEffect(() => {
    if (location.pathname === shown.pathname) {
      if (location.key !== shown.key) setShown(location);
      return;
    }
    const swap = () => {
      setShown(location);
      window.scrollTo(0, 0);
    };
    if (prefersReduced() || !curtain.current) return swap();
    const tl = curtain.current.play(SECTIONS[sectionIndex(location.pathname)], swap);
    return () => tl.complete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    markVisited(shown.pathname);
    const s = SECTIONS[sectionIndex(shown.pathname)];
    document.title = s.path === '/' ? 'Sahil Gupta | Senior Forward Deployed AI Engineer' : `${s.name} · Sahil Gupta`;
  }, [shown.pathname, markVisited]);

  return (
    <ClickSpark sparkColor={['#6a1bff', '#ff2d95', '#ffb000', '#00c49a']} sparkCount={10} sparkRadius={34} sparkSize={12} shape="line" className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-amber focus:px-4 focus:py-2 focus:font-bold focus:text-[#120d2b]">
        Skip to content
      </a>
      <Preloader name={data.personal.name} />
      <Curtain ref={curtain} />
      <ScrollProgress />
      <Cursor />
      <Backdrop />
      <div className="relative flex min-h-screen flex-col">
        <Navbar personalData={data.personal} />
        <main id="main" className="relative z-10 flex-1" key={shown.pathname}>
          <Routes location={shown}>
            <Route path="/" element={<Home data={data} />} />
            <Route path="/about" element={<About data={data} />} />
            <Route path="/work" element={<Work data={data} />} />
            <Route path="/education" element={<Education data={data} />} />
            <Route path="/skills" element={<Skills data={data} />} />
            <Route path="/projects" element={<Projects data={data} />} />
            <Route path="/certifications" element={<Certifications data={data} />} />
            <Route path="/reading" element={<Reading data={data} />} />
            <Route path="/resume" element={<Resume data={data} />} />
            <Route path="*" element={<Home data={data} />} />
          </Routes>
          <NextSection />
        </main>
        <Footer key={`footer-${shown.pathname}`} personalData={data.personal} />
      </div>
      <ExploreTracker />
    </ClickSpark>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TourProvider>
        <Router>
          <Shell />
        </Router>
      </TourProvider>
    </ThemeProvider>
  );
}
