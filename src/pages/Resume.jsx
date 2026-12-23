import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import { PrintSheet, resumeCerts, resumeEducation } from '../components/ResumeSheet';
import ResumeDialog from '../components/ResumeDialog';
import Magnet from '../components/vendor/reactbits/Magnet';
import { useAnime, revealAll, prefersReduced } from '../lib/motion';
import { RESUME_DEFAULTS, normalizeResume } from '../lib/resumePrint';
import { getAssetPath } from '../utils/paths';
import { Check, Download, Eye, FullScreen, List } from '../components/icons';

const VIEWS = [
  { id: 'document', label: 'PDF view', Icon: Eye },
  { id: 'details', label: 'Details', Icon: List },
];

const STORE = 'portfolio-resume';
const savedOptions = () => {
  let options = RESUME_DEFAULTS;
  try { options = normalizeResume(JSON.parse(localStorage.getItem(STORE))); } catch { /* use the defaults */ }
  return new URLSearchParams(window.location.search).get('print') === 'full' ? { ...options, length: 'full' } : options;
};

export default function Resume({ data }) {
  const { personal, resume } = data;
  // Phone browsers can't render a PDF inside an iframe: open on Details there
  const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
  const [view, setView] = useState(isPhone ? 'details' : 'document');
  // PDF zoom: fill the frame's width, or show a whole page at a time
  const [zoom, setZoom] = useState('width');
  const tabs = useRef(null);
  const knob = useRef(null);
  const body = useRef(null);
  const first = useRef(true);
  // Served from /public; the file name is case-sensitive on GitHub Pages.
  const pdf = getAssetPath(resume?.pdfUrl || '/Resume.pdf');

  const root = useAnime(({ root, reduce }) => revealAll(root, reduce));
  // How the styled version looks, on screen in the dialog and on paper
  const [options, setOptions] = useState(savedOptions);
  const [fit, setTextFit] = useState(100);
  const [dialog, setDialog] = useState(false);
  const change = (patch) => {
    const next = { ...options, ...patch };
    setOptions(next);
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* storage is off */ }
  };

  useLayoutEffect(() => {
    const btn = tabs.current?.querySelector(`[data-v="${view}"]`);
    if (btn) animate(knob.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: prefersReduced() ? 0 : 600, ease: 'outElastic(1, .7)' });
  }, [view]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (prefersReduced() || !body.current) return;
    animate(body.current, { rotateX: [-25, 0], y: [60, 0], opacity: [0, 1], duration: 800, ease: 'outExpo' });
    animate(body.current.querySelectorAll('[data-row]'), { x: [-30, 0], opacity: [0, 1], duration: 700, delay: stagger(50, { start: 150 }), ease: 'outExpo' });
  }, [view]);

  return (
    <div ref={root} className="page">
      <PageHeader title="Resume" lede="Everything above, on one page. Read it here or take a copy.">
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <div ref={tabs} className="glass relative inline-flex rounded-2xl border-[2.5px] border-line p-1.5 shadow-[4px_4px_0_var(--shadow-ink)]" role="tablist" aria-label="Resume view">
            <span ref={knob} className="absolute bottom-1.5 left-0 top-1.5 rounded-xl border-2 border-line bg-amber" aria-hidden="true" />
            {VIEWS.map(({ id, label, Icon }) => (
              <button key={id} data-v={id} role="tab" aria-selected={view === id} onClick={() => setView(id)} className={`relative z-10 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold sm:px-4 sm:text-base transition-colors ${view === id ? 'text-[#120d2b]' : ''}`}>
                <Icon size={17} /> {label}
              </button>
            ))}
          </div>
          <Magnet padding={40} magnetStrength={4}>
            <button type="button" onClick={() => setDialog(true)} aria-haspopup="dialog" className="btn btn-hot"><Download size={20} /> Download or print</button>
          </Magnet>
        </div>
      </PageHeader>

      <section className="wrap pb-10" style={{ perspective: 1400 }}>
        <div ref={body} key={view}>
          {view === 'document' ? (
            isPhone ? (
              <div className="card flex flex-col items-center gap-4 p-7 text-center">
                <p className="text-lg font-bold">Open the PDF in your phone's viewer</p>
                <a href={pdf} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Eye size={18} /> Open PDF</a>
              </div>
            ) : (
            <div className="card overflow-hidden !p-2 sm:!p-3">
              <div className="mb-2 flex items-center justify-end sm:mb-3">
                <button
                  role="switch"
                  aria-checked={zoom === 'width'}
                  onClick={() => setZoom((f) => (f === 'width' ? 'page' : 'width'))}
                  className="inline-flex items-center gap-2.5 rounded-xl border-2 border-line bg-surface py-1.5 pl-3 pr-1.5 text-sm font-bold shadow-[2px_2px_0_var(--shadow-ink)]"
                >
                  <FullScreen size={16} /> Fit to width
                  <span className={`relative h-6 w-11 rounded-full border-2 border-line transition-colors ${zoom === 'width' ? 'bg-amber' : 'bg-surface-2'}`} aria-hidden="true">
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full border-2 border-line bg-white transition-[left] duration-300 ${zoom === 'width' ? 'left-[22px]' : 'left-0.5'}`} />
                  </span>
                </button>
              </div>
              {/* keyed so the viewer reloads with the new zoom */}
              {/* The viewer's own scrollbar can't be styled: widen the frame a little and clip it out of view */}
              <div className="overflow-hidden rounded-xl border-[2.5px] border-line bg-[#525659]">
                <iframe key={zoom} src={`${pdf}#toolbar=0&navpanes=0&scrollbar=0&view=${zoom === 'width' ? 'FitH' : 'Fit'}`} title={`${personal?.name} resume (PDF)`} className="block h-[120vh] min-h-[900px] w-[calc(100%+18px)] max-w-none border-0 bg-white" />
              </div>
            </div>
            )
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="card-solid p-5 sm:p-8">
                <h2 className="display text-3xl sm:text-5xl">{personal?.name}</h2>
                <p className="mt-2 text-lg font-bold text-accent-ink">{personal?.title}</p>
                <p className="mono mt-2 break-words text-xs text-ink-3 sm:text-sm">{[personal?.email, personal?.phone, personal?.location].filter(Boolean).join('  ·  ')}</p>
                {resume?.sections?.summary && (
                  <>
                    <h3 className="eyebrow mt-8">Summary</h3>
                    <p className="mt-2 leading-relaxed text-ink-2">{resume.sections.summary}</p>
                  </>
                )}
                {resume?.sections?.highlights?.length > 0 && (
                  <>
                    <h3 className="eyebrow mt-8">Highlights</h3>
                    <ul className="mt-3 space-y-2.5">
                      {resume.sections.highlights.map((h) => (
                        <li key={h} data-row className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-teal-ink" /><span className="leading-relaxed">{h}</span></li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <div className="space-y-6">
                <div className="card p-6">
                  <h3 className="eyebrow">Experience</h3>
                  <ul className="mt-4 space-y-4">
                    {data.work?.map((j) => (
                      <li key={j.id} data-row className="flex items-start gap-3">
                        {j.logo && <img src={getAssetPath(j.logo)} alt="" width="40" height="40" loading="lazy" decoding="async" className="h-10 w-10 rounded-lg border-2 border-line bg-white object-contain p-0.5" />}
                        <div>
                          <div className="font-extrabold leading-tight">{j.position}</div>
                          <div className="text-sm font-semibold text-accent-ink">{j.company}</div>
                          <div className="mono text-xs text-ink-3">{j.startDate} — {j.endDate}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card p-6">
                  <h3 className="eyebrow">Education</h3>
                  <ul className="mt-4 space-y-4">
                    {resumeEducation(data).filter((e) => !/class/i.test(e.degree)).map((e) => (
                      <li key={e.id} data-row>
                        <div className="font-extrabold leading-tight">{e.degree} · {e.field}</div>
                        <div className="text-sm font-semibold text-accent-ink">{e.institution}</div>
                        <div className="mono text-xs text-ink-3">{e.startDate} — {e.endDate}{e.gpa ? ` · ${e.gpa}` : ''}</div>
                      </li>
                    ))}
                  </ul>
                </div>
                {resumeCerts(data).length > 0 && (
                  <div className="card p-6">
                    <h3 className="eyebrow">Certifications</h3>
                    <ul className="mt-4 space-y-4">
                      {resumeCerts(data).map((c) => (
                        <li key={c.key} data-row>
                          <div className="font-extrabold leading-tight">{c.title}</div>
                          <div className="text-sm font-semibold text-accent-ink">{c.by}</div>
                          <div className="mono text-xs text-ink-3">{c.when}{c.note ? ` · ${c.note}` : ''}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <PrintSheet data={data} options={options} fit={fit} onFit={setTextFit} />
      {dialog && <ResumeDialog data={data} pdf={pdf} options={options} onChange={change} fit={fit} onClose={() => setDialog(false)} />}
    </div>
  );
}
