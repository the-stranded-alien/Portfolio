import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Close, Eye, FullScreen, Globe, List, Refresh } from './icons';

const VIRTUAL_WIDTH = 1280;
const feedCache = new Map();

function safeUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function formatDate(raw) {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function parseFeed(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('Invalid feed');
  const htmlParser = new DOMParser();

  return Array.from(doc.querySelectorAll('item')).slice(0, 6).map((item, i) => {
    const title = item.querySelector('title')?.textContent?.trim() || 'Untitled';
    const link = safeUrl(item.querySelector('link')?.textContent?.trim());
    const pubDate = formatDate(item.querySelector('pubDate')?.textContent?.trim());
    const category = item.querySelector('category')?.textContent?.trim() || '';
    const rawDesc = item.querySelector('description')?.textContent?.trim() || '';

    let summary = rawDesc;
    let storyCount = 0;
    if (rawDesc.includes('<')) {
      const htmlDoc = htmlParser.parseFromString(rawDesc, 'text/html');
      const firstP = htmlDoc.querySelector('p');
      summary = (firstP?.textContent || htmlDoc.body?.textContent || '').trim();
      storyCount = htmlDoc.querySelectorAll('ol > li').length;
    }

    return { id: link || `${i}-${title}`, title, link, pubDate, category, summary, storyCount };
  });
}

function ExpandedBrowser({ item, host, headerClass, headerDark = false, onClose }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const reload = () => {
    setLoaded(false);
    setReloadKey((k) => k + 1);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} live preview`}
    >
      <div className="absolute inset-0 bg-[rgba(10,6,25,0.6)] backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="panel relative flex h-[86vh] w-full max-w-6xl flex-col overflow-hidden rounded-[22px] border-[3px] border-line bg-[color:var(--surface)] shadow-[10px_10px_0_var(--shadow-ink)]">
        <div className={`flex flex-wrap items-center gap-2 border-b-[2.5px] border-line px-3 py-2.5 sm:gap-3 sm:px-4 ${headerClass} ${headerDark ? 'text-white' : 'text-[#120d2b]'}`}>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <button type="button" onClick={onClose} className="h-3.5 w-3.5 rounded-full border-2 border-[#120d2b] bg-coral" aria-label="Close preview" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-[#120d2b] bg-white/80" />
            <span className="h-3.5 w-3.5 rounded-full border-2 border-[#120d2b] bg-teal" />
          </div>

          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mono flex min-w-0 flex-1 items-center gap-2 rounded-lg border-2 border-[#120d2b] bg-white px-3 py-1.5 text-xs font-bold text-[#120d2b] shadow-[2px_2px_0_#120d2b]"
          >
            <Globe size={13} className="shrink-0 opacity-70" />
            <span className="truncate">{host}</span>
          </a>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={reload}
              className="grid h-8 w-8 place-items-center rounded-lg border-2 border-[#120d2b] bg-white text-[#120d2b] shadow-[2px_2px_0_#120d2b] transition-transform hover:-translate-y-0.5"
              aria-label={`Reload ${item.title}`}
              title="Reload"
            >
              <Refresh size={14} />
            </button>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border-2 border-[#120d2b] bg-[#120d2b] px-3 text-xs font-extrabold text-white shadow-[2px_2px_0_#120d2b] transition-transform hover:-translate-y-0.5"
            >
              Open <ArrowRight size={13} />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg border-2 border-[#120d2b] bg-white text-[#120d2b] shadow-[2px_2px_0_#120d2b] transition-transform hover:-translate-y-0.5"
              aria-label="Close expanded preview"
              title="Close"
            >
              <Close size={14} />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-white">
          {!loaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[color:var(--surface-2)] text-ink-2">
              <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-line/20 border-t-violet motion-reduce:animate-none" />
              <p className="mono text-xs font-bold uppercase tracking-[0.1em]">Loading {host}…</p>
            </div>
          )}
          <iframe
            key={reloadKey}
            src={item.link}
            title={`${item.title} — ${host}`}
            onLoad={() => setLoaded(true)}
            className="h-full w-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-popups-to-escape-sandbox"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function FeedView({ rssUrl, siteUrl, accentClass, refreshNonce }) {
  const [state, setState] = useState(() => {
    const cached = rssUrl ? feedCache.get(rssUrl) : null;
    return cached ? { status: 'ready', items: cached } : { status: 'loading', items: [] };
  });

  const load = useCallback(async (force = false) => {
    if (!rssUrl) {
      setState({ status: 'error', items: [] });
      return;
    }
    if (!force && feedCache.has(rssUrl)) {
      setState({ status: 'ready', items: feedCache.get(rssUrl) });
      return;
    }
    setState((s) => ({ ...s, status: 'loading' }));
    try {
      const res = await fetch(rssUrl);
      if (!res.ok) throw new Error('Feed request failed');
      const items = parseFeed(await res.text());
      feedCache.set(rssUrl, items);
      setState({ status: 'ready', items });
    } catch {
      setState({ status: 'error', items: [] });
    }
  }, [rssUrl]);

  useEffect(() => {
    load(refreshNonce > 0);
  }, [load, refreshNonce]);

  if (state.status === 'loading') {
    return (
      <div className="space-y-3 p-4">
        {[0, 1, 2].map((k) => (
          <div key={k} className="animate-pulse rounded-xl border-2 border-line/15 bg-[color:var(--surface-2)] p-3.5 motion-reduce:animate-none">
            <div className="h-2.5 w-24 rounded bg-line/15" />
            <div className="mt-2.5 h-4 w-4/5 rounded bg-line/15" />
            <div className="mt-2 h-3 w-full rounded bg-line/10" />
          </div>
        ))}
      </div>
    );
  }

  if (state.status === 'error' || !state.items.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm font-bold text-ink-1">Could not load the latest feed right now.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => load(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-line bg-[color:var(--surface)] px-3 py-1.5 text-xs font-extrabold shadow-[2px_2px_0_var(--shadow-ink)]"
          >
            <Refresh size={13} /> Retry
          </button>
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-line bg-[#120d2b] px-3 py-1.5 text-xs font-extrabold text-white shadow-[2px_2px_0_var(--shadow-ink)]"
          >
            Visit site <ArrowRight size={13} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <ul className="scroll-slim h-full space-y-2.5 overflow-y-auto p-3.5">
      {state.items.map((post, idx) => (
        <li key={post.id}>
          <a
            href={post.link || siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group/post block rounded-xl border-2 border-line bg-[color:var(--surface-2)] p-3.5 shadow-[3px_3px_0_var(--shadow-ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[color:var(--surface)] hover:shadow-[5px_5px_0_var(--shadow-ink)]"
          >
            <div className="flex flex-wrap items-center gap-2">
              {idx === 0 && (
                <span className={`mono rounded border border-line px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${accentClass}`}>
                  Latest
                </span>
              )}
              {post.category && (
                <span className="mono text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3">{post.category}</span>
              )}
              {post.storyCount > 0 && (
                <span className="mono text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3">{post.storyCount} stories</span>
              )}
              {post.pubDate && (
                <span className="mono ml-auto text-[10px] font-semibold text-ink-3">{post.pubDate}</span>
              )}
            </div>
            <h3 className="mt-1.5 text-[15px] font-extrabold leading-snug text-ink-1 group-hover/post:text-accent-ink">
              {post.title}
            </h3>
            {post.summary && (
              <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-2">
                {post.summary}
              </p>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function SitePreviewCard({
  item,
  Icon,
  headerClass,
  headerDark = false,
  badgeClass,
  headerTag,
  compact = false,
  virtualWidth = VIRTUAL_WIDTH,
}) {
  const host = item.link.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const hasFeed = Boolean(item.rss);
  const [mode, setMode] = useState('live');
  const [interactive, setInteractive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [feedNonce, setFeedNonce] = useState(0);
  const stageRef = useRef(null);
  const [box, setBox] = useState({ width: compact ? 380 : 560, height: compact ? 270 : 380 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setBox({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = box.width / virtualWidth;
  const virtualHeight = Math.ceil(box.height / Math.max(scale, 0.2));

  const titleInk = headerDark ? 'text-white' : 'text-[#120d2b]';
  const subInk = headerDark ? 'text-white/85' : 'text-[#120d2b]/80';
  const dotInk = headerDark ? 'bg-white' : 'bg-[#120d2b]';

  const reload = () => {
    if (mode === 'live') {
      setLoaded(false);
      setIframeKey((k) => k + 1);
    } else {
      setFeedNonce((n) => n + 1);
    }
  };

  return (
    <article
      className="card group flex flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1"
      data-reveal="pop"
    >
      {/* Card heading strip */}
      <div className={`flex h-[74px] shrink-0 flex-nowrap items-center justify-between gap-2.5 overflow-hidden border-b-[2.5px] border-line px-4 sm:px-5 ${headerClass}`}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            data-wiggle
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[2.5px] border-line shadow-[3px_3px_0_var(--shadow-ink)] ${badgeClass}`}
          >
            <Icon size={22} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className={`truncate font-extrabold leading-none ${compact ? 'text-lg' : 'text-xl'} ${titleInk}`}>{item.title}</h2>
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-40 motion-reduce:animate-none ${dotInk}`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${dotInk}`} />
              </span>
            </div>
            <p className={`mt-1 truncate text-xs font-bold ${subInk}`}>{item.description}</p>
          </div>
        </div>

        {/* Live vs RSS Feed switcher (or badge when no feed) */}
        {hasFeed ? (
          <div className="inline-flex shrink-0 rounded-xl border-2 border-[#120d2b] bg-white p-0.5 shadow-[2px_2px_0_#120d2b]" role="tablist" aria-label={`${item.title} view mode`}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'live'}
              onClick={() => setMode('live')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                mode === 'live' ? 'bg-[#120d2b] text-white' : 'text-[#120d2b] hover:bg-black/5'
              }`}
            >
              <Eye size={12} /> Live
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'feed'}
              onClick={() => setMode('feed')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                mode === 'feed' ? 'bg-[#120d2b] text-white' : 'text-[#120d2b] hover:bg-black/5'
              }`}
            >
              <List size={12} /> Feed
            </button>
          </div>
        ) : headerTag ? (
          <span className="mono shrink-0 rounded-lg border-2 border-[#120d2b] bg-white px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#120d2b] shadow-[2px_2px_0_#120d2b]">
            {headerTag}
          </span>
        ) : null}
      </div>

      {/* Browser chrome bar */}
      <div className="flex h-[46px] shrink-0 items-center gap-2 border-b-[2.5px] border-line bg-[color:var(--surface-2)] px-3">
        <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
          <span className="h-3 w-3 rounded-full border-2 border-line bg-coral" />
          <span className="h-3 w-3 rounded-full border-2 border-line bg-amber" />
          <span className="h-3 w-3 rounded-full border-2 border-line bg-teal" />
        </div>

        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mono flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border-2 border-line bg-[color:var(--surface)] px-2.5 py-1 text-[11px] font-bold text-ink-2 transition-colors hover:text-ink-1"
          title={`Open ${item.link}`}
        >
          <Globe size={12} className="shrink-0 opacity-70" />
          <span className="truncate">{host}</span>
        </a>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={reload}
            className="grid h-7 w-7 place-items-center rounded-lg border-2 border-line bg-[color:var(--surface)] text-ink-1 transition-transform hover:-translate-y-0.5"
            aria-label={`Reload ${item.title}`}
            title="Reload"
          >
            <Refresh size={13} />
          </button>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="grid h-7 w-7 place-items-center rounded-lg border-2 border-line bg-[color:var(--surface)] text-ink-1 transition-transform hover:-translate-y-0.5"
            aria-label={`Expand ${item.title} preview`}
            title="Expand preview"
          >
            <FullScreen size={13} />
          </button>
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="grid h-7 w-7 place-items-center rounded-lg border-2 border-line bg-[#120d2b] text-white transition-transform hover:-translate-y-0.5"
            aria-label={`Open ${item.title} in a new tab`}
            title="Open in new tab"
          >
            <ArrowRight size={13} />
          </a>
        </div>
      </div>

      {/* Viewport stage */}
      <div
        ref={stageRef}
        className={`relative w-full shrink-0 overflow-hidden bg-[color:var(--surface)] ${compact ? 'h-[260px] sm:h-[280px]' : 'h-[340px] sm:h-[380px]'}`}
      >
        {mode === 'live' ? (
          <>
            {!loaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[color:var(--surface-2)] text-ink-2">
                <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-line/20 border-t-violet motion-reduce:animate-none" />
                <p className="mono text-[11px] font-bold uppercase tracking-[0.1em]">Loading {host}…</p>
              </div>
            )}

            {/* Desktop-scaled iframe preview */}
            <iframe
              key={iframeKey}
              src={item.link}
              title={`${item.title} homepage preview`}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              style={{
                width: `${virtualWidth}px`,
                height: `${virtualHeight}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
              className={`absolute left-0 top-0 border-0 bg-white ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-popups-to-escape-sandbox"
            />

            {/* Click shield so scrolling the page never traps inside the preview */}
            {!interactive ? (
              <button
                type="button"
                onClick={() => setInteractive(true)}
                className="group/shield absolute inset-0 z-20 flex items-end justify-center bg-gradient-to-t from-[#120d2b]/30 via-transparent to-transparent p-3 text-left transition-colors hover:from-[#120d2b]/45 focus-visible:outline-none"
                aria-label={`Interact with ${item.title} preview`}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#120d2b] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#120d2b] shadow-[3px_3px_0_#120d2b] transition-transform group-hover/shield:-translate-y-0.5">
                  Click to browse live
                  <ArrowRight size={13} />
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setInteractive(false)}
                className="absolute bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#120d2b] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#120d2b] shadow-[3px_3px_0_#120d2b] transition-transform hover:-translate-y-0.5"
                aria-label={`Lock scroll on ${item.title} preview`}
              >
                Lock scroll
              </button>
            )}
          </>
        ) : (
          <FeedView
            rssUrl={item.rss}
            siteUrl={item.link}
            accentClass={`${headerClass} text-[#120d2b]`}
            refreshNonce={feedNonce}
          />
        )}
      </div>

      {/* Footer status bar */}
      <div className={`flex h-[52px] shrink-0 items-center justify-between gap-2 border-t-[2.5px] border-line bg-[color:var(--surface-2)] ${compact ? 'px-3.5' : 'px-4'}`}>
        <span className="mono min-w-0 truncate text-[11px] font-bold uppercase tracking-[0.06em] text-ink-3">
          {mode === 'live'
            ? (interactive ? 'Live · interactive' : compact ? 'Live preview' : 'Live desktop snapshot')
            : 'Latest from RSS feed'}
        </span>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="whitespace-nowrap rounded-lg border-2 border-line bg-[color:var(--surface)] px-2.5 py-1 text-[11px] font-extrabold text-ink-1 shadow-[2px_2px_0_var(--shadow-ink)] transition-transform hover:-translate-y-0.5"
          >
            Expand
          </button>
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border-2 border-line bg-[#120d2b] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[2px_2px_0_var(--shadow-ink)] transition-transform hover:-translate-y-0.5"
          >
            {item.cta} <ArrowRight size={12} />
          </a>
        </div>
      </div>

      {expanded && (
        <ExpandedBrowser
          item={item}
          host={host}
          headerClass={headerClass}
          headerDark={headerDark}
          onClose={() => setExpanded(false)}
        />
      )}
    </article>
  );
}
