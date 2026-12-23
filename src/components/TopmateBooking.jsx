import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'animejs';
import { prefersReduced } from '../lib/motion';
import { ArrowRight, Calendar, Close } from './icons';

// Topmate's own embed page. Their normal profile page refuses to be framed;
// this one is made for it. The iframe only exists while the popup is open.
const EMBED = (user) => `https://topmate.io/embed/profile/${user}`;

export default function TopmateBooking({ user, profileUrl, onClose }) {
  const panel = useRef(null);
  const back = useRef(null);
  const closeBtn = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const prev = document.activeElement;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    if (!prefersReduced()) {
      animate(back.current, { opacity: [0, 1], duration: 250, ease: 'outQuad' });
      animate(panel.current, { y: [60, 0], scale: [0.96, 1], opacity: [0, 1], duration: 550, ease: 'outBack(1.4)' });
    }
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      prev?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-2 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="tm-title">
      <div ref={back} className="absolute inset-0 bg-[rgba(10,6,25,0.55)] backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        className="panel relative flex h-[88vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[24px] border-[3px] border-line bg-[color:var(--surface)] shadow-[10px_10px_0_var(--shadow-ink)]"
      >
        <div className="flex flex-none items-center justify-between gap-3 border-b-[3px] border-line bg-amber px-4 py-3 text-[#120d2b] sm:px-5">
          <h2 id="tm-title" className="inline-flex items-center gap-2 text-base font-extrabold sm:text-lg">
            <Calendar size={18} /> Book a session
          </h2>
          <div className="flex items-center gap-2">
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border-2 border-[#120d2b] bg-white px-2.5 py-1 text-xs font-bold sm:inline-flex"
            >
              Open on Topmate <ArrowRight size={13} />
            </a>
            <button ref={closeBtn} type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl border-[2.5px] border-[#120d2b] bg-white" aria-label="Close booking">
              <Close size={17} />
            </button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1 bg-[#f4f1ea]">
          {!loaded && (
            <div className="absolute inset-0 grid place-items-center text-sm font-bold text-[#120d2b]/70" aria-hidden="true">
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-[3px] border-[#120d2b]/20 border-t-[#120d2b]" /> Loading Topmate…
              </span>
            </div>
          )}
          <iframe
            src={EMBED(user)}
            title="Book a session with Sahil on Topmate"
            onLoad={() => setLoaded(true)}
            className="relative h-full w-full border-0"
            allow="payment"
          />
        </div>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="flex flex-none items-center justify-center gap-1.5 border-t-[2.5px] border-line py-2.5 text-sm font-bold text-accent-ink sm:hidden">
          Trouble loading? Open on Topmate <ArrowRight size={14} />
        </a>
      </div>
    </div>,
    document.body,
  );
}
