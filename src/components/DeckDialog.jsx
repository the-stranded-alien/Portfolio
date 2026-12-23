import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'animejs';
import '../deck.css';
import { useBackground } from '../contexts/BackgroundContext';
import { useTheme } from '../contexts/ThemeContext';
import { bare, deckSlides, SLIDE } from '../lib/deck';
import { paintSlide } from '../lib/deckPaint';
import { prefersReduced } from '../lib/motion';
import { brandsReady } from '../lib/skillIcons';
import { THEMES } from '../lib/themes';
import { FONTS, loadFonts } from '../lib/typography';
import { UI_STYLES } from '../lib/uiStyles';
import DeckSlide from './DeckSlides';
import { Close, Printer } from './icons';

const HEADING = 'mono mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3';
const choice = (on) => `rounded-xl border-2 border-line text-[13px] font-bold transition-colors ${on ? 'bg-violet text-white shadow-[2px_2px_0_var(--shadow-ink)]' : 'hover:bg-[color:var(--surface-2)]'}`;

// A slide on screen, scaled to the room there is
function Scaled({ label, children }) {
  const frame = useRef(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / SLIDE.width));
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, []);
  return (
    <div className="overflow-hidden rounded-lg shadow-[0_2px_10px_rgb(0_0_0/0.35)]">
      <div ref={frame} role="img" aria-label={label} className="relative w-full overflow-hidden" style={{ aspectRatio: `${SLIDE.width} / ${SLIDE.height}` }}>
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }} inert="">{children}</div>
      </div>
    </div>
  );
}

