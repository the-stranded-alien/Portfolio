import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { animate, createTimeline, stagger, utils } from 'animejs';
import { useTour } from '../contexts/TourContext';
import { SECTIONS } from '../lib/sections';
import { prefersReduced } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { usePopover } from '../lib/usePopover';
import { PromptuaryAppsPopover } from './PromptuaryApps';
import ViewSettings from './ViewSettings';
import { isAppleTouch, useInstallState } from '../lib/install';
import { Close, ExitFullScreen, FullScreen, Menu, Search } from './icons';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export default function Navbar({ personalData, promptuaryApps }) {
  const location = useLocation();
  const { visited } = useTour();
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef(null);
  const links = useRef(null);
  const pill = useRef(null);
  const sheet = useRef(null);
  const promptuaryMenu = usePopover();
  const themeMenu = usePopover();
  const [settingsTab, setSettingsTab] = useState('theme');

  // Entrance
  useEffect(() => {
    if (prefersReduced()) return;
    animate(bar.current, { y: [-120, 0], opacity: [0, 1], duration: 1100, delay: 200, ease: 'outExpo' });
    if (links.current) {
      animate(links.current.querySelectorAll('a'), { y: [-24, 0], opacity: [0, 1], duration: 800, delay: stagger(40, { start: 450 }), ease: 'outExpo' });
    }
  }, []);

  // Active pill slides (and squashes) to the current link
  useLayoutEffect(() => {
    if (!links.current || !pill.current) return undefined;
    const active = links.current.querySelector(`[data-path="${location.pathname}"]`);
    if (!active) {
      utils.set(pill.current, { opacity: 0 });
      return undefined;
    }
    // Set as a CSS variable, not animated, so it follows theme changes
    pill.current.style.backgroundColor = SECTIONS.find((s) => s.path === location.pathname)?.color;
    animate(pill.current, {
      x: active.offsetLeft,
      width: active.offsetWidth,
      opacity: 1,
      scaleY: [0.6, 1],
      duration: prefersReduced() ? 0 : 650,
      ease: 'outElastic(1, .75)',
    });
    // Font, size and weight settings change the link widths
    let first = true;
    const resize = new ResizeObserver(() => {
      if (first) { first = false; return; }
      utils.set(pill.current, { x: active.offsetLeft, width: active.offsetWidth });
    });
    resize.observe(links.current);
    return () => resize.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const onFs = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  // Mobile sheet
  useEffect(() => {
    if (!open || !sheet.current) return undefined;
    document.documentElement.style.overflow = 'hidden';
    const reduce = prefersReduced();
    const tl = createTimeline({ defaults: { ease: 'outExpo', duration: reduce ? 0 : 700 } });
    tl.add(sheet.current, { clipPath: ['circle(0% at 100% 0%)', 'circle(150% at 100% 0%)'], duration: reduce ? 0 : 800, ease: 'inOutQuart' })
      .add(sheet.current.querySelectorAll('[data-item]'), { x: [-80, 0], opacity: [0, 1], delay: stagger(45) }, '-=350');
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      tl.revert();
    };
  }, [open]);

  // On an iPad only the installed app stays full screen, so the button leads there
  const isApp = useInstallState() === 'installed';
  const appleTouch = isAppleTouch(navigator);
  const [appHint, setAppHint] = useState(false);
  useEffect(() => { if (!themeMenu.open) setAppHint(false); }, [themeMenu.open]);
  const toggleFull = () => {
    if (appleTouch) {
      setAppHint(true);
      themeMenu.setOpen(true);
    } else if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };
  const initials = (personalData?.name || 'S G').split(' ').map((p) => p[0]).join('');

  return (
    <>
      {/* Blurs the page behind an open menu. Keep it here, not portaled to <body>: the app
          root is an isolated stacking context, so from <body> it would cover the header. */}
      {(promptuaryMenu.open || themeMenu.open) && (
        <div
          aria-hidden="true"
          // Background settings need a clear view of what they change
          data-clear={themeMenu.open && settingsTab === 'background' ? '' : undefined}
          className="menu-scrim fixed inset-0 z-[45]"
          onClick={() => { promptuaryMenu.setOpen(false); themeMenu.setOpen(false); }}
        />
      )}
      <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-5">
        <nav
          ref={bar}
          aria-label="Main"
          className={`glass glass-liquid mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border-[2.5px] border-line px-3 py-2.5 transition-shadow duration-300 ${
            scrolled ? 'shadow-[6px_6px_0_var(--shadow-ink)]' : 'shadow-[3px_3px_0_var(--shadow-ink)]'
          }`}
        >
          <Link to="/" className="group flex items-center gap-3">
            <span className="sr-only">Home: </span>
            <span aria-hidden="true" className="display grid h-11 w-11 place-items-center rounded-xl border-[2.5px] border-line bg-violet text-lg text-white shadow-[3px_3px_0_var(--shadow-ink)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              {initials}
            </span>
            <span className="sr-only text-[17px] font-extrabold tracking-tight sm:not-sr-only sm:block">{personalData?.name}</span>
          </Link>

          <div ref={links} className="relative hidden items-center xl:flex">
            <div ref={pill} aria-hidden="true" className="absolute left-0 top-0 h-full rounded-lg border-2 border-line opacity-0" style={{ width: 0 }} />
            {SECTIONS.map((s) => {
              const active = location.pathname === s.path;
              return (
                <Link
                  key={s.path}
                  to={s.path}
                  data-path={s.path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative z-10 rounded-lg px-3 py-2 text-[min(0.84375rem,1.1vw)] font-bold transition-colors ${active ? (/violet|magenta/.test(s.color) ? 'text-white' : 'text-[#120d2b]') : 'text-ink-2 hover:text-ink-1'}`}
                >
                  {s.name}
                  {visited.has(s.path) && !active && (
                    <>
                      <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />
                      <span className="sr-only"> (visited)</span>
                    </>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('palette:open'))}
              onPointerEnter={() => window.dispatchEvent(new Event('palette:warm'))}
              onFocus={() => window.dispatchEvent(new Event('palette:warm'))}
              className="icon-btn"
              aria-label="Search the portfolio"
              aria-keyshortcuts="Meta+K Control+K"
              title={`Search (${isMac ? '⌘' : 'Ctrl+'}K)`}
            >
              <Search size={17} />
            </button>
            <div ref={promptuaryMenu.anchorRef} className="relative">
              <button
                type="button"
                onClick={promptuaryMenu.toggle}
                className="icon-btn"
                aria-label="Promptuary apps"
                aria-haspopup="true"
                title="Promptuary apps"
                aria-expanded={promptuaryMenu.open}
              >
                <img src={getAssetPath('/img/promptuary-logo.png')} alt="" width="22" height="22" className="h-[22px] w-[22px] rounded-md object-contain" />
              </button>
              <PromptuaryAppsPopover
                open={promptuaryMenu.open}
                anchorRef={promptuaryMenu.anchorRef}
                panelRef={promptuaryMenu.panelRef}
                apps={promptuaryApps}
                align="right"
                prefer="bottom"
                onClose={promptuaryMenu.close}
              />
            </div>
            <ViewSettings menu={themeMenu} tab={settingsTab} onTab={setSettingsTab} forFullScreen={appHint} />
            {!(appleTouch && isApp) && <button onClick={toggleFull} className="icon-btn hidden sm:inline-grid" aria-label={full ? 'Exit full screen' : 'Full screen'} title={full ? 'Exit full screen' : 'Full screen'}>
              {full ? <ExitFullScreen size={17} /> : <FullScreen size={17} />}
            </button>}
            <button onClick={() => setOpen((o) => !o)} className="icon-btn xl:hidden" aria-label={open ? 'Close menu' : 'Open menu'} title={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
              {open ? <Close size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <div ref={sheet} className="fixed inset-0 z-40 overflow-y-auto bg-violet pt-24 text-white" style={{ clipPath: 'circle(0% at 100% 0%)' }}>
          <ul className="mx-auto flex max-w-xl flex-col gap-1 px-6 pb-10">
            {SECTIONS.map((s) => (
              <li key={s.path} data-item>
                <Link to={s.path} className="group flex items-baseline gap-4 border-b-[3px] border-white/25 py-2.5">
                  <span className="mono text-sm font-bold opacity-70">{s.num}</span>
                  <span className={`display text-[11vw] uppercase leading-none transition-transform duration-300 group-hover:translate-x-3 sm:text-6xl ${location.pathname === s.path ? 'text-amber' : ''}`}>
                    {s.name}
                  </span>
                  {visited.has(s.path) && <span className="ml-auto text-sm font-bold text-amber">✓</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
