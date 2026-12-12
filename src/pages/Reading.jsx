import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import { useAnime, revealAll, prefersReduced } from '../lib/motion';
import { ArrowRight, Book, Close, Pen, Link as LinkIcon } from '../components/icons';

const COVERS = [
  ['var(--violet)', '#fff'], ['var(--amber)', '#120d2b'], ['var(--magenta)', '#fff'], ['var(--teal)', '#120d2b'],
  ['var(--cyan)', '#120d2b'], ['var(--coral)', '#120d2b'], ['#120d2b', '#ffb000'],
];

function BookCover({ book, i, onOpen }) {
  const [bg, fg] = COVERS[i % COVERS.length];
  return (
    <button type="button" onClick={() => onOpen(book)} className="group block w-full text-left" aria-haspopup="dialog" aria-label={`${book.title} by ${book.author}: open to read my takeaways`}>
      <div className="relative aspect-[3/4] w-full [perspective:1400px]">
        {/* the page behind the cover */}
        <div className="absolute inset-0 flex flex-col rounded-r-xl rounded-l-sm border-[2.5px] border-line bg-surface p-3.5 shadow-[5px_5px_0_var(--shadow-ink)] sm:p-5 sm:shadow-[7px_7px_0_var(--shadow-ink)]">
          <p className="eyebrow">{book.category}</p>
          <p className="mt-2 line-clamp-6 text-[13px] font-medium leading-relaxed text-ink-2 sm:mt-3 sm:text-[15px]">{book.description}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 self-end font-bold text-accent-ink">{book.takeaways?.length ? 'Open book' : 'Read more'} <ArrowRight size={16} /></span>
        </div>
        {/* the cover swings open */}
        <div
          className="absolute inset-0 flex origin-left flex-col rounded-r-xl rounded-l-sm border-[2.5px] border-line p-3.5 transition-transform sm:p-5 duration-700 [transform-style:preserve-3d] [transition-timing-function:cubic-bezier(.22,1,.36,1)] group-hover:[transform:rotateY(-62deg)] group-focus-visible:[transform:rotateY(-62deg)] motion-reduce:transition-none"
          style={{ background: bg, color: fg }}
        >
          <span className="absolute inset-y-0 left-3 w-[3px] bg-current opacity-25" aria-hidden="true" />
          <div className="mono flex justify-between pl-3 text-[10px] font-bold opacity-80 sm:pl-4 sm:text-xs">
            <span>{book.year}</span>
            <span>№{String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="display mt-4 pl-3 text-[19px] leading-[1.02] sm:mt-6 sm:pl-4 sm:text-[28px]">{book.title}</h3>
          <p className="mt-auto pl-3 text-xs font-bold opacity-90 sm:pl-4 sm:text-sm">{book.author}</p>
        </div>
      </div>
    </button>
  );
}

// The book, opened: the cover swings over to become the left page and page 2 holds the takeaways
function OpenBook({ book, i, onClose }) {
  const [bg, fg] = COVERS[i % COVERS.length];
  const cover = useRef(null);
  const sheet = useRef(null);
  const back = useRef(null);
  const closeBtn = useRef(null);
  const closing = useRef(false);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReduced()) return onClose();
    animate(back.current, { opacity: [1, 0], duration: 380, delay: 220, ease: 'outQuad' });
    animate(sheet.current, { opacity: [1, 0], scale: [1, 0.94], duration: 380, delay: 220, ease: 'inQuad' });
    if (cover.current?.offsetParent) animate(cover.current, { rotateY: [-180, 0], duration: 520, ease: 'inOutCubic' });
    setTimeout(onClose, 600);
  }, [onClose]);

  useEffect(() => {
    const prev = document.activeElement;
    closeBtn.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    if (!prefersReduced()) {
      animate(back.current, { opacity: [0, 1], duration: 250, ease: 'outQuad' });
      animate(sheet.current, { y: [50, 0], scale: [0.94, 1], opacity: [0, 1], duration: 450, ease: 'outBack(1.3)' });
      if (cover.current?.offsetParent) animate(cover.current, { rotateY: [0, -180], duration: 1000, delay: 320, ease: 'inOutCubic' });
    } else if (cover.current) cover.current.style.transform = 'rotateY(-180deg)';
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      prev?.focus?.();
    };
  }, [close]);

  // Inside of the cover: what the book is, and where to get it
  const leftPage = (
    <div className="flex h-full flex-col p-6 sm:p-8" style={{ background: bg, color: fg }}>
      <div className="mono flex justify-between text-xs font-bold opacity-80">
        <span>{book.category}</span>
        <span>№{String(i + 1).padStart(2, '0')}</span>
      </div>
      <h2 id="book-title" className="display mt-5 text-3xl leading-[1.02] sm:text-4xl">{book.title}</h2>
      <p className="mt-2 text-sm font-bold opacity-90">{book.author} · {book.year}</p>
      <p className="mt-5 text-[15px] leading-relaxed opacity-90">{book.description}{/[.!?]$/.test(book.description) ? '' : '.'}</p>
      <a
        href={book.link}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto inline-flex items-center gap-1.5 self-start rounded-xl border-[2.5px] border-[#120d2b] bg-white px-3.5 py-2 text-sm font-bold text-[#120d2b] shadow-[3px_3px_0_#120d2b]"
      >
        Get the book <ArrowRight size={15} />
      </a>
    </div>
  );

  // Page 2: what I took away
  const rightPage = (
    <div className="flex h-full flex-col bg-[color:var(--surface)] p-6 sm:p-8">
      <p className="eyebrow">Page 2</p>
      <h3 className="mt-2 text-2xl font-extrabold">What I took away</h3>
      <ol className="mt-5 space-y-4">
        {(book.takeaways || []).map((t, k) => (
          <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-ink-2">
            <span className="display mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border-2 border-line bg-amber text-sm text-[#120d2b]" aria-hidden="true">{k + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-2 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="book-title">
      <div ref={back} className="absolute inset-0 bg-[rgba(10,6,25,0.55)] backdrop-blur-sm" onClick={close} aria-hidden="true" />
      <div ref={sheet} className="relative w-full max-w-[940px]">
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          className="absolute -top-3 right-0 z-30 grid h-10 w-10 -translate-y-full place-items-center rounded-xl border-[2.5px] border-line bg-[color:var(--surface)] shadow-[3px_3px_0_var(--shadow-ink)] sm:-right-3 sm:translate-y-0 sm:-top-4"
          aria-label="Close book"
        >
          <Close size={18} />
        </button>

        {/* Phones: one scrolling sheet, cover inside first, then page 2 */}
        <div className="max-h-[82vh] overflow-y-auto rounded-[22px] border-[3px] border-line shadow-[8px_8px_0_var(--shadow-ink)] md:hidden">
          {leftPage}
          <div className="border-t-[3px] border-line">{rightPage}</div>
        </div>

        {/* Wider screens: a two-page spread; the cover starts on the right and swings over */}
        <div className="relative hidden min-h-[480px] grid-cols-2 [perspective:2200px] md:grid">
          <div className="rounded-l-[22px] border-[3px] border-r-0 border-line bg-[color:var(--surface-2,var(--surface))] opacity-60" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-r-[22px] border-[3px] border-line shadow-[8px_8px_0_var(--shadow-ink)]">
            {rightPage}
            <span className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/15 to-transparent" aria-hidden="true" />
          </div>
          <div ref={cover} className="absolute inset-y-0 left-1/2 w-1/2 origin-left [transform-style:preserve-3d]">
            {/* front of the cover */}
            <div
              className="absolute inset-0 flex flex-col rounded-r-[22px] border-[3px] border-line p-8 [backface-visibility:hidden]"
              style={{ background: bg, color: fg }}
              aria-hidden="true"
            >
              <span className="absolute inset-y-0 left-4 w-[3px] bg-current opacity-25" />
              <div className="mono flex justify-between pl-5 text-xs font-bold opacity-80">
                <span>{book.year}</span>
                <span>№{String(i + 1).padStart(2, '0')}</span>
              </div>
              <p className="display mt-8 pl-5 text-4xl leading-[1.02]">{book.title}</p>
              <p className="mt-auto pl-5 text-sm font-bold opacity-90">{book.author}</p>
            </div>
            {/* inside of the cover: becomes the left page */}
            <div className="absolute inset-0 overflow-hidden rounded-l-[22px] border-[3px] border-line [backface-visibility:hidden] [transform:rotateY(180deg)]">
              {leftPage}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ComingSoon({ title, Icon }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-4 p-7 text-center sm:p-10" data-reveal="pop">
      <span data-wiggle className="grid h-16 w-16 place-items-center rounded-2xl border-[2.5px] border-line bg-amber text-[#120d2b] shadow-[4px_4px_0_var(--shadow-ink)]">
        <Icon size={30} />
      </span>
      <div>
        <h3 className="text-2xl font-extrabold">{title}</h3>
        <p className="mt-1 text-ink-2">Being written. Check back soon.</p>
      </div>
    </div>
  );
}

export default function Reading({ data }) {
  const books = data.books || [];
  const blogs = data.blogs || [];
  const papers = data.papers || [];
  const cats = useMemo(() => ['All', ...new Set(books.map((b) => b.category))], [books]);
  const [cat, setCat] = useState('All');
  const shelf = useRef(null);
  const first = useRef(true);
  const shown = books.filter((b) => cat === 'All' || b.category === cat);
  const [open, setOpen] = useState(null);
  const closeBook = useCallback(() => setOpen(null), []);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    animate(root.querySelectorAll('[data-wiggle]'), { rotate: [-8, 8], duration: 900, loop: true, alternate: true, ease: 'inOutSine' });
  });

  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (prefersReduced() || !shelf.current) return;
    animate(shelf.current.children, { y: [-60, 0], rotate: [-6, 0], opacity: [0, 1], duration: 800, delay: stagger(60), ease: 'outBounce' });
  }, [cat]);

  return (
    <div ref={root} className="page">
      <PageHeader title="Reading" lede="The books on my desk. Hover a cover to peek inside, click it to read what I took away." />
      {open && <OpenBook book={open} i={books.indexOf(open)} onClose={closeBook} />}

      <section className="wrap pb-16" aria-labelledby="books-h">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <h2 id="books-h" className="mr-3 inline-flex items-center gap-2 text-2xl font-extrabold"><Book size={24} /> Books</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`chip ${cat === c ? '!bg-violet !text-white' : ''}`}>{c}</button>
            ))}
          </div>
        </div>
        <div ref={shelf} className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4" data-stagger="up" data-step="70">
          {shown.map((b) => <BookCover key={b.id} book={b} i={books.indexOf(b)} onOpen={setOpen} />)}
        </div>
        <div className="mt-6 h-4 rounded-md border-[2.5px] border-line bg-[#8a5300] shadow-[5px_5px_0_var(--shadow-ink)]" aria-hidden="true" />
      </section>


      <section className="wrap grid gap-6 pb-10 md:grid-cols-2">
        {blogs.length ? (
          <div className="card p-6" data-reveal="up">
            <h2 className="text-2xl font-extrabold">Blogs</h2>
            <ul className="mt-4 space-y-3">
              {blogs.map((b) => (
                <li key={b.id}><a href={b.link} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-2 font-bold">{b.title} <LinkIcon size={14} /></a></li>
              ))}
            </ul>
          </div>
        ) : (
          <ComingSoon title="Blogs" Icon={Pen} />
        )}
        {papers.length ? (
          <div className="card p-6" data-reveal="up">
            <h2 className="text-2xl font-extrabold">Papers</h2>
            <ul className="mt-4 space-y-3">
              {papers.map((p) => (
                <li key={p.id}><a href={p.link} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-2 font-bold">{p.title} <LinkIcon size={14} /></a></li>
              ))}
            </ul>
          </div>
        ) : (
          <ComingSoon title="Papers" Icon={Book} />
        )}
      </section>
    </div>
  );
}
