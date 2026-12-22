import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import CardFlip from '../components/vendor/kokonut/card-flip';
import TiltedCard from '../components/vendor/reactbits/TiltedCard';
import { useAnime, revealAll } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { Calendar, Certificate, Check, Github, Hourglass, Link as LinkIcon, Time } from '../components/icons';

const FACETS = ['var(--violet)', 'var(--magenta)', 'var(--amber)', 'var(--teal)', 'var(--cyan)', 'var(--coral)'];
const onDark = (c) => c === 'var(--violet)' || c === 'var(--magenta)';

const prettyDate = (d) => {
  if (/^\d{4}-\d{2}$/.test(d || '')) {
    const [y, m] = d.split('-');
    return new Date(Number(y), Number(m) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  }
  return d;
};

function Front({ cert, color }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b-[2.5px] border-line px-4 py-3" style={{ background: color, color: onDark(color) ? '#fff' : '#120d2b' }}>
        <span className="mono text-xs font-bold tracking-[0.12em]">CERTIFIED</span>
        <Certificate size={18} />
      </div>
      <div className="relative min-h-0 flex-1">
        {cert.logo ? (
          <div className="absolute inset-0 m-3 overflow-hidden rounded-xl border-[2.5px] border-line bg-white">
            <img src={getAssetPath(cert.logo)} alt="" width="640" height="460" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-contain p-1" />
          </div>
        ) : (
          // No certificate image: a typographic issuer tile in the same space
          <div className="absolute inset-0 m-3 grid place-items-center rounded-xl border-[2.5px] border-line text-center" style={{ background: `color-mix(in srgb, ${color} 16%, var(--surface))` }}>
            <div className="px-3">
              <div className="mono text-[11px] font-bold tracking-[0.2em] text-ink-3">ISSUED BY</div>
              <div className="display mt-1 text-[26px] uppercase leading-none">{cert.institute}</div>
              <div className="mono mt-2 inline-flex items-center gap-1 rounded-md border-2 border-line bg-surface px-2 py-0.5 text-[11px] font-bold"><Certificate size={12} /> VERIFIED</div>
            </div>
          </div>
        )}
      </div>
      <div className="flex-none border-t-[2.5px] border-dashed border-line p-4">
        <h3 className="line-clamp-2 h-[2.5em] text-lg font-extrabold leading-[1.25] tracking-tight" title={cert.title}>{cert.title}</h3>
        <p className="mt-1 truncate text-sm font-semibold text-ink-2">{[cert.instructor, cert.institute].filter(Boolean).join(' · ')}</p>
        <div className="mono mt-3 flex h-4 items-center justify-between text-xs font-bold text-ink-3">
          <span className="inline-flex items-center gap-1"><Calendar size={13} /> {prettyDate(cert.date)}</span>
          {cert.duration && <span className="inline-flex items-center gap-1"><Time size={13} /> {cert.duration}</span>}
        </div>
      </div>
    </div>
  );
}

