import { useRef } from 'react';
import { animate, onScroll, splitText, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import CareerTimeline from '../components/CareerTimeline';
import { useAnime, revealAll } from '../lib/motion';
import { Mail, Phone, Pin, profileIcon, ArrowRight, Sparkles } from '../components/icons';

const FACETS = ['var(--violet)', 'var(--magenta)', 'var(--coral)', 'var(--amber)', 'var(--teal)', 'var(--cyan)'];

export default function About({ data }) {
  const { about = {}, personal = {} } = data;
  const statement = useRef(null);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    // The statement lights up word by word as you scroll through it
    const split = splitText(statement.current, { words: true });
    animate(split.words, {
      opacity: [0.14, 1],
      delay: stagger(30),
      ease: 'linear',
      autoplay: onScroll({ target: statement.current, enter: 'bottom-=10% top', leave: 'center+=10% bottom', sync: 0.25 }),
    });
    // Highlight numbers spin in
    root.querySelectorAll('[data-hl]').forEach((el) => {
      animate(el.querySelector('[data-num]'), {
        rotate: [-180, 0],
        scale: [0.2, 1],
        duration: 1000,
        ease: 'outElastic(1, .6)',
        autoplay: onScroll({ target: el, enter: 'bottom-=60 top', repeat: false }),
      });
    });
    return () => split.revert();
  });

  return (
    <div ref={root} className="page">
      <PageHeader title="About me" lede="Engineer by trade, forward-deployed by choice. I sit with customers, then ship the systems they need." />

      <section className="wrap py-10" aria-label="Story">
        <p ref={statement} className="max-w-5xl text-[18px] font-bold leading-[1.4] tracking-tight sm:text-[26px] sm:leading-[1.35] lg:text-[28px]">
          {about.description}
        </p>
      </section>

      <CareerTimeline work={data.work} education={data.education} certifications={data.certifications} projects={data.projects} />

      <section className="wrap grid gap-6 py-12 sm:py-16 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="display mb-6 text-4xl uppercase sm:mb-8 sm:text-6xl" data-reveal="left">Highlights</h2>
          <ol className="space-y-4 sm:space-y-5">
            {about.highlights?.map((h, i) => (
              <li key={i} data-hl data-reveal={i % 2 ? 'right' : 'left'} className="card flex gap-3.5 p-4 sm:gap-5 sm:p-6">
                <span data-num className="display grid h-10 w-10 shrink-0 place-items-center rounded-lg border-[2.5px] border-line text-lg sm:h-14 sm:w-14 sm:rounded-xl sm:text-2xl text-[#120d2b] shadow-[3px_3px_0_var(--shadow-ink)]" style={{ background: FACETS[i % FACETS.length] }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="self-center text-[15px] font-medium leading-relaxed text-ink-1 sm:text-[17px]">{h}</p>
              </li>
            ))}
          </ol>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="card-solid p-6" data-reveal="pop">
            <p className="eyebrow">Reach me</p>
            <ul className="mt-4 space-y-3 font-semibold">
              {personal.email && (
                <li><a className="link-u inline-flex items-center gap-3 break-all" href={`mailto:${personal.email}`}><Mail size={18} />{personal.email}</a></li>
              )}
              {personal.phone && (
                <li><a className="link-u inline-flex items-center gap-3" href={`tel:${personal.phone}`}><Phone size={18} />{personal.phone}</a></li>
              )}
              {personal.location && <li className="inline-flex items-center gap-3"><Pin size={18} />{personal.location}</li>}
            </ul>
          </div>

          {about.profiles?.length > 0 && (
            <div className="card p-6" data-reveal="pop" data-delay="120">
              <p className="eyebrow">Profiles</p>
              <div className="mt-4 flex flex-col gap-3">
                {about.profiles.map((p) => {
                  const Icon = profileIcon(p.icon);
                  return (
                    <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-glass btn-sm justify-between">
                      <span className="inline-flex items-center gap-3"><Icon size={18} /> {p.name}</span>
                      <ArrowRight size={16} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-[22px] border-[2.5px] border-line bg-violet p-6 text-white shadow-[6px_6px_0_var(--shadow-ink)]" data-reveal="pop" data-delay="240">
            <p className="mono flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]"><Sparkles size={16} /> Curious about</p>
            <div className="mt-4 flex flex-wrap gap-2" data-stagger="pop" data-step="50">
              {about.interests?.map((t) => (
                <span key={t} className="chip !text-[13px]">{t}</span>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
