import { useRef } from 'react';
import { animate, onScroll } from 'animejs';
import PageHeader from '../components/PageHeader';
import Expand from '../components/Expand';
import { useAnime, revealAll } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { ArrowRight, Calendar, Check, Link as LinkIcon, Pin } from '../components/icons';

const FACETS = ['var(--violet)', 'var(--magenta)', 'var(--coral)', 'var(--amber)', 'var(--teal)', 'var(--cyan)'];

export default function Work({ data }) {
  const jobs = data.work || [];
  const rail = useRef(null);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    // The rail draws itself as you scroll down the timeline
    animate(rail.current, {
      scaleY: [0, 1],
      ease: 'linear',
      autoplay: onScroll({ target: rail.current.parentElement, enter: 'center top', leave: 'bottom-=20% bottom', sync: 0.3 }),
    });
    root.querySelectorAll('[data-node]').forEach((n) => {
      animate(n, {
        scale: [0, 1],
        rotate: [-90, 45],
        duration: 900,
        ease: 'outElastic(1, .55)',
        autoplay: onScroll({ target: n, enter: 'center-=5% top', repeat: false }),
      });
    });
  });

  return (
    <div ref={root} className="page">
      <PageHeader title="Work" lede={data.workExperience?.subtitle} />

      <section className="wrap relative pb-10" aria-label="Experience timeline">
        <div className="absolute bottom-0 left-[34px] top-0 w-[5px] rounded-full bg-[color-mix(in_srgb,var(--text-1)_12%,transparent)] sm:left-[42px]" aria-hidden="true">
          <div ref={rail} className="h-full w-full origin-top rounded-full" style={{ background: 'linear-gradient(var(--violet), var(--magenta), var(--amber), var(--teal))' }} />
        </div>

        <ol className="space-y-14">
          {jobs.map((job, i) => {
            const color = FACETS[i % FACETS.length];
            const steps = job.positions?.length ? [...job.positions] : null;
            return (
              <li key={job.id} className="relative pl-16 sm:pl-24">
                <span data-node className="absolute left-[22px] top-8 h-7 w-7 rotate-45 rounded-md border-[3px] border-line sm:left-[30px]" style={{ background: color }} aria-hidden="true" />
                <article className="card p-6 sm:p-8" data-reveal="right">
                  <div className="flex flex-wrap items-start gap-5">
                    {job.logo && (
                      <img src={getAssetPath(job.logo)} alt={`${job.company} logo`} loading="lazy" className="h-16 w-16 rounded-2xl border-[2.5px] border-line bg-white object-contain p-1.5 shadow-[3px_3px_0_var(--shadow-ink)] sm:h-20 sm:w-20" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="sticker !py-1" style={{ background: color, color: color === 'var(--violet)' || color === 'var(--magenta)' ? '#fff' : '#120d2b' }}>
                          {job.endDate === 'Present' ? 'Now' : `#${String(jobs.length - i).padStart(2, '0')}`}
                        </span>
                        <span className="mono inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2"><Calendar size={15} /> {job.startDate} — {job.endDate}</span>
                      </div>
                      <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{job.position}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-lg">
                        {job.website ? (
                          <a href={job.website} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-1.5 font-bold text-accent-ink">
                            {job.company} <LinkIcon size={15} />
                          </a>
                        ) : (
                          <span className="font-bold text-accent-ink">{job.company}</span>
                        )}
                        <span className="inline-flex items-center gap-1.5 text-sm text-ink-3"><Pin size={15} /> {job.location}</span>
                      </div>
                    </div>
                  </div>

                  {steps && steps.length > 1 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Promotions">
                      {steps.map((p, k) => (
                        <span key={p.title} className="contents">
                          <span className={`chip ${k === steps.length - 1 ? '!bg-amber !text-[#120d2b]' : ''}`}>
                            {p.title} <span className="mono text-xs font-medium opacity-70">{p.startDate.split(' ')[1]}</span>
                          </span>
                          {k < steps.length - 1 && <ArrowRight size={18} className="text-ink-3" />}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="mt-6 text-[17px] leading-relaxed text-ink-2">{job.description}</p>

                  {job.achievements?.length > 0 && (
                    <Expand label="What I delivered" count={job.achievements.length}>
                      <ul className="mt-5 space-y-3">
                        {job.achievements.map((a, k) => (
                          <li key={k} data-item className="flex gap-3 rounded-xl border-2 border-[color-mix(in_srgb,var(--text-1)_15%,transparent)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] p-3.5">
                            <Check size={18} className="mt-0.5 shrink-0 text-teal-ink" />
                            <span className="leading-relaxed">{a}</span>
                          </li>
                        ))}
                      </ul>
                    </Expand>
                  )}

                  {job.technologies?.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2" data-stagger="pop" data-step="30">
                      {job.technologies.map((t) => <span key={t} className="chip">{t}</span>)}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
