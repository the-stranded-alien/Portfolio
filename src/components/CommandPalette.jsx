import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { animate } from 'animejs';
import { prefersReduced } from '../lib/motion';
import { rankResults } from '../lib/search';
import { SECTIONS } from '../lib/sections';
import { useTheme } from '../contexts/ThemeContext';
import { useTour } from '../contexts/TourContext';
import {
  ArrowRight, Book, Calendar, Certificate, Code, Copy, Cube, Download, Github, Home, LinkedIn, Moon, Refresh, Search, Sparkles, Sun, SunDim,
} from './icons';

const TOPMATE = 'https://topmate.io/sahil_gupta_1611/';
const PROMPTUARY = 'https://promptuary.in/';

function buildItems(data, { setTheme, resetTour, email }) {
  const items = [];
  SECTIONS.forEach((s) => items.push({
    group: 'Pages', id: `p${s.path}`, label: s.name, sub: s.blurb, to: s.path,
    Icon: s.path === '/' ? Home : ArrowRight, color: s.hex,
  }));
  items.push(
    { group: 'Actions', id: 'a-copy', label: 'Copy email address', sub: email, run: 'copy', Icon: Copy, color: '#ffb000' },
    { group: 'Actions', id: 'a-cv', label: 'Download resume (PDF)', sub: 'One page', href: '/Resume.pdf', Icon: Download, color: '#00c49a' },
    { group: 'Actions', id: 'a-tm', label: 'Book a mock interview', sub: 'Topmate', href: TOPMATE, Icon: Calendar, color: '#ff2d95' },
    { group: 'Actions', id: 'a-li', label: 'LinkedIn', sub: 'Open profile', href: data.personal.social.linkedin, Icon: LinkedIn, color: '#1ec8ff' },
    { group: 'Actions', id: 'a-gh', label: 'GitHub', sub: 'Open profile', href: data.personal.social.github, Icon: Github, color: '#6a1bff' },
    { group: 'Actions', id: 'a-pr', label: 'Promptuary', sub: 'What I am building', href: PROMPTUARY, Icon: Sparkles, color: '#ff4d4f' },
    { group: 'Actions', id: 'a-tour', label: 'Restart tour', sub: 'Reset explored sections', run: () => resetTour(), note: 'Tour reset', Icon: Refresh, color: '#00c49a', keep: true },
    { group: 'Actions', id: 't-light', label: 'Theme: Light', sub: 'Switch colours', run: () => setTheme('light'), Icon: Sun, color: '#ffb000', keep: true },
    { group: 'Actions', id: 't-dim', label: 'Theme: Paper', sub: 'Switch colours', run: () => setTheme('dim'), Icon: SunDim, color: '#ffb000', keep: true },
    { group: 'Actions', id: 't-dark', label: 'Theme: Dark', sub: 'Switch colours', run: () => setTheme('dark'), Icon: Moon, color: '#6a1bff', keep: true },
  );
  (data.projects || []).forEach((p) => items.push({
    group: 'Projects', id: `pr${p.id}`, label: p.name, sub: p.technologies?.slice(0, 3).join(' · '),
    keys: p.technologies?.join(' '), to: `/projects?open=${p.id}`, Icon: Cube, color: '#1ec8ff',
  }));
  Object.entries(data.skills || {}).forEach(([area, v]) => {
    const list = Array.isArray(v) ? v : v.items;
    list.forEach((it) => {
      const name = typeof it === 'string' ? it : it.name;
      items.push({ group: 'Skills', id: `s${area}${name}`, label: name, sub: area, to: `/skills?q=${encodeURIComponent(name)}`, Icon: Code, color: '#00c49a' });
    });
  });
  (data.certifications || []).forEach((c) => items.push({
    group: 'Certifications', id: `c${c.id}`, label: c.title, sub: c.institute || 'Certificate', to: '/certifications', Icon: Certificate, color: '#6a1bff',
  }));
  (data.books || []).forEach((b) => items.push({
    group: 'Library', id: `b${b.id}`, label: b.title, sub: b.author, to: '/reading', Icon: Book, color: '#ff2d95',
  }));
  return items;
}

const GROUP_ORDER = ['Pages', 'Actions', 'Projects', 'Skills', 'Certifications', 'Library'];

