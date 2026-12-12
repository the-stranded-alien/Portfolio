import { Link } from 'react-router-dom';
import { animate, stagger } from 'animejs';
import { useAnime } from '../lib/motion';
import { SECTIONS } from '../lib/sections';
import { ArrowRight } from '../components/icons';

// Same look as every section: sticker, giant title, then a way back in.
export default function NotFound() {
  const root = useAnime(({ root, reduce }) => {
    if (reduce) return;
    animate(root.querySelectorAll('[data-digit]'), {
      y: [-120, 0], rotate: () => [Math.random() * 40 - 20, 0], opacity: [0, 1],
      duration: 1100, delay: stagger(110, { start: 200 }), ease: 'outElastic(1, .55)',
    });
    animate(root.querySelectorAll('[data-nf]'), { y: [24, 0], opacity: [0, 1], duration: 800, delay: stagger(60, { start: 600 }), ease: 'outExpo' });
  });

  return (
    <section ref={root} className="wrap pb-16 pt-28 sm:pt-40" aria-labelledby="nf-title">
      <div className="sticker mb-6 -rotate-3" style={{ background: 'var(--coral)' }}>Error / 404</div>
      <h1 id="nf-title" className="display flex text-[34vw] uppercase leading-[0.8] sm:text-[14rem] lg:text-[18rem]" aria-label="404: page not found">
        {['4', '0', '4'].map((d, i) => (
          <span key={i} data-digit className="inline-block" style={{ color: i === 1 ? 'var(--violet)' : undefined }}>{d}</span>
        ))}
      </h1>
      <p data-nf className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 sm:text-xl">
        This page isn't here. It may have moved, or the link has a typo. Everything else is one click away.
      </p>
      <div data-nf className="mt-8">
        <Link to="/" className="btn btn-primary">
          Back to home <ArrowRight size={18} />
        </Link>
      </div>
      <nav data-nf aria-label="All sections" className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SECTIONS.slice(1).map((s) => (
          <Link
            key={s.path}
            to={s.path}
            className="brutal brutal-hover block rounded-[14px] bg-[color:var(--surface)] p-4"
          >
            <span className="mono flex items-center gap-2 text-xs font-bold text-ink-3"><i className="h-2.5 w-2.5 rounded-full border-2 border-line" style={{ background: s.hex }} />{s.num}</span>
            <span className="block text-lg font-extrabold">{s.name}</span>
            <span className="block text-sm text-ink-3">{s.blurb}</span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
