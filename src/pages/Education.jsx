import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import { useAnime, revealAll, countUp, prefersReduced } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { Book, Calendar, Check, Link as LinkIcon } from '../components/icons';

const FACETS = ['var(--amber)', 'var(--teal)', 'var(--magenta)'];

function Semesters({ subjects }) {
  const [tab, setTab] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    if (prefersReduced() || !list.current) return;
    animate(list.current.children, { y: [16, 0], opacity: [0, 1], duration: 500, delay: stagger(40), ease: 'outExpo' });
  }, [tab]);
  if (!subjects?.length) return null;
  const multi = subjects.length > 1;
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2" role={multi ? 'tablist' : undefined}>
        <span className="eyebrow mr-2 inline-flex items-center gap-2"><Book size={15} /> Coursework</span>
        {multi && subjects.map((_, i) => (
          <button key={i} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
            className={`btn btn-sm !h-9 !px-3 ${tab === i ? 'btn-primary' : 'btn-glass'}`}>
            Sem {i + 1}
          </button>
        ))}
      </div>
      <ul ref={list} className="mt-4 grid gap-2 sm:grid-cols-2">
        {subjects[tab].map((s) => (
          <li key={s} className="rounded-xl border-2 border-line bg-surface px-3.5 py-2.5 text-[15px] font-semibold shadow-[2px_2px_0_var(--shadow-ink)]">{s}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Education({ data }) {
  const items = data.education || [];
  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    root.querySelectorAll('[data-count]').forEach((el) => countUp(el, reduce));
  });

  return (
    <div ref={root} className="page">
      <PageHeader title="Education" lede="A computer science base, a cloud computing master's, and a postgraduate program in GenAI and Agentic AI." />

      <section className="wrap space-y-12 pb-10" style={{ perspective: 1400 }}>
        {items.map((edu, i) => {
          const color = FACETS[i % FACETS.length];
          const gpa = edu.gpa?.match(/[\d.]+/)?.[0];
          return (
            <article key={edu.id} className="card overflow-hidden !p-0" data-reveal="tilt">
              <div className="flex flex-wrap items-center gap-5 border-b-[2.5px] border-line p-6 sm:p-8" style={{ background: `color-mix(in srgb, ${color} 85%, transparent)`, color: '#120d2b' }}>
                {edu.logo && <img src={getAssetPath(edu.logo)} alt={`${edu.institution} logo`} loading="lazy" className="h-20 w-20 rounded-2xl border-[2.5px] border-[#120d2b] bg-white object-contain p-1.5" />}
                <div className="min-w-0 flex-1">
                  <div className="mono inline-flex items-center gap-1.5 text-sm font-bold"><Calendar size={15} /> {edu.startDate} — {edu.endDate}</div>
                  <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{edu.degree}</h2>
                  <p className="text-lg font-bold">{edu.field}</p>
                  {edu.website ? (
                    <a href={edu.website} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-1.5 font-semibold">{edu.institution} <LinkIcon size={14} /></a>
                  ) : (
                    <span className="font-semibold">{edu.institution}</span>
                  )}
                </div>
                {gpa && (
                  <div className="rounded-2xl border-[2.5px] border-[#120d2b] bg-white px-5 py-3 text-center shadow-[4px_4px_0_#120d2b]">
                    <div className="display text-5xl" data-count={gpa}>{gpa}</div>
                    <div className="mono text-xs font-bold">CGPA / 10</div>
                  </div>
                )}
              </div>

              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
                <div>
                  <p className="text-[17px] leading-relaxed text-ink-2">{edu.description}</p>
                  <Semesters subjects={edu.subjects} />
                </div>
                <div>
                  {edu.highlights?.length > 0 && (
                    <>
                      <p className="eyebrow">Focus areas</p>
                      <ul className="mt-3 space-y-2" data-stagger="left" data-step="60">
                        {edu.highlights.map((h) => (
                          <li key={h} className="flex gap-2.5 font-medium"><Check size={18} className="mt-0.5 shrink-0 text-teal-ink" />{h}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {edu.otherSkills?.length > 0 && (
                    <>
                      <p className="eyebrow mt-6">Picked up along the way</p>
                      <div className="mt-3 flex flex-wrap gap-2" data-stagger="pop" data-step="35">
                        {edu.otherSkills.map((s) => <span key={s} className="chip">{s}</span>)}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