// Planned exams: badge art; if the file isn't there yet, a typographic badge stands in.
function Badge({ cert }) {
  const [broken, setBroken] = useState(!cert.logo);
  if (broken) {
    const level = /professional/i.test(cert.title) ? 'Professional' : /associate/i.test(cert.title) ? 'Associate' : 'Certified';
    const claude = /anthropic/i.test(cert.institute || '');
    const name = cert.title
      .replace(/^(AWS|Claude) Certified\s*/i, '')
      .replace(/\s*[–-]?\s*(Associate|Professional)\s*$/i, '');
    // Issuer colours: AWS squid-ink and orange, Anthropic cream and clay
    const theme = claude
      ? { bg: '#f0eee6', fg: '#141413', accent: '#d97757', onAccent: '#fff', kicker: 'CLAUDE CERTIFIED' }
      : { bg: '#232f3e', fg: '#fff', accent: '#ff9900', onAccent: '#232f3e', kicker: 'AWS CERTIFIED' };
    return (
      <div className="absolute inset-0">
        <div className="grid h-full w-full place-items-center rounded-xl border-2 border-line p-3 text-center" style={{ background: theme.bg, color: theme.fg }}>
          <div>
            <div className="mono text-[11px] font-bold tracking-[0.14em]" style={{ color: theme.accent }}>{theme.kicker}</div>
            <div className="mt-1.5 text-lg font-extrabold leading-tight">{name}</div>
            <div className="mono mt-2 inline-block rounded-md px-2 py-0.5 text-xs font-bold" style={{ background: theme.accent, color: theme.onAccent }}>{level.toUpperCase()}</div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden rounded-xl border-2 border-line bg-white">
      <img src={getAssetPath(cert.logo)} alt={`${cert.title} badge`} width="400" height="400" loading="lazy" decoding="async" onError={() => setBroken(true)} className="h-full w-full scale-[1.45] object-contain" draggable={false} />
    </div>
  );
}

function Back({ cert, color }) {
  return (
    <div className="flex h-full flex-col p-5" style={{ background: `color-mix(in srgb, ${color} 18%, var(--surface))` }}>
      <p className="eyebrow">Skills covered</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {cert.skills?.map((s) => (
          <span key={s} className="rounded-md border-2 border-line bg-surface px-2 py-0.5 text-xs font-bold">{s}</span>
        ))}
      </div>
      <div className="mt-auto flex flex-col gap-2">
        {cert.certificateLink && (
          <a href={cert.certificateLink} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary w-full"><LinkIcon size={16} /> Certificate</a>
        )}
        {cert.githubLink && (
          <a href={cert.githubLink} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-glass w-full"><Github size={16} /> Course code</a>
        )}
        {!cert.certificateLink && !cert.githubLink && <p className="text-sm text-ink-3">Completed {prettyDate(cert.date)}</p>}
      </div>
    </div>
  );
}

// A headline certification (a passed exam with a score), shown big above the grid.
// The badge sits in the top-right corner, beside the title.
function Featured({ cert }) {
  return (
    <article className="card relative flex h-full flex-col overflow-hidden p-5 sm:p-6" data-reveal="up">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber opacity-25 blur-3xl" aria-hidden="true" />
      <img
        src={getAssetPath(cert.logo)}
        alt={`${cert.title} badge`}
        width="160"
        height="160"
        decoding="async"
        draggable={false}
        className="absolute right-4 top-4 h-28 w-28 rounded-2xl border-[2.5px] border-line bg-white object-contain p-1.5 shadow-[4px_4px_0_var(--shadow-ink)] transition-transform duration-500 hover:rotate-[6deg] hover:scale-105 sm:right-5 sm:top-5 sm:h-40 sm:w-40"
      />
      <div className="relative h-60 pr-32 sm:pr-48">
        <span className="sticker bg-amber !py-1 text-[#120d2b]"><Check size={14} /> {cert.score ? 'Passed' : 'Completed'} · {cert.date}</span>
        <h3 className="mt-3 text-[22px] font-extrabold leading-[1.1] tracking-tight sm:text-[28px]">{cert.title}</h3>
        <p className="mt-1 text-base font-bold text-accent-ink">{cert.institute}</p>
      </div>
      <dl className="relative mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-[2.5px] border-dashed border-line pt-4 text-sm">
        {cert.score && (
          <div className="flex items-baseline gap-1.5">
            <dt className="mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">Score</dt>
            <dd className="font-extrabold text-accent-ink">{cert.score}/{cert.scoreMax}</dd>
          </div>
        )}
        <div className="flex items-baseline gap-1.5">
          <dt className="mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">Issued</dt>
          <dd className="font-bold">{cert.date}</dd>
        </div>
        {cert.expires && (
          <div className="flex items-baseline gap-1.5">
            <dt className="mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">Valid till</dt>
            <dd className="font-bold">{cert.expires}</dd>
          </div>
        )}
      </dl>
      {cert.skills?.length > 0 && (
        <div className="relative mt-4 flex flex-wrap gap-1.5">
          {cert.skills.map((sk) => <span key={sk} className="chip">{sk}</span>)}
        </div>
      )}
      {cert.certificateLink && (
        <div className="relative mt-auto pt-5">
          <a href={cert.certificateLink} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary"><LinkIcon size={16} /> {cert.score ? 'Verify on Credly' : 'View certificate'}</a>
        </div>
      )}
    </article>
  );
}

// "Q4 2026" → the last day of that quarter
const quarterEnd = (q) => {
  const m = /Q([1-4])\s*(\d{4})/.exec(q || '');
  return m ? new Date(Number(m[2]), Number(m[1]) * 3, 0, 23, 59) : null;
};
// "Q1 2027" → the first day of that quarter, where the exam's marker sits on the roadmap
const quarterStart = (q) => {
  const m = /Q([1-4])\s*(\d{4})/.exec(q || '');
  return m ? new Date(Number(m[2]), (Number(m[1]) - 1) * 3, 1) : null;
};
const DAY = 864e5;
function countdown(q, now = new Date()) {
  const end = quarterEnd(q);
  if (!end) return null;
  const days = Math.ceil((end - now) / DAY);
  if (days < 0) return { days, text: 'Wrapping up' };
  if (days <= 45) return { days, text: `${days} day${days === 1 ? '' : 's'} to go` };
  return { days, text: `~${Math.round(days / 30.4)} months to go` };
}

// A track from today to the last target date, one marker per planned exam
function Roadmap({ certs }) {
  const now = new Date();
  const starts = certs.map((c) => quarterStart(c.expectedDate)).filter(Boolean);
  if (!starts.length) return null;
  const last = Math.max(...starts.map(Number));
  const span = Math.max(last - now, DAY);
  const at = (d) => `${Math.min(100, Math.max(0, ((d - now) / span) * 100)) * 0.92 + 4}%`;
  // Exams planned for the same quarter share one marker: "01 · 02"
  const groups = [];
  certs.forEach((c, i) => {
    const start = quarterStart(c.expectedDate);
    if (!start) return;
    const g = groups.find((x) => x.quarter === c.expectedDate);
    if (g) g.numbers.push(i + 1);
    else groups.push({ quarter: c.expectedDate, start, numbers: [i + 1] });
  });
  return (
    <div className="card mb-10 px-5 pb-6 pt-5 sm:px-8" data-reveal="up">
      <div className="mono flex justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-ink-3">
        <span>Today</span>
        <span>{certs[certs.length - 1].expectedDate}</span>
      </div>
      <div className="relative mt-10 h-3 rounded-full border-[2.5px] border-line bg-[color:var(--surface-2)]">
        <span className="absolute -left-1 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-[2.5px] border-line bg-magenta" aria-hidden="true" />
        {groups.map((g, k) => {
          const cd = countdown(g.quarter, now);
          return (
            <div key={g.quarter} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: at(g.start) }}>
              <span className="display flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border-[2.5px] border-line bg-amber px-1.5 text-sm text-[#120d2b] shadow-[3px_3px_0_var(--shadow-ink)]">
                {g.numbers.map((n) => String(n).padStart(2, '0')).join(' · ')}
              </span>
              <span className={`mono absolute w-max whitespace-nowrap text-[11px] font-bold ${k % 2 ? 'top-10' : 'bottom-10'} ${
                k === 0 ? 'left-0' : k === groups.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'
              }`}>
                {g.quarter} · <span className="text-magenta-ink">{cd?.text}</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="h-6" />
    </div>
  );
}

export default function Certifications({ data }) {
  const { certifications: all = [], plannedCertifications = [] } = data;
  const featured = all.filter((c) => c.featured).sort((a, b) => new Date(b.date) - new Date(a.date));
  const certifications = all.filter((c) => !c.featured);
  const root = useAnime(({ root, reduce }) => revealAll(root, reduce));

  return (
    <div ref={root} className="page">
      <PageHeader title="Certifications" lede="Flick a card (drag, click, or press Enter) to see what it covered and where to verify it." />

      {featured.length > 0 && (
        <section className="wrap pb-12" aria-label="Featured certification">
          <div className="mx-auto grid gap-6 lg:grid-cols-2" style={{ maxWidth: 1120 }}>{featured.map((c) => <Featured key={c.id} cert={c} />)}</div>
        </section>
      )}

      <section className="wrap pb-16" aria-labelledby="earned-h">
        <h2 id="earned-h" className="sr-only">Earned certifications</h2>
        <div className="grid justify-items-center gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-stagger="tilt" data-step="80" style={{ perspective: 1200 }}>
          {certifications.map((c, i) => {
            const color = FACETS[i % FACETS.length];
            return (
              <div key={`${c.title}-${i}`} className="rounded-2xl shadow-[7px_7px_0_var(--shadow-ink)]">
                <CardFlip
                  label={c.title}
                  className="!w-[264px] focus-visible:!ring-[var(--accent-ink)]"
                  faceClassName="flick-face !rounded-2xl"
                  front={<Front cert={c} color={color} />}
                  back={<Back cert={c} color={color} />}
                />
              </div>
            );
          })}
        </div>
      </section>

      {plannedCertifications.length > 0 && (
        <section className="wrap pb-10" aria-labelledby="next-h">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="next-h" className="display text-5xl uppercase sm:text-6xl" data-reveal="left">On deck</h2>
            <span className="sticker bg-amber" data-reveal="pop"><Hourglass size={14} /> {plannedCertifications.length} in preparation</span>
          </div>
          <Roadmap certs={plannedCertifications} />
          <div className="flex flex-wrap justify-center gap-5" data-stagger="up" data-step="90">
            {plannedCertifications.map((c, i) => (
              <div key={c.id} className="flex w-full flex-col items-center sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]">
                <TiltedCard
                  containerHeight="290px"
                  imageHeight="290px"
                  imageWidth="100%"
                  rotateAmplitude={14}
                  scaleOnHover={1.06}
                  radius={20}
                  showTooltip={false}
                  glare={0.6}
                  shadow={0.4}
                  intro={false}
                  flipOnClick={false}
                  className="w-full"
                >
                  <div className="glass absolute inset-0 flex flex-col rounded-[20px] border-[2.5px] border-line">
                    <div className="mono flex items-center justify-between px-4 pt-4 text-xs font-bold text-ink-2">
                      <span>NEXT · {String(i + 1).padStart(2, '0')}</span>
                      <span className="rounded-md border-2 border-line bg-amber px-1.5 text-[#120d2b]">{c.expectedDate}</span>
                    </div>
                    <div className="relative mx-3 my-2 min-h-0 flex-1 overflow-hidden">
                      <Badge cert={c} />
                    </div>
                    <div className="px-4 pb-4">
                      <h3 className="font-extrabold leading-tight">{c.title}</h3>
                      <p className="text-sm font-semibold text-ink-3">{c.institute}</p>
                      {countdown(c.expectedDate) && (
                        <p className="mono mt-1.5 text-xs font-bold text-magenta-ink">{countdown(c.expectedDate).text}</p>
                      )}
                    </div>
                  </div>
                </TiltedCard>
                {c.registrationLink && (
                  <a href={c.registrationLink} target="_blank" rel="noopener noreferrer" className="link-u mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                    About this exam <LinkIcon size={14} />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
