import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import { useAnime, revealAll, prefersReduced } from '../lib/motion';
import { ArrowRight, Book, Pen, Link as LinkIcon } from '../components/icons';

const COVERS = [
  ['var(--violet)', '#fff'], ['var(--amber)', '#120d2b'], ['var(--magenta)', '#fff'], ['var(--teal)', '#120d2b'],
  ['var(--cyan)', '#120d2b'], ['var(--coral)', '#120d2b'], ['#120d2b', '#ffb000'],
];

function BookCover({ book, i }) {
  const [bg, fg] = COVERS[i % COVERS.length];
  return (
    <a href={book.link} target="_blank" rel="noopener noreferrer" className="group block" aria-label={`${book.title} by ${book.author} (opens in a new tab)`}>
      <div className="relative aspect-[3/4] w-full [perspective:1400px]">
        {/* the page behind the cover */}
        <div className="absolute inset-0 flex flex-col rounded-r-xl rounded-l-sm border-[2.5px] border-line bg-surface p-3.5 shadow-[5px_5px_0_var(--shadow-ink)] sm:p-5 sm:shadow-[7px_7px_0_var(--shadow-ink)]">
          <p className="eyebrow">{book.category}</p>
          <p className="mt-2 line-clamp-6 text-[13px] font-medium leading-relaxed text-ink-2 sm:mt-3 sm:text-[15px]">{book.description}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 self-end font-bold text-accent-ink">Read more <ArrowRight size={16} /></span>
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
    </a>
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
      <PageHeader title="Reading" lede="The books on my desk. Hover a cover to open it." />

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
          {shown.map((b) => <BookCover key={b.id} book={b} i={books.indexOf(b)} />)}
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
