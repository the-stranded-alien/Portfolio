import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { animate, createTimeline, stagger, utils } from 'animejs';
import { useTheme } from '../contexts/ThemeContext';
import { THEMES as COLOR_THEMES, themeIconColor } from '../lib/themes';
import { useTour } from '../contexts/TourContext';
import { SECTIONS } from '../lib/sections';
import { prefersReduced } from '../lib/motion';
import { FONTS, SIZE, TYPE_DEFAULTS, WEIGHTS, loadFonts } from '../lib/typography';
import { getAssetPath } from '../utils/paths';
import { usePopover } from '../lib/usePopover';
import { PromptuaryAppsPopover } from './PromptuaryApps';
import { Close, ExitFullScreen, Eye, FullScreen, Menu, Search, Sliders, THEME_ICONS } from './icons';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function ThemeSwitch({ menu }) {
  const {
    theme, setTheme, fontStyle, setFontStyle, fontWeight, setFontWeight,
    fontSize, setFontSize, highContrast, setHighContrast,
  } = useTheme();
  const { open, setOpen, toggle, close, anchorRef, panelRef } = menu;
  const current = COLOR_THEMES.find((item) => item.id === theme) || COLOR_THEMES[0];
  const customType = fontStyle !== TYPE_DEFAULTS.fontStyle || fontWeight !== TYPE_DEFAULTS.fontWeight || fontSize !== TYPE_DEFAULTS.fontSize;
  const resetType = () => {
    setFontStyle(TYPE_DEFAULTS.fontStyle);
    setFontWeight(TYPE_DEFAULTS.fontWeight);
    setFontSize(TYPE_DEFAULTS.fontSize);
  };

  // The font logos are set in their own typefaces
  useEffect(() => { if (open) loadFonts(); }, [open]);

  return (
    <div ref={anchorRef} className="sm:relative">
      <button
        type="button"
        onClick={toggle}
        className="icon-btn"
        aria-label="View settings: theme, font and text size"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="theme-picker"
        title="View settings"
      >
        <Sliders size={17} />
      </button>
      {open && (
        <div
          ref={panelRef}
          id="theme-picker"
          role="group"
          aria-label="View settings"
          className="scroll-slim absolute inset-x-0 top-full z-[70] mt-2.5 max-h-[min(84vh,720px)] sm:left-auto sm:w-[340px] overflow-y-auto rounded-2xl border-[2.5px] border-line bg-[color:var(--surface)] p-3 text-ink-1 shadow-[7px_7px_0_var(--shadow-ink)]"
        >
          <div className="sticky -top-3 z-10 -mt-3 mb-2.5 flex items-center justify-between border-b-2 border-line/15 bg-[color:var(--surface)] px-1 pb-2 pt-3">
            <span className="mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">View settings</span>
            <span className="flex items-center gap-2.5">
              <span className="text-xs font-extrabold text-accent-ink">{current.label}</span>
              <button
                type="button"
                onClick={close}
                className="grid h-7 w-7 place-items-center rounded-lg border-2 border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)] transition-transform hover:-translate-y-0.5"
                aria-label="Close view settings"
              >
                <Close size={14} />
              </button>
            </span>
          </div>
          {[['Light', false], ['Dark', true]].map(([heading, dark]) => (
            <div key={heading} role="group" aria-label={`${heading} themes`} className="mb-2">
              <p className="mono mb-1 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3" aria-hidden="true">{heading}</p>
              <div className="grid grid-cols-2 gap-1">
                {COLOR_THEMES.filter((item) => item.dark === dark).map((item) => {
                  const ThemeIcon = THEME_ICONS[item.id];
                  const selected = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { setTheme(item.id); setOpen(false); }}
                      aria-pressed={selected}
                      className={`flex min-w-0 items-center gap-2 rounded-xl border-2 p-1.5 text-left text-[12px] font-bold transition-all hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--shadow-ink)] focus-visible:outline-offset-2 ${selected ? 'border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:border-line/30 hover:bg-[color:var(--surface-2)]'}`}
                    >
                      {/* Each tile previews the theme in its own colours */}
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2" style={{ color: themeIconColor(item), background: item.bg, borderColor: item.colors[0] }}>
                        <ThemeIcon size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate leading-tight">{item.label}</span>
                        <span className="mt-1 flex h-1.5 overflow-hidden rounded-full" aria-hidden="true">
                          {item.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mt-3 border-t-2 border-line/15 pt-3">
            <div className="mb-1.5 flex h-6 items-center justify-between px-1">
              <span className="mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Font</span>
              {customType && (
                <button type="button" onClick={resetType} className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent-ink underline underline-offset-2">
                  Reset text
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1" role="group" aria-label="Font">
              {FONTS.map((font) => {
                const selected = fontStyle === font.id;
                const light = font.tint === 'violet' || font.tint === 'magenta';
                return (
                  <button key={font.id} type="button" onClick={() => setFontStyle(font.id)} aria-pressed={selected} aria-label={`${font.label}, ${font.name}`} title={font.name}
                    className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl border-2 px-0.5 py-2 transition-colors ${selected ? 'border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:border-line/30 hover:bg-[color:var(--surface-2)]'}`}>
                    <span aria-hidden="true" className="grid h-9 w-9 place-items-center border-2 border-line text-[17px] leading-none"
                      style={{ fontFamily: font.family, fontWeight: 700, borderRadius: font.shape, background: `var(--${font.tint})`, color: light ? '#fff' : '#120d2b' }}>
                      {font.glyph}
                    </span>
                    <span className="max-w-full truncate text-[11px] leading-tight" style={{ fontFamily: font.family, fontWeight: 650 }}>{font.label}</span>
                  </button>
                );
              })}
            </div>

            <p id="type-weight" className="mono mb-1.5 mt-3 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Weight</p>
            <div className="grid grid-cols-4 overflow-hidden rounded-xl border-2 border-line" role="group" aria-labelledby="type-weight">
              {WEIGHTS.map(({ value, label }, i) => (
                <button key={value} type="button" onClick={() => setFontWeight(value)} aria-pressed={fontWeight === value}
                  className={`flex flex-col items-center gap-0.5 py-1.5 transition-colors focus-visible:-outline-offset-2 ${i ? 'border-l-2 border-line' : ''} ${fontWeight === value ? 'bg-violet text-white' : 'hover:bg-[color:var(--surface-3)]'}`}>
                  <span aria-hidden="true" className="text-[17px] leading-none" style={{ fontWeight: value }}>Aa</span>
                  <span className="text-[10.5px] font-semibold leading-tight">{label}</span>
                </button>
              ))}
            </div>

            <div className="mb-1.5 mt-3 flex items-center justify-between px-1">
              <span className="mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Size</span>
              <span className="mono text-[11px] font-bold" aria-live="polite">{Math.round((fontSize / SIZE.base) * 100)}%</span>
            </div>
            <div className="flex items-center gap-2" role="group" aria-label="Text size">
              <button type="button" onClick={() => setFontSize(fontSize - 1)} disabled={fontSize <= SIZE.min} aria-label="Smaller text"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-line text-[12px] font-extrabold hover:bg-[color:var(--surface-3)] disabled:opacity-40">A</button>
              {/* One bar per size step, rising with the text size */}
              <div className="flex h-9 flex-1 items-end gap-1">
                {Array.from({ length: SIZE.max - SIZE.min + 1 }, (_, i) => SIZE.min + i).map((size, i) => (
                  <button key={size} type="button" onClick={() => setFontSize(size)} aria-pressed={fontSize === size} aria-label={`${Math.round((size / SIZE.base) * 100)}% text size`}
                    className="group/size flex h-full flex-1 items-end">
                    <span className={`w-full rounded-[4px] border-2 transition-colors ${size <= fontSize ? 'border-line bg-violet' : 'border-line opacity-35 group-hover/size:opacity-70'}`} style={{ height: `${34 + i * 11}%` }} />
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setFontSize(fontSize + 1)} disabled={fontSize >= SIZE.max} aria-label="Larger text"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-line text-[19px] font-extrabold hover:bg-[color:var(--surface-3)] disabled:opacity-40">A</button>
            </div>
            <button type="button" onClick={() => setHighContrast((value) => !value)} aria-pressed={highContrast}
              className={`mt-3 flex w-full items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-xs font-extrabold transition-colors ${highContrast ? 'border-line bg-[color:var(--surface-2)] text-accent-ink' : 'border-line/20 hover:border-line/40 hover:bg-[color:var(--surface-2)]'}`}>
              <span className="grid h-7 w-7 place-items-center rounded-lg border border-line/25"><Eye size={15} /></span>
              <span className="flex-1">High contrast</span>
              <span className="mono text-[10px] uppercase tracking-wide text-ink-3">{highContrast ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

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

  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  const initials = (personalData?.name || 'S G').split(' ').map((p) => p[0]).join('');

  return (
    <>
      {/* Blurs the page behind an open menu. Keep it here, not portaled to <body>: the app
          root is an isolated stacking context, so from <body> it would cover the header. */}
      {(promptuaryMenu.open || themeMenu.open) && (
        <div
          aria-hidden="true"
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
            <ThemeSwitch menu={themeMenu} />
            <button onClick={toggleFull} className="icon-btn hidden sm:inline-grid" aria-label={full ? 'Exit full screen' : 'Full screen'} title={full ? 'Exit full screen' : 'Full screen'}>
              {full ? <ExitFullScreen size={17} /> : <FullScreen size={17} />}
            </button>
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