// The portfolio as landscape slides in the look the site is wearing right now
export default function DeckDialog({ data, onClose }) {
  const { theme, setTheme, uiStyle, setUiStyle, fontStyle, fontWeight, highContrast } = useTheme();
  const { background } = useBackground();
  const slides = useMemo(() => deckSlides(data), [data]);
  const [pictures, setPictures] = useState([]);
  const [drawn, setDrawn] = useState(0);
  const [state, setState] = useState('drawing'); // drawing, ready or failed
  const panel = useRef(null);
  const back = useRef(null);
  const closeButton = useRef(null);
  const preview = useRef(null);
  const urls = useRef([]);

  useEffect(() => {
    const prev = document.activeElement;
    const app = document.getElementById('root');
    app.inert = true;
    document.documentElement.style.overflow = 'hidden';
    closeButton.current.focus({ preventScroll: true });
    if (!prefersReduced()) {
      animate(back.current, { opacity: [0, 1], duration: 200, ease: 'outQuad' });
      animate(panel.current, { y: [24, 0], opacity: [0, 1], duration: 420, ease: 'outExpo' });
    }
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      app.inert = false;
      document.documentElement.style.overflow = '';
      urls.current.forEach(URL.revokeObjectURL);
      prev?.focus?.({ preventScroll: true });
    };
  }, []);

  // Draw the pictures again whenever the look changes, once fonts have settled
  // the layout: frosted cards are painted exactly where the real ones sit
  const { pattern, gap, ink } = background;
  useEffect(() => {
    let live = true;
    setState('drawing');
    setDrawn(0);
    const draw = async () => {
      const headline = UI_STYLES.find((s) => s.id === uiStyle).headline;
      await Promise.all([loadFonts(FONTS.filter((f) => [fontStyle, headline].includes(f.id))), brandsReady()]);
      await new Promise((resolve) => { setTimeout(resolve, 60); });
      if (!live) return;
      void preview.current.offsetHeight; // lays out the text, which asks for its fonts
      await document.fonts.ready;
      const dark = THEMES.find((t) => t.id === theme).dark;
      // Logos, in the preview and in the copy that prints
      await Promise.all([...document.querySelectorAll('.deck-logo img')].map((img) => img.decode().catch(() => {})));
      const next = [];
      for (const [i, el] of [...preview.current.querySelectorAll('.deck-slide')].entries()) {
        if (!live) break;
        next.push(await paintSlide(el, i, { uiStyle, dark, contrast: highContrast, background: { pattern, gap, ink } }));
        if (live) setDrawn(i + 1);
      }
      // Wait for the pictures to load too, so printing can't catch them half way
      await Promise.all(next.map((src) => Object.assign(new Image(), { src }).decode()));
      if (!live) { next.forEach(URL.revokeObjectURL); return; }
      const old = urls.current;
      urls.current = next;
      setPictures(next);
      setState('ready');
      setTimeout(() => old.forEach(URL.revokeObjectURL), 1000);
    };
    draw().catch(() => { if (live) setState('failed'); });
    return () => { live = false; };
  }, [theme, uiStyle, fontStyle, fontWeight, highContrast, pattern, gap, ink, slides]);

  const print = () => {
    // Browsers suggest the page title as the file name
    const title = document.title;
    document.title = `${data.personal.name} Portfolio`;
    window.addEventListener('afterprint', () => { document.title = title; }, { once: true });
    window.print();
  };

  const site = { href: data.personal.social.website, label: bare(data.personal.social.website) };
  const slide = (s, i) => <DeckSlide key={s.id} slide={s} index={i} total={slides.length} background={background} picture={pictures[i]} owner={data.personal.name} site={site} />;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6" role="presentation">
        <div ref={back} className="absolute inset-0 bg-[rgba(10,6,25,0.5)] backdrop-blur-[6px]" onClick={onClose} aria-hidden="true" />
        <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="deck-dialog-title"
          className="panel relative flex max-h-full w-full max-w-[1120px] flex-col overflow-hidden rounded-[22px] border-[3px] border-line bg-[color:var(--surface)] shadow-[8px_8px_0_var(--shadow-ink)]">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b-[3px] border-line px-4 py-3 sm:px-5">
            <h2 id="deck-dialog-title" className="text-lg font-extrabold">Portfolio PDF</h2>
            <button ref={closeButton} type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-lg border-2 border-line hover:bg-[color:var(--surface-3)]"><Close size={18} /></button>
          </div>
          <div className="grid min-h-0 gap-5 overflow-y-auto overscroll-contain p-4 sm:p-5 md:grid-cols-[260px_1fr] md:overflow-hidden" data-lenis-prevent>
            <div className="flex flex-col gap-4 md:min-h-0 md:overflow-y-auto md:pb-1 md:pr-1">
              <p className="text-sm text-ink-2">{slides.length} landscape slides in the look you have on right now. Changing it here changes the site too.</p>
              <div role="group" aria-label="Style">
                <p className={HEADING} aria-hidden="true">Style</p>
                <div className="grid grid-cols-2 gap-2">
                  {UI_STYLES.map((s) => <button key={s.id} type="button" aria-pressed={uiStyle === s.id} onClick={() => setUiStyle(s.id)} className={`truncate px-2 py-2 ${choice(uiStyle === s.id)}`}>{s.label}</button>)}
                </div>
              </div>
              <div role="group" aria-label="Theme">
                <p className={HEADING} aria-hidden="true">Theme</p>
                <div className="grid grid-cols-2 gap-2">
                  {THEMES.map((t) => (
                    <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)} className={`flex items-center gap-2 px-2 py-1.5 ${choice(theme === t.id)}`}>
                      <span className="h-4 w-4 shrink-0 rounded-full border-2" style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[2]} 50%)`, borderColor: t.bg }} aria-hidden="true" />
                      <span className="truncate">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-auto space-y-2">
                <button type="button" onClick={print} disabled={state !== 'ready'} className="btn btn-primary w-full justify-center disabled:opacity-60"><Printer size={19} /> {state === 'drawing' ? `Drawing ${drawn} of ${slides.length}` : 'Save as PDF'}</button>
                <p role="status" className="text-xs text-ink-2">{state === 'failed' ? 'The slides could not be drawn. Close this and try again.' : 'Choose “Save as PDF” in the print window.'}</p>
              </div>
            </div>
            <div ref={preview} className="min-w-0 space-y-4 rounded-2xl border-2 border-line bg-[#8d8a99] p-3 md:min-h-0 md:overflow-y-auto" tabIndex={0} aria-label="Slides">
              {slides.map((s, i) => <Scaled key={s.id} label={`Slide ${i + 1}: ${s.tab.name}`}>{slide(s, i)}</Scaled>)}
            </div>
          </div>
        </div>
      </div>
      <style>{`@page { size: ${SLIDE.width}px ${SLIDE.height}px; margin: 0; }`}</style>
      <div data-print className="deck">{slides.map(slide)}</div>
    </>,
    document.body,
  );
}
