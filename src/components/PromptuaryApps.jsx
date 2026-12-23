import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate } from 'animejs';
import { prefersReduced } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import {
  ArrowRight, Book, Brain, Checklist, Close, Connection, Cube, Mail, Notebook, Palette, Pdf, Pen, School, Settings, Sparkles, Terminal, Timer, Vault,
} from './icons';

const APP_ICONS = {
  Book, Brain, Checklist, Connection, Mail, Notebook, Palette, Pdf, Pen, School, Sparkles, Terminal, Timer, Vault,
};

const BADGE_COLORS = {
  violet: 'bg-violet text-white',
  magenta: 'bg-magenta text-white',
  coral: 'bg-coral text-[#120d2b]',
  amber: 'bg-amber text-[#120d2b]',
  teal: 'bg-teal text-[#120d2b]',
};

const CATEGORY_META = [
  { key: 'Apps', label: 'Apps', blurb: 'Full browser workspaces', Icon: Cube, chip: 'bg-violet text-white' },
  { key: 'Tools', label: 'Tools', blurb: 'Fast everyday utilities', Icon: Settings, chip: 'bg-teal text-[#120d2b]' },
  { key: 'Reading', label: 'Reading', blurb: 'Deep dives & daily digest', Icon: Book, chip: 'bg-amber text-[#120d2b]' },
  { key: 'Courses', label: 'Free courses', blurb: 'Learn AI & engineering', Icon: School, chip: 'bg-magenta text-white' },
];

const PANEL_WIDTH = 560;
const GAP = 10;
const MARGIN = 12;

function groupApps(apps = []) {
  const byKey = new Map();
  for (const app of apps) {
    const key = app.category || 'Apps';
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(app);
  }
  const known = CATEGORY_META.filter((m) => byKey.has(m.key)).map((m) => ({
    ...m,
    items: byKey.get(m.key),
  }));
  for (const [key, items] of byKey.entries()) {
    if (!CATEGORY_META.some((m) => m.key === key)) {
      known.push({ key, label: key, blurb: '', Icon: Sparkles, chip: 'bg-violet text-white', items });
    }
  }
  return known;
}

export function usePromptuaryHover({ disabled = false } = {}) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const panelRef = useRef(null);
  const closeTimer = useRef(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const show = useCallback(() => {
    if (disabled) return;
    cancelClose();
    setOpen(true);
  }, [cancelClose, disabled]);

  const hideSoon = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  }, [cancelClose]);

  const hide = useCallback(() => {
    cancelClose();
    setOpen(false);
  }, [cancelClose]);

  useEffect(() => {
    if (disabled) hide();
  }, [disabled, hide]);

  useEffect(() => cancelClose, [cancelClose]);

  const onPointerEnter = useCallback((e) => {
    if (e.pointerType === 'touch') return;
    show();
  }, [show]);

  const onPointerLeave = useCallback((e) => {
    if (e.pointerType === 'touch') return;
    hideSoon();
  }, [hideSoon]);

  const onFocus = useCallback((e) => {
    if (e.target.matches?.(':focus-visible')) show();
  }, [show]);

  const onBlur = useCallback((e) => {
    const next = e.relatedTarget;
    if (anchorRef.current?.contains(next) || panelRef.current?.contains(next)) return;
    hide();
  }, [hide]);

  return {
    open,
    anchorRef,
    panelRef,
    hide,
    triggerProps: { onPointerEnter, onPointerLeave, onFocus, onBlur },
    panelProps: { onPointerEnter, onPointerLeave, onBlur },
  };
}

