import { lazy, Suspense, useLayoutEffect, useState } from 'react';
import { usePopover } from '../lib/usePopover';
import { getAssetPath } from '../utils/paths';
import Magnet from './vendor/reactbits/Magnet';
import { ChevronDown, Download, Layers, Printer } from './icons';

const TakeCopy = lazy(() => import('./TakeCopy'));

const ITEM = 'flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[color:var(--surface-3)] focus-visible:bg-[color:var(--surface-3)]';
const Row = ({ Icon, fill, title, text }) => (
  <>
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-line text-[#120d2b]" style={{ background: `var(--${fill})` }}><Icon size={17} /></span>
    <span className="min-w-0"><span className="block text-sm font-extrabold">{title}</span><span className="block text-xs text-ink-2">{text}</span></span>
  </>
);

// Downloads the resume; the arrow beside it has the other ways to take a copy
export default function ResumeButton({ data }) {
  const { open, toggle, close, anchorRef, panelRef } = usePopover();
  const [dialog, setDialog] = useState(null);
  // Opens where there is room: above the button near the bottom of the screen, and never off the side
  const [spot, setSpot] = useState({ up: false, x: 0 });
  useLayoutEffect(() => {
    if (!open) return;
    const button = anchorRef.current.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = panelRef.current;
    const page = document.documentElement.clientWidth;
    setSpot({
      up: window.innerHeight - button.bottom < h + 24 && button.top > h + 100, // 100: the header
      x: Math.min(0, page - 16 - w - button.left),
    });
  }, [open, anchorRef, panelRef]);
  const pdf = getAssetPath(data.resume?.pdfUrl || '/Resume.pdf');
  // close() first: it puts focus on the arrow, where the dialog returns it later
  const show = (id) => { close(); setDialog(id); };
  return (
    <div ref={anchorRef} className="relative">
      <Magnet padding={50} magnetStrength={4} disabled={open}>
        <div className="btn btn-glass btn-split">
          <a href={pdf} download><Download size={20} /> Résumé</a>
          <button type="button" onClick={toggle} aria-expanded={open} aria-controls="copy-menu" aria-label="More ways to take a copy" title={open ? undefined : 'More ways to take a copy'}>
            <ChevronDown size={18} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </Magnet>
      {open && (
        <div ref={panelRef} id="copy-menu" style={{ left: spot.x }} className={`panel absolute z-40 w-[290px] rounded-2xl border-[2.5px] border-line bg-surface p-1.5 text-ink-1 shadow-[5px_5px_0_var(--shadow-ink)] ${spot.up ? 'bottom-full mb-3' : 'top-full mt-3'}`}>
          <a href={pdf} download onClick={close} className={ITEM}><Row Icon={Download} fill="teal" title="Download resume" text="The ready-made PDF, two pages" /></a>
          <button type="button" aria-haspopup="dialog" onClick={() => show('resume')} className={ITEM}><Row Icon={Printer} fill="amber" title="Style and print resume" text="Pick length, colour and font" /></button>
          <button type="button" aria-haspopup="dialog" onClick={() => show('deck')} className={ITEM}><Row Icon={Layers} fill="cyan" title="Portfolio PDF" text="All sections as slides, in your theme" /></button>
        </div>
      )}
      {dialog && <Suspense fallback={null}><TakeCopy data={data} open={dialog} onClose={() => setDialog(null)} /></Suspense>}
    </div>
  );
}
