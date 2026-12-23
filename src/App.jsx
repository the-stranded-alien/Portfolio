import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { BackgroundProvider } from './contexts/BackgroundContext';
import { TourProvider, useTour } from './contexts/TourContext';
import Backdrop from './components/Backdrop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Cursor from './components/Cursor';
import Tooltip from './components/Tooltip';
import ScrollProgress from './components/ScrollProgress';
import Preloader from './components/Preloader';
import Curtain from './components/Curtain';
import ExploreTracker from './components/ExploreTracker';
import NextSection from './components/NextSection';
import ClickSpark from './components/vendor/reactbits/ClickSpark';
import { THEMES } from './lib/themes';
import { SECTIONS, sectionIndex, isSection, pageTitle } from './lib/sections';
import { prefersReduced, useGlassPointer } from './lib/motion';
import Home from './pages/Home';

// Home ships in the main bundle; every other section is its own chunk,
// prefetched when the browser is idle and awaited behind the route curtain.
const LOADERS = {
  '/about': () => import('./pages/About'),
  '/work': () => import('./pages/Work'),
  '/education': () => import('./pages/Education'),
  '/skills': () => import('./pages/Skills'),
  '/projects': () => import('./pages/Projects'),
  '/certifications': () => import('./pages/Certifications'),
  '/reading': () => import('./pages/Reading'),
  '/resume': () => import('./pages/Resume'),
  '*': () => import('./pages/NotFound'),
};
const loadPage = (path) => (LOADERS[path] || (isSection(path) ? null : LOADERS['*']))?.() ?? Promise.resolve();
const About = lazy(LOADERS['/about']);
const Work = lazy(LOADERS['/work']);
const Education = lazy(LOADERS['/education']);
const Skills = lazy(LOADERS['/skills']);
const Projects = lazy(LOADERS['/projects']);
const Certifications = lazy(LOADERS['/certifications']);
const Reading = lazy(LOADERS['/reading']);
const Resume = lazy(LOADERS['/resume']);
const NotFound = lazy(LOADERS['*']);
const loadPalette = () => import('./components/CommandPalette');
const CommandPalette = lazy(loadPalette);

// Cmd/Ctrl + K (or "/") opens search from anywhere; the navbar button fires the same event.
// The palette's code is fetched on first use (or when the visitor hovers the button).
function PaletteHost() {
  const [open, setOpen] = useState(false);
  const pending = useRef('');
  const mounted = useRef(false);
  useEffect(() => {
    const onKey = (e) => {
      // Keys typed before the palette has mounted go into its search box
      if (open && !mounted.current && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        pending.current += e.key;
        return;
      }
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        pending.current = '';
        setOpen((o) => !o);
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !open) {
        e.preventDefault();
        pending.current = '';
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('palette:open', onOpen);
    window.addEventListener('palette:warm', loadPalette, { once: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('palette:open', onOpen);
      window.removeEventListener('palette:warm', loadPalette);
    };
  }, [open]);
  if (!open) {
    mounted.current = false;
    return null;
  }
  return (
    <Suspense fallback={null}>
      <CommandPalette data={data} initial={pending} onReady={() => (mounted.current = true)} onClose={() => setOpen(false)} />
    </Suspense>
  );
}
import data from './data/portfolio.json';

function Shell() {
  const { theme } = useTheme();
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const curtain = useRef(null);
  const { markVisited } = useTour();
  useGlassPointer();

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('motion-ok', !prefersReduced());
    // Real lens refraction only where backdrop-filter: url() works (Chromium)
    const chromium = /Chrome\//.test(navigator.userAgent) && !/Mobile|Android/.test(navigator.userAgent);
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
    const ready = loadPage(location.pathname);
    if (prefersReduced() || !curtain.current) {
      ready.finally(swap);
      return undefined;
    }
    // Hold the curtain closed until the next section's chunk has arrived
    const tl = curtain.current.play(SECTIONS[sectionIndex(location.pathname)], (timeline) => {
      timeline.pause();
      ready.finally(() => {
        swap();
        requestAnimationFrame(() => timeline.play());
      });
    });
    return () => tl.complete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // Warm the other sections' chunks once the page is idle
  useEffect(() => {
    // Wait until the page has fully loaded so this never competes with first paint,
    // and skip it on data-saver / 2G connections (sections then load on demand)
    const conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return undefined;
    let timer;
    let idleId;
    const warm = () => {
      timer = setTimeout(() => {
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
        idleId = idle(() => [...Object.values(LOADERS), () => import('./components/CommandPalette')].forEach((l) => l()));
      }, 1500);
    };
    if (document.readyState === 'complete') warm();
    else window.addEventListener('load', warm, { once: true });
    return () => {
      window.removeEventListener('load', warm);
      clearTimeout(timer);
      if (idleId) (window.cancelIdleCallback || clearTimeout)(idleId);
    };
  }, []);

  const known = isSection(shown.pathname);
  useEffect(() => {
    document.title = pageTitle(shown.pathname);
    if (!known) return;
    markVisited(shown.pathname);
    const s = SECTIONS[sectionIndex(shown.pathname)];
    document.querySelector('meta[name="description"]')?.setAttribute('content', s.desc);
  }, [shown.pathname, known, markVisited]);

  // bg-bg: this root is an isolated layer, and without its own background the blur
  // behind menus would let the sharp page show through
  return (
    <ClickSpark sparkColor={THEMES.find((t) => t.id === theme).colors} sparkCount={10} sparkRadius={34} sparkSize={12} shape="line" className="min-h-screen bg-bg">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-amber focus:px-4 focus:py-2 focus:font-bold focus:text-[#120d2b]">
        Skip to content
      </a>
      <Preloader name={data.personal.name} />
      <Curtain ref={curtain} />
      <ScrollProgress />
      <Cursor />
      <Tooltip />
      <Backdrop />
      <div className="relative flex min-h-screen flex-col">
        <Navbar personalData={data.personal} promptuaryApps={data.promptuaryApps} />
        <main id="main" className="relative z-10 flex-1" key={shown.pathname}>
          <Suspense fallback={<div className="min-h-screen" />}>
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
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          {known && <NextSection />}
        </main>
        <Footer key={`footer-${shown.pathname}`} personalData={data.personal} />
      </div>
      <ExploreTracker />
      <PaletteHost />
    </ClickSpark>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BackgroundProvider>
        <TourProvider>
          <Router>
            <Shell />
          </Router>
        </TourProvider>
      </BackgroundProvider>
    </ThemeProvider>
  );
}
