import { useCallback, useEffect, useRef, useState } from 'react';

// Click-to-open popover. Closes on a click outside the trigger and panel, on
// Escape, or through close() (the panel's cross button).
export function usePopover() {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const panelRef = useRef(null);

  const toggle = useCallback(() => setOpen((value) => !value), []);

  const close = useCallback(() => {
    setOpen(false);
    anchorRef.current?.querySelector('button')?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    // click, not pointerdown: closing on pointerdown would remove the scrim
    // early and let the same click land on whatever is underneath it.
    const onClick = (event) => {
      if (anchorRef.current?.contains(event.target) || panelRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event) => { if (event.key === 'Escape') close(); };
    document.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  return { open, setOpen, toggle, close, anchorRef, panelRef };
}