export default function CommandPalette({ data, initial, onReady, onClose }) {
  const navigate = useNavigate();
  const { setTheme } = useTheme();
  const { resetTour } = useTour();
  const [q, setQ] = useState(() => initial?.current || '');
  const [sel, setSel] = useState(0);
  const [note, setNote] = useState('');
  const input = useRef(null);
  const panel = useRef(null);
  const back = useRef(null);
  const list = useRef(null);
  const email = data.personal.email;
  const all = useMemo(() => buildItems(data, { setTheme, resetTour, email }), [data, setTheme, resetTour, email]);

  const results = useMemo(() => rankResults(all, q, GROUP_ORDER), [q, all]);

  useEffect(() => setSel(0), [q]);

  // Open: focus the field, lock scroll, pop in; restore focus on close
  useEffect(() => {
    const prev = document.activeElement;
    input.current?.focus();
    onReady?.();
    document.documentElement.style.overflow = 'hidden';
    if (!prefersReduced()) {
      animate(back.current, { opacity: [0, 1], duration: 200, ease: 'outQuad' });
      animate(panel.current, { y: [-16, 0], scale: [0.97, 1], opacity: [0, 1], duration: 380, ease: 'outBack(1.6)' });
    }
    return () => {
      document.documentElement.style.overflow = '';
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const choose = async (item) => {
    if (!item) return;
    if (item.run === 'copy') {
      try {
        await navigator.clipboard.writeText(email);
        setNote('Email copied to clipboard');
      } catch {
        setNote(email);
      }
      return;
    }
    if (typeof item.run === 'function') {
      item.run();
      setNote(item.note || `${item.label.replace('Theme: ', '')} theme on`);
      if (item.keep) return;
    }
    if (item.href) window.open(item.href, '_blank', 'noopener,noreferrer');
    if (item.to) navigate(item.to);
    onClose();
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Home') { e.preventDefault(); setSel(0); }
    else if (e.key === 'End') { e.preventDefault(); setSel(results.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[sel]); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'Tab') e.preventDefault(); // focus stays in the field; arrows move the selection
  };

  let lastGroup = null;
  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-start justify-center px-3 pt-[10vh] sm:pt-[14vh]" role="presentation">
      <div ref={back} className="absolute inset-0 bg-[rgba(10,6,25,0.5)] backdrop-blur-[3px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Search the portfolio"
        className="relative flex max-h-[72vh] w-full max-w-[620px] flex-col overflow-hidden rounded-[22px] border-[3px] border-line bg-[color:var(--surface)] shadow-[10px_10px_0_var(--shadow-ink)]"
      >
        <div className="flex items-center gap-3 border-b-[3px] border-line px-4 py-3 sm:px-5">
          <Search size={20} className="shrink-0 text-ink-2" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search pages, skills, projects…"
            className="h-10 min-w-0 flex-1 bg-transparent text-[17px] font-semibold text-ink-1 outline-none placeholder:font-medium placeholder:text-ink-3"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={results[sel] ? `cmdk-${sel}` : undefined}
            aria-autocomplete="list"
            spellCheck="false"
            autoComplete="off"
          />
          <button type="button" onClick={onClose} className="mono rounded-md border-2 border-line px-1.5 py-0.5 text-[11px] font-bold text-ink-2 hover:bg-amber hover:text-[#120d2b]" aria-label="Close search">
            ESC
          </button>
        </div>

        <ul ref={list} id="cmdk-list" role="listbox" aria-label="Results" className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {results.length === 0 && (
            <li className="px-4 py-10 text-center text-ink-2" role="presentation">
              Nothing matches “{q}”. Try a skill like <b>Kafka</b> or a page like <b>Work</b>.
            </li>
          )}
          {results.map((item, i) => {
            const head = item.group !== lastGroup;
            lastGroup = item.group;
            const on = i === sel;
            return (
              <li key={item.id} role="presentation">
                {head && (
                  <div className="mono px-3 pb-1.5 pt-3 text-[11px] font-bold uppercase tracking-[0.15em] text-ink-3 first:pt-1" role="presentation">
                    {item.group}
                  </div>
                )}
                <div
                  id={`cmdk-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={on}
                  onPointerMove={() => sel !== i && setSel(i)}
                  onClick={() => choose(item)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 ${on ? 'border-line bg-amber text-[#120d2b]' : 'border-transparent'}`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-line text-[#120d2b]" style={{ background: item.color }}>
                    <item.Icon size={16} className={['#6a1bff', '#ff2d95', '#ff4d4f'].includes(item.color) ? 'text-white' : ''} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold leading-tight">{item.label}</span>
                    {item.sub && <span className={`block truncate text-[13px] ${on ? 'text-[#120d2b]/75' : 'text-ink-3'}`}>{item.sub}</span>}
                  </span>
                  {on && <span className="mono shrink-0 text-xs font-bold" aria-hidden="true">{item.href ? '↗' : '↵'}</span>}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mono flex items-center justify-between gap-3 border-t-[3px] border-line bg-[color:var(--surface-2)] px-4 py-2 text-[11px] font-bold text-ink-3">
          <span aria-live="polite" className="truncate text-teal-ink">{note}</span>
          <span className="hidden shrink-0 gap-3 sm:flex" aria-hidden="true">
            <span>↑↓ move</span><span>↵ open</span><span>esc close</span>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
