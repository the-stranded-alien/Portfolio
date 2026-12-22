import { useRef, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { useAnime, revealAll, countUp } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { isUpcoming } from '../lib/timeline';
import { Book, Calendar, Certificate, Check } from '../components/icons';

const FACETS = ['var(--amber)', 'var(--teal)', 'var(--magenta)'];

function Semesters({ subjects, label = 'Sem' }) {
  if (!subjects?.length) return null;
  const multi = subjects.length > 1;
  return (
    <div className="mt-6">
      <span className="eyebrow inline-flex items-center gap-2"><Book size={15} /> Coursework</span>
      <div className="mt-4 space-y-5">
        {subjects.map((group, i) => (
          <div key={i}>
            {multi && (
              <span className="mono inline-block rounded-md border-2 border-line bg-violet px-2 py-0.5 text-xs font-bold text-white shadow-[2px_2px_0_var(--shadow-ink)]">
                {label.toUpperCase()} {i + 1}
              </span>
            )}
            <ul className={`${multi ? 'mt-3 ' : ''}grid gap-2 sm:grid-cols-2`} data-stagger="up" data-step="40">
              {group.map((s) => (
                <li key={s} className="rounded-xl border-2 border-line bg-surface px-3 py-2 text-sm font-semibold shadow-[2px_2px_0_var(--shadow-ink)] sm:px-3.5 sm:py-2.5 sm:text-[15px]">{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

// School years: a compact card, two side by side
function SchoolCard({ edu, color }) {
  const gpa = edu.gpa?.match(/[\d.]+/)?.[0];
  const pct = /%/.test(edu.gpa || '');
  return (
    <article className="card flex h-full flex-col overflow-hidden !p-0" data-reveal="up">
      <div className="flex items-center gap-3 border-b-[2.5px] border-line px-4 py-3 sm:px-5" style={{ background: `color-mix(in srgb, ${color} 85%, transparent)`, color: '#120d2b' }}>
        {edu.logo && <img src={getAssetPath(edu.logo)} alt={`${edu.institution} logo`} width="44" height="44" loading="lazy" decoding="async" className="h-11 w-11 shrink-0 rounded-xl border-2 border-[#120d2b] bg-white object-contain p-1 shadow-[2px_2px_0_#120d2b]" />}
        <div className="min-w-0 flex-1">
          <div className="mono inline-flex items-center gap-1 text-[11px] font-bold"><Calendar size={12} /> {edu.startDate} — {edu.endDate}</div>
          <h3 className="text-lg font-extrabold leading-tight sm:text-xl">{edu.degree}</h3>
        </div>
        {gpa && (
          <div className="shrink-0 rounded-xl border-2 border-[#120d2b] bg-white px-2.5 py-1 text-center shadow-[2px_2px_0_#120d2b]">
            <div className="display text-xl leading-none" data-count={gpa} data-suffix={pct ? '%' : undefined}>{gpa}{pct ? '%' : ''}</div>
            <div className="mono mt-0.5 text-[9px] font-bold">{pct ? 'PERCENT' : 'CGPA / 10'}</div>
          </div>
        )}
      </div>
      <div className="flex-1 px-4 py-3 sm:px-5">
        <p className="text-sm font-bold">{edu.field}</p>
        {edu.website ? (
          <a href={edu.website} target="_blank" rel="noopener noreferrer" className="link-u mt-0.5 inline-flex items-center gap-1 text-[15px] font-extrabold">{edu.institution}</a>
        ) : (
          <span className="mt-0.5 inline-block text-[15px] font-extrabold">{edu.institution}</span>
        )}
      </div>
    </article>
  );
}

// "BITS Pilani [BITS Pilani Digital]": the college and the programme each link to their own site
function Institution({ edu }) {
  const [, main, program] = edu.institution.match(/^(.*?)(?:\s*\[(.*)\])?$/);
  const ext = (href, text) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link-u">{text}</a>
  );
  return (
    <div className="mt-1.5">
      <p className="text-lg font-extrabold leading-tight sm:text-[26px]">
        {edu.website ? ext(edu.website, main) : main}
        {program && <> [{edu.programWebsite ? ext(edu.programWebsite, program) : program}]</>}
      </p>
      {edu.certificateLink && (
        <a href={edu.certificateLink} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary mt-3"><Certificate size={15} /> View certificate</a>
      )}
    </div>
  );
}

// The college logo. When the programme has its own logo (BITS WILP, BITS Pilani Digital),
// hovering or tapping flips the tile to show it.
function CollegeLogo({ edu }) {
  const [flipped, setFlipped] = useState(false);
  const pointer = useRef('');
  const tile = 'absolute inset-0 overflow-hidden rounded-2xl border-[2.5px] border-[#120d2b] shadow-[3px_3px_0_#120d2b] [backface-visibility:hidden] sm:shadow-[4px_4px_0_#120d2b]';
  const size = 'h-24 w-24 sm:h-36 sm:w-36';
  if (!edu.altLogo) {
    return <img src={getAssetPath(edu.logo)} alt={`${edu.institution} logo`} width="144" height="144" loading="lazy" decoding="async" className={`${size} shrink-0 rounded-2xl border-[2.5px] border-[#120d2b] bg-white object-contain p-1.5 shadow-[3px_3px_0_#120d2b] sm:p-2 sm:shadow-[4px_4px_0_#120d2b]`} />;
  }
  return (
    <button
      type="button"
      // Mouse users flip by hovering; taps and the keyboard toggle on click
      onPointerDown={(e) => { pointer.current = e.pointerType; }}
      onClick={(e) => { if (e.detail === 0 || pointer.current !== 'mouse') setFlipped((f) => !f); }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setFlipped(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setFlipped(false)}
      className={`group relative ${size} shrink-0 [perspective:700px]`}
      aria-label={`${edu.institution} logo: flip to see the programme logo`}
      aria-pressed={flipped}
    >
      <span className={`absolute inset-0 transition-transform duration-700 [transform-style:preserve-3d] [transition-timing-function:cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
        <span className={`${tile} bg-white p-1.5 sm:p-2`}>
          <img src={getAssetPath(edu.logo)} alt="" width="144" height="144" loading="lazy" decoding="async" className="h-full w-full object-contain" />
        </span>
        <span className={`${tile} grid place-items-center px-1.5 [transform:rotateY(180deg)]`} style={{ background: edu.altLogoBg || '#fff' }}>
          <img src={getAssetPath(edu.altLogo)} alt="" width="240" height="108" loading="lazy" decoding="async" className="w-full object-contain" />
        </span>
      </span>
    </button>
  );
}

export default function Education({ data }) {
  const all = data.education || [];
  // Degrees get the full treatment; Class X and XII sit in one compact row underneath
  const items = all.filter((e) => !/class/i.test(e.degree));
  const school = all.filter((e) => /class/i.test(e.degree));
  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    root.querySelectorAll('[data-count]').forEach((el) => countUp(el, reduce));
  });

  return (
    <div ref={root} className="page">
      <PageHeader title="Education" lede="A computer science base, a cloud computing master's, a postgraduate program in GenAI and Agentic AI, and next, an M.Sc. in Data Science & AI." />

      <section className="wrap space-y-8 pb-10 sm:space-y-12" style={{ perspective: 1400 }}>
        {items.map((edu, i) => {
          const color = FACETS[i % FACETS.length];
          const gpa = edu.gpa?.match(/[\d.]+/)?.[0];
          const pct = /%/.test(edu.gpa || '');
          return (
            <article key={edu.id} className="card overflow-hidden !p-0" data-reveal="tilt">
              <div className="flex flex-wrap items-center gap-4 border-b-[2.5px] border-line p-4 sm:gap-6 sm:p-8" style={{ background: `color-mix(in srgb, ${color} 85%, transparent)`, color: '#120d2b' }}>
                {edu.logo && <CollegeLogo edu={edu} />}
                <div className="min-w-0 flex-1">
                  <div className="mono inline-flex items-center gap-1.5 text-sm font-bold sm:text-base"><Calendar size={16} /> {isUpcoming(edu.startDate) ? `Starts ${edu.startDate} · Ends ${edu.endDate}` : `${edu.startDate} — ${edu.endDate}`}</div>
                  <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">{edu.degree}</h2>
                  <p className="mt-0.5 text-[20px] font-extrabold leading-snug sm:text-[30px]">{edu.field}</p>
                  <Institution edu={edu} />
                </div>
                {gpa && (
                  <div className="flex items-baseline gap-2 rounded-2xl border-[2.5px] border-[#120d2b] bg-white px-3 py-1.5 text-center shadow-[3px_3px_0_#120d2b] sm:block sm:px-5 sm:py-3 sm:shadow-[4px_4px_0_#120d2b]">
                    <div className="display text-3xl sm:text-5xl" data-count={gpa} data-suffix={pct ? '%' : undefined}>{gpa}{pct ? '%' : ''}</div>
                    <div className="mono text-xs font-bold">{pct ? 'PERCENTAGE' : 'CGPA / 10'}</div>
                  </div>
                )}
              </div>

              <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
                <div>
                  <p className="text-[15px] leading-relaxed text-ink-2 sm:text-[17px]">{edu.description}</p>
                  <Semesters subjects={edu.subjects} label={edu.termLabel} />
                </div>
                <div>
                  {edu.highlights?.length > 0 && (
                    <>
                      <p className="eyebrow">Focus areas</p>
                      <ul className="mt-3 space-y-2" data-stagger="left" data-step="60">
                        {edu.highlights.map((h) => (
                          <li key={h} className="flex gap-2.5 text-[15px] font-medium sm:text-base"><Check size={18} className="mt-0.5 shrink-0 text-teal-ink" />{h}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {edu.specialisations?.map((sp) => (
                    <div key={sp.name}>
                      <p className="eyebrow mt-6">{sp.name} courses</p>
                      <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2" data-stagger="pop" data-step="35">
                        {sp.courses.map((s) => <span key={s} className="chip">{s}</span>)}
                      </div>
                    </div>
                  ))}
                  {edu.otherSkills?.length > 0 && (
                    <>
                      <p className="eyebrow mt-6">Picked up along the way</p>
                      <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2" data-stagger="pop" data-step="35">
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

      {school.length > 0 && (
        <section className="wrap pb-10" aria-labelledby="school-h">
          <h2 id="school-h" className="eyebrow mb-4">School</h2>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {school.map((edu, k) => <SchoolCard key={edu.id} edu={edu} color={FACETS[(items.length + k) % FACETS.length]} />)}
          </div>
        </section>
      )}
    </div>
  );
}
