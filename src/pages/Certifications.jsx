import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import CardFlip from '../components/vendor/kokonut/card-flip';
import TiltedCard from '../components/vendor/reactbits/TiltedCard';
import { useAnime, revealAll } from '../lib/motion';
import { getAssetPath } from '../utils/paths';
import { Calendar, Certificate, Github, Hourglass, Link as LinkIcon, Time } from '../components/icons';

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
            <img src={getAssetPath(cert.logo)} alt="" loading="lazy" draggable={false} className="h-full w-full object-contain p-1" />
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
    const name = cert.title.replace(/^AWS Certified\s*/i, '').replace(/\s*[–-]?\s*(Associate|Professional)\s*$/i, '');
    return (
      <div className="absolute inset-0 grid place-items-center p-1">
        <div className="grid aspect-square h-full max-w-full place-items-center rounded-[22px] border-[3px] border-line bg-[#232f3e] p-3 text-center text-white">
          <div>
            <div className="mono text-xs font-bold tracking-[0.2em] text-[#ff9900]">AWS CERTIFIED</div>
            <div className="mt-1.5 text-base font-extrabold leading-tight">{name}</div>
            <div className="mono mt-2 inline-block rounded-md bg-[#ff9900] px-2 py-0.5 text-xs font-bold text-[#232f3e]">{level.toUpperCase()}</div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden rounded-xl border-2 border-line bg-white">
      <img src={getAssetPath(cert.logo)} alt={`${cert.title} badge`} onError={() => setBroken(true)} className="h-full w-full scale-[1.45] object-contain" draggable={false} />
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

export default function Certifications({ data }) {
  const { certifications = [], plannedCertifications = [] } = data;
  const root = useAnime(({ root, reduce }) => revealAll(root, reduce));

  return (
    <div ref={root} className="page">
      <PageHeader title="Certifications" lede="Flick a card (drag, click, or press Enter) to see what it covered and where to verify it." />

      <section className="wrap pb-16">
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
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-stagger="up" data-step="90">
            {plannedCertifications.map((c, i) => (
              <div key={c.id} className="flex flex-col items-center">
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
