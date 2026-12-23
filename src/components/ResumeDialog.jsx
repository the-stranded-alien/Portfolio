import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'animejs';
import { INKS, LAYOUTS, LENGTHS, PAPERS, RESUME_FONTS } from '../lib/resumePrint';
import { loadFonts } from '../lib/typography';
import { prefersReduced } from '../lib/motion';
import { SheetPreview } from './ResumeSheet';
import { Close, Download, Printer } from './icons';

const HEADING = 'mono mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3';
const choice = (on) => `rounded-xl border-2 border-line text-[13px] font-bold transition-colors ${on ? 'bg-violet text-white shadow-[2px_2px_0_var(--shadow-ink)]' : 'hover:bg-[color:var(--surface-2)]'}`;

function Choices({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label}>
      <p className={HEADING} aria-hidden="true">{label}</p>
      <div className="flex gap-2">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)} className={`min-w-0 flex-1 px-2 py-2 ${choice(value === o.id)}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

// Everything about taking a copy of the resume: the ready-made PDF, or a
// one or two page version in a chosen colour, font and layout
export default function ResumeDialog({ data, pdf, options, onChange, fit, onClose }) {
  const panel = useRef(null);
  const back = useRef(null);
  const closeButton = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    const app = document.getElementById('root');
    // The page behind can't be reached by keyboard or screen reader while open
    app.inert = true;
    document.documentElement.style.overflow = 'hidden';
    closeButton.current.focus({ preventScroll: true });
    loadFonts(RESUME_FONTS);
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
      prev?.focus?.({ preventScroll: true });
    };
  }, []);

  const print = () => {
    // Browsers suggest the page title as the file name
    const title = document.title;
    document.title = `${data.personal.name} Resume`;
    window.addEventListener('afterprint', () => { document.title = title; }, { once: true });
    window.print();
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6" role="presentation">
      <div ref={back} className="absolute inset-0 bg-[rgba(10,6,25,0.5)] backdrop-blur-[6px]" onClick={onClose} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="resume-dialog-title"
        className="panel relative flex max-h-full w-full max-w-[980px] flex-col overflow-hidden rounded-[22px] border-[3px] border-line bg-[color:var(--surface)] shadow-[8px_8px_0_var(--shadow-ink)]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-[3px] border-line px-4 py-3 sm:px-5">
          <h2 id="resume-dialog-title" className="text-lg font-extrabold">Take a copy</h2>
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-lg border-2 border-line hover:bg-[color:var(--surface-3)]"><Close size={18} /></button>
        </div>

        <div className="grid min-h-0 gap-5 overflow-y-auto overscroll-contain p-4 sm:p-5 md:grid-cols-[1fr_1.05fr]" data-lenis-prevent>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-line bg-[color:var(--surface-2)] p-3">
              <div>
                <p className="text-sm font-extrabold">Original PDF</p>
                <p className="text-xs text-ink-2">The ready-made file, two pages</p>
              </div>
              <a href={pdf} download className="inline-flex shrink-0 items-center gap-2 rounded-xl border-2 border-line bg-amber px-3 py-2 text-sm font-bold text-[#120d2b] shadow-[2px_2px_0_var(--shadow-ink)]"><Download size={17} /> Download</a>
            </div>

            <h3 className="pt-1 text-sm font-extrabold">Or style your own</h3>
            <Choices label="Length" options={LENGTHS} value={options.length} onChange={(length) => onChange({ length })} />
            <div role="group" aria-label="Colour">
              <p className={HEADING} aria-hidden="true">Colour</p>
              <div className="grid grid-cols-3 gap-2">
                {INKS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={options.ink === o.id} onClick={() => onChange({ ink: o.id })} className={`flex items-center gap-2 px-2 py-1.5 ${choice(options.ink === o.id)}`}>
                    <span className="h-5 w-5 shrink-0 rounded-full border-2 border-white shadow-[0_0_0_1.5px_var(--line)]" style={{ background: o.color }} aria-hidden="true" />
                    <span className="truncate">{o.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Font">
              <p className={HEADING} aria-hidden="true">Font</p>
              <div className="grid grid-cols-3 gap-2">
                {RESUME_FONTS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={options.font === o.id} onClick={() => onChange({ font: o.id })} style={{ fontFamily: o.family }} className={`truncate px-2 py-2 ${choice(options.font === o.id)}`}>{o.label}</button>
                ))}
              </div>
            </div>
            <Choices label="Header" options={LAYOUTS} value={options.layout} onChange={(layout) => onChange({ layout })} />
            <Choices label="Paper" options={PAPERS} value={options.paper} onChange={(paper) => onChange({ paper })} />
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <div className="rounded-2xl border-2 border-line bg-[#8d8a99] p-3">
              {/* One tall page is kept short enough for the button below to stay in view */}
              <div className={`mx-auto ${options.length === 'short' ? 'md:max-w-[calc((100dvh-300px)*0.7)]' : ''}`}>
                <SheetPreview data={data} options={options} fit={fit} />
              </div>
            </div>
            <button type="button" onClick={print} className="btn btn-primary w-full justify-center"><Printer size={19} /> Print or save as PDF</button>
            <p className="text-center text-xs text-ink-2">To save a file, choose “Save as PDF” in the print window.</p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