function CompactAppRow({ app }) {
  const Icon = APP_ICONS[app.icon] || Sparkles;
  const badge = BADGE_COLORS[app.color] || BADGE_COLORS.violet;
  return (
    <a
      href={app.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group/app flex items-center gap-2.5 rounded-xl border-2 border-transparent px-2 py-1.5 transition-all hover:border-line hover:bg-[color:var(--surface-2)] hover:shadow-[3px_3px_0_var(--shadow-ink)] focus-visible:border-line focus-visible:bg-[color:var(--surface-2)]"
    >
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-line shadow-[2px_2px_0_var(--shadow-ink)] ${badge}`}>
        <Icon size={15} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-[13px] font-extrabold leading-tight text-ink-1">
          <span className="truncate">{app.name}</span>
          <ArrowRight size={11} className="shrink-0 opacity-0 transition-all group-hover/app:translate-x-0.5 group-hover/app:opacity-70" />
        </span>
        <span className="mt-0.5 block truncate text-[11px] font-medium text-ink-2">{app.desc}</span>
      </span>
    </a>
  );
}

export function PromptuaryAppsPopover({
  open,
  anchorRef,
  panelRef,
  panelProps,
  apps = [],
  align = 'right',
  prefer = 'bottom',
  onClose,
}) {
  const [pos, setPos] = useState(null);
  const groups = useMemo(() => groupApps(apps), [apps]);

  const measure = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(PANEL_WIDTH, vw - MARGIN * 2);

    let left;
    if (align === 'right') left = r.right - width;
    else if (align === 'center') left = r.left + r.width / 2 - width / 2;
    else left = r.left;
    left = Math.max(MARGIN, Math.min(left, vw - width - MARGIN));

    const spaceBelow = vh - r.bottom - GAP - MARGIN;
    const spaceAbove = r.top - GAP - MARGIN;
    const estHeight = 520;
    const side = prefer === 'top'
      ? (spaceAbove >= estHeight || spaceAbove >= spaceBelow ? 'top' : 'bottom')
      : (spaceBelow >= estHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top');

    if (side === 'bottom') {
      setPos({ left, top: r.bottom + GAP, bottom: undefined, width, maxHeight: Math.max(220, spaceBelow) });
    } else {
      setPos({ left, top: undefined, bottom: vh - r.top + GAP, width, maxHeight: Math.max(220, spaceAbove) });
    }
  }, [align, anchorRef, prefer]);

  useLayoutEffect(() => {
    if (!open) return undefined;
    measure();
    let raf = 0;
    const onMove = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onMove);
      window.removeEventListener('resize', onMove);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, measure, onClose]);

  if (!open || !apps.length || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={panelRef}
      {...panelProps}
      role="region"
      aria-label="Promptuary apps, tools and courses"
      style={pos ? {
        left: pos.left,
        top: pos.top,
        bottom: pos.bottom,
        width: pos.width,
        maxHeight: pos.maxHeight,
      } : { opacity: 0, pointerEvents: 'none' }}
      className="scroll-slim fixed z-[70] overflow-y-auto rounded-2xl border-[2.5px] border-line bg-[color:var(--surface)] p-3.5 text-ink-1 shadow-[7px_7px_0_var(--shadow-ink)]"
    >
      <div className="mb-3 flex items-center justify-between gap-3 border-b-2 border-line/15 px-1 pb-2.5">
        <div className="flex items-center gap-2.5">
          <img
            src={getAssetPath('/img/promptuary-logo.png')}
            alt=""
            width="24"
            height="24"
            className="h-6 w-6 rounded-md border border-line/20 object-contain"
          />
          <div>
            <p className="text-sm font-extrabold leading-none">Promptuary</p>
            <p className="mono mt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">
              {apps.length} live · free &amp; private
            </p>
          </div>
        </div>
        <a
          href="https://promptuary.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border-2 border-line bg-violet px-2.5 py-1 text-[11.5px] font-extrabold text-white shadow-[2px_2px_0_var(--shadow-ink)] transition-transform hover:-translate-y-0.5"
        >
          Visit site <ArrowRight size={12} />
        </a>
      </div>

      <div className="space-y-3">
        {groups.map((g, i) => {
          const CatIcon = g.Icon;
          return (
            <div key={g.key} className={i > 0 ? 'border-t-2 border-line/15 pt-2.5' : ''}>
              <div className="mb-1.5 flex items-center gap-2 px-1.5">
                <span className={`inline-flex items-center gap-1 rounded-md border border-line px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] ${g.chip}`}>
                  <CatIcon size={10} /> {g.label}
                </span>
                <span className="mono text-[10px] font-semibold text-ink-3">{g.items.length}</span>
                {g.blurb && <span className="hidden text-[11px] font-medium text-ink-3 sm:inline">· {g.blurb}</span>}
              </div>
              <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                {g.items.map((app) => <CompactAppRow key={app.url} app={app} />)}
              </div>
            </div>
          );
        })}
      </div>
    </div>,
    document.body,
  );
}

export function PromptuaryAppsModal({ apps = [], onClose }) {
  const [filter, setFilter] = useState('All');
  const backRef = useRef(null);
  const sheetRef = useRef(null);
  const closeRef = useRef(null);
  const groups = useMemo(() => groupApps(apps), [apps]);
  const visibleGroups = useMemo(
    () => (filter === 'All' ? groups : groups.filter((g) => g.key === filter)),
    [filter, groups],
  );

  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    if (!prefersReduced()) {
      animate(backRef.current, { opacity: [0, 1], duration: 220, ease: 'outQuad' });
      animate(sheetRef.current, { y: [32, 0], scale: [0.96, 1], opacity: [0, 1], duration: 380, ease: 'outBack(1.3)' });
    }
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center p-2 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promptuary-modal-title"
    >
      <div
        ref={backRef}
        className="absolute inset-0 bg-[rgba(10,6,25,0.58)] backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={sheetRef}
        className="relative flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border-[3px] border-line bg-[color:var(--surface)] text-ink-1 shadow-[10px_10px_0_var(--shadow-ink)]"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-[2.5px] border-line bg-violet px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-[2.5px] border-[#120d2b] bg-white shadow-[3px_3px_0_#120d2b]">
              <img
                src={getAssetPath('/img/promptuary-logo.png')}
                alt=""
                width="30"
                height="30"
                className="h-[30px] w-[30px] rounded-md object-contain"
              />
            </span>
            <div>
              <h2 id="promptuary-modal-title" className="text-2xl font-extrabold leading-tight">Promptuary</h2>
              <p className="mt-0.5 text-sm font-medium text-white/90">
                All {apps.length} browser-based apps, tools, publications &amp; free courses. No account needed.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://promptuary.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border-[2.5px] border-[#120d2b] bg-amber px-3.5 text-sm font-extrabold text-[#120d2b] shadow-[3px_3px_0_#120d2b] transition-transform hover:-translate-y-0.5"
            >
              Visit promptuary.in <ArrowRight size={14} />
            </a>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-xl border-[2.5px] border-[#120d2b] bg-white text-[#120d2b] shadow-[3px_3px_0_#120d2b] transition-transform hover:-translate-y-0.5"
              aria-label="Close Promptuary apps modal"
            >
              <Close size={18} />
            </button>
          </div>
        </div>

        {/* Category filter chips */}
        <div className="flex flex-wrap items-center gap-2 border-b-[2.5px] border-line bg-[color:var(--surface-2)] px-5 py-3 sm:px-6" role="group" aria-label="Filter Promptuary items by category">
          <button
            type="button"
            aria-pressed={filter === 'All'}
            onClick={() => setFilter('All')}
            className={`chip ${filter === 'All' ? '!bg-[#120d2b] !text-white' : ''}`}
          >
            All <span className="mono text-[11px] opacity-75">{apps.length}</span>
          </button>
          {groups.map((g) => {
            const CatIcon = g.Icon;
            const active = filter === g.key;
            return (
              <button
                key={g.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(g.key)}
                className={`chip ${active ? `!border-line ${g.chip}` : ''}`}
              >
                <CatIcon size={13} />
                {g.label}
                <span className="mono text-[11px] opacity-75">{g.items.length}</span>
              </button>
            );
          })}
        </div>

        {/* Categorized grid */}
        <div className="scroll-slim flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {visibleGroups.map((g) => {
            const CatIcon = g.Icon;
            return (
              <section key={g.key} aria-labelledby={`pr-cat-${g.key}`}>
                <div className="mb-3 flex flex-wrap items-center gap-2.5">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-line px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] shadow-[2px_2px_0_var(--shadow-ink)] ${g.chip}`}>
                    <CatIcon size={13} />
                    <span id={`pr-cat-${g.key}`}>{g.label}</span>
                  </span>
                  {g.blurb && <p className="text-sm font-medium text-ink-2">{g.blurb}</p>}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {g.items.map((app) => {
                    const Icon = APP_ICONS[app.icon] || Sparkles;
                    const badge = BADGE_COLORS[app.color] || BADGE_COLORS.violet;
                    const host = app.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
                    return (
                      <a
                        key={app.url}
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/item flex items-start gap-3.5 rounded-2xl border-[2.5px] border-line bg-[color:var(--surface-2)] p-4 shadow-[4px_4px_0_var(--shadow-ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[color:var(--surface)] hover:shadow-[6px_6px_0_var(--shadow-ink)]"
                      >
                        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-line shadow-[2px_2px_0_var(--shadow-ink)] ${badge}`}>
                          <Icon size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[16px] font-extrabold leading-tight text-ink-1">{app.name}</h3>
                            <ArrowRight size={14} className="shrink-0 text-ink-3 transition-transform group-hover/item:translate-x-1 group-hover/item:text-ink-1" />
                          </div>
                          <p className="mt-1 text-[13px] font-medium leading-snug text-ink-2">{app.desc}</p>
                          <p className="mono mt-2 truncate text-[11px] font-bold text-ink-3">{host}</p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
