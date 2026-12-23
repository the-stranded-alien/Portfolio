import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const DELAY = 300;
const GAP = 12;
const MARGIN = 8;

// Themed replacement for the browser's tooltip. Any element with a `title` gets
// it: the title is held back while the element is hovered or focused, so the
// system tooltip never shows, then put back for assistive tech.
export default function Tooltip() {
  const tip = useRef(null);

  useEffect(() => {
    const box = tip.current;
    const label = box.firstElementChild;
    const arrow = box.lastElementChild;
    let target = null;
    let text = '';
    let timer = 0;
    let shownAt = 0;

    const place = () => {
      const r = target.getBoundingClientRect();
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const vw = document.documentElement.clientWidth;
      const centre = r.left + r.width / 2;
      const left = Math.max(MARGIN, Math.min(centre - w / 2, vw - w - MARGIN));
      const above = r.bottom + GAP + h > window.innerHeight - MARGIN;
      box.dataset.side = above ? 'top' : 'bottom';
      box.style.left = `${left}px`;
      box.style.top = `${above ? r.top - GAP - h : r.bottom + GAP}px`;
      arrow.style.left = `${Math.max(12, Math.min(centre - left, w - 12))}px`;
    };
    const hide = () => {
      clearTimeout(timer);
      if (box.dataset.open) shownAt = performance.now();
      delete box.dataset.open;
    };
    const show = () => {
      if (!target?.isConnected) return;
      label.textContent = text;
      place();
      box.dataset.open = 'true';
    };
    // React may write a new title while we hold it, e.g. Full screen → Exit full screen
    const watch = new MutationObserver(() => {
      const next = target?.getAttribute('title');
      if (!next) return;
      text = next;
      target.removeAttribute('title');
      if (box.dataset.open) show();
    });
    const release = () => {
      hide();
      watch.disconnect();
      if (target && !target.hasAttribute('title')) target.setAttribute('title', text);
      target = null;
    };
    const hold = (el) => {
      if (el === target) return;
      release();
      if (!el) return;
      target = el;
      text = el.getAttribute('title');
      el.removeAttribute('title');
      watch.observe(el, { attributes: true, attributeFilter: ['title'] });
      // Moving along a row of icons: no wait after the first one
      timer = setTimeout(show, performance.now() - shownAt < 250 ? 0 : DELAY);
    };
    const find = (node) => {
      if (target?.contains(node)) return target;
      const el = node.closest?.('[title]:not(iframe)');
      return el?.getAttribute('title') ? el : null;
    };

    const onOver = (e) => { if (e.pointerType !== 'touch') hold(find(e.target)); };
    const onFocus = (e) => { if (e.target.matches?.(':focus-visible')) hold(find(e.target)); };
    const onKey = (e) => { if (e.key === 'Escape') hide(); };

    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', release);
    document.addEventListener('pointerdown', hide, true);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', release);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    return () => {
      release();
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', release);
      document.removeEventListener('pointerdown', hide, true);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', release);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', hide, { capture: true });
    };
  }, []);

  return createPortal(
    <div ref={tip} className="tooltip" aria-hidden="true"><span /><i /></div>,
    document.body,
  );
}
