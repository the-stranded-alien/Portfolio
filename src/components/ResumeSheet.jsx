import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { short } from '../lib/timeline';
import { loadFonts } from '../lib/typography';
import { INKS, LENGTHS, MARGIN, PAPERS, RESUME_FONTS, byId, largestFit, printable } from '../lib/resumePrint';

// On the resume, a certificate programme (the IIT Roorkee PGP) is listed under certifications,
// next to headline exams such as AWS Solutions Architect
export const resumeEducation = (d) => (d.education || []).filter((e) => e.resumeAs !== 'certification');
export const resumeCerts = (d) => {
  const featured = (d.certifications || []).filter((c) => c.featured);
  const seenLinks = new Set(featured.map((c) => c.certificateLink).filter(Boolean));
  return [
    ...featured.map((c) => ({
      key: `c${c.id}`, title: c.title, by: c.institute, when: c.date, note: c.score ? `Score ${c.score}/${c.scoreMax}` : '',
    })),
    ...(d.education || [])
      .filter((e) => e.resumeAs === 'certification' && !(e.certificateLink && seenLinks.has(e.certificateLink)))
      .map((e) => ({
        key: `e${e.id}`, title: [e.degree.replace(/^Post Graduation Program \(PGP\)$/, 'PGP'), e.field].filter(Boolean).join(', '), by: short(e.institution), when: `${e.startDate} – ${e.endDate}`, note: '',
      })),
  ];
};

const sheetStyle = ({ ink, font }, fit) => ({
  '--ink': byId(INKS, ink).color,
  '--sheet-font': byId(RESUME_FONTS, font).family,
  '--fit': fit / 100,
});

// The resume itself, built from the same data as the site. Styled by .sheet in
// index.css, identically for the preview and for paper.
export function SheetContent({ data, length }) {
  const full = length === 'full';
  const { personal: p, resume, work = [] } = data;
  const top = (data.skillHighlights || []).slice(0, 15);
  // Full version: each area's everyday skills on one line
  const byArea = Object.entries(data.skills || {})
    .map(([area, v]) => [area, (Array.isArray(v) ? v : v.items).filter((i) => typeof i !== 'string' && i.tier === 'daily').map((i) => i.name)])
    .filter(([, l]) => l.length);
  return (
    <>
      <header>
        <h1>{p.name}</h1>
        <p className="role">{p.title}</p>
        <p className="contact">{[p.email, p.phone, p.location, p.social?.website?.replace(/^https?:\/\//, '').replace(/\/$/, ''), p.social?.linkedin?.replace(/^https?:\/\/(www\.)?/, '')].filter(Boolean).join('  ·  ')}</p>
      </header>
      {resume?.sections?.summary && (
        <section>
          <h2>Summary</h2>
          <p>{resume.sections.summary}</p>
        </section>
      )}
      <section>
        <h2>Experience</h2>
        {work.map((j, k) => (
          <article key={j.id}>
            <div className="row"><strong>{j.position}, {j.company}</strong><span>{j.startDate} – {j.endDate}</span></div>
            <ul>{(j.achievements || []).slice(0, full ? 6 : k === 0 ? 3 : 2).map((a) => <li key={a}>{a}</li>)}</ul>
          </article>
        ))}
      </section>
      <section>
        <h2>Education</h2>
        {resumeEducation(data).filter((e) => !/class/i.test(e.degree)).map((e) => (
          <div key={e.id} className="row"><span><strong>{e.degree}</strong>{e.field ? `, ${e.field}` : ''} · {short(e.institution)}</span><span>{e.startDate} – {e.endDate}</span></div>
        ))}
      </section>
      {resumeCerts(data).length > 0 && (
        <section>
          <h2>Certifications</h2>
          {resumeCerts(data).map((c) => (
            <div key={c.key} className="row"><span><strong>{c.title}</strong> · {c.by}{c.note ? ` · ${c.note}` : ''}</span><span>{c.when}</span></div>
          ))}
        </section>
      )}
      {full ? (
        <section>
          <h2>Skills</h2>
          {byArea.map(([area, l]) => (
            <p key={area} className="skill-row"><strong>{area}:</strong> {l.join(', ')}</p>
          ))}
        </section>
      ) : top.length > 0 && (
        <section>
          <h2>Core skills</h2>
          <p>{top.join(' · ')}</p>
        </section>
      )}
    </>
  );
}

// Lays the sheet out in page-sized columns, which break exactly like printed
// pages, and returns the largest text size that needs no extra page
function measure(node, { length, paper }) {
  const { width, height } = printable(byId(PAPERS, paper));
  const { pages } = byId(LENGTHS, length);
  const box = document.createElement('div');
  box.className = node.className;
  box.style.cssText = node.style.cssText;
  box.dataset.length = length;
  box.dataset.layout = node.dataset.layout;
  box.innerHTML = node.innerHTML;
  // 1.5% of spare height, as printers round line heights slightly differently
  Object.assign(box.style, {
    position: 'fixed', left: '0', top: '0', visibility: 'hidden', zIndex: '-1', display: 'block',
    width: `${width}mm`, height: `${height * 0.985}mm`, columnWidth: `${width}mm`, columnGap: '0px', columnFill: 'auto',
  });
  document.body.append(box);
  const limit = box.clientWidth * pages + 2;
  const fit = largestFit((percent) => {
    box.style.setProperty('--fit', percent / 100);
    return box.scrollWidth <= limit;
  });
  box.remove();
  return fit;
}

// Print-only copy; index.css hides everything else when printing.
export function PrintSheet({ data, options, fit, onFit }) {
  const sheet = useRef(null);
  const { length, font, layout, paper } = options;

  useLayoutEffect(() => {
    let live = true;
    const run = () => { if (live && sheet.current) onFit(measure(sheet.current, options)); };
    run();
    // Measure again once the chosen font has arrived
    const face = byId(RESUME_FONTS, font);
    const family = face.family.split(',')[0];
    loadFonts([face])
      .then(() => Promise.all([400, 700, 800].map((weight) => document.fonts.load(`${weight} 12px ${family}`))))
      .then(run, run);
    return () => { live = false; };
  }, [length, font, layout, paper, data]);

  // A direct child of <body>, so printing can drop everything else from the layout
  return createPortal(
    <>
      <style>{`@page { size: ${byId(PAPERS, paper).css}; margin: ${MARGIN.top}mm ${MARGIN.side}mm ${MARGIN.bottom}mm; }`}</style>
      <div ref={sheet} data-print data-length={length} data-layout={layout} className="sheet" style={sheetStyle(options, fit)}>
        <SheetContent data={data} length={length} />
      </div>
    </>,
    document.body,
  );
}

const MM = 96 / 25.4;

// The same sheet on screen, as paper: one or two pages side by side
export function SheetPreview({ data, options, fit }) {
  const frame = useRef(null);
  const [room, setRoom] = useState(0);
  const paper = byId(PAPERS, options.paper);
  const { pages } = byId(LENGTHS, options.length);
  const { width, height } = printable(paper);
  const gap = 6; // mm between the two pages
  const total = paper.width * pages + gap * (pages - 1);
  const scale = room / (total * MM);

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={frame} role="img" aria-label={`Preview, ${pages} ${pages > 1 ? 'pages' : 'page'}`} className="relative overflow-hidden" style={{ aspectRatio: `${total} / ${paper.height}` }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: `${total}mm`, height: `${paper.height}mm`, transform: `scale(${scale})` }} aria-hidden="true">
        {Array.from({ length: pages }, (_, i) => (
          <div key={i} className="absolute top-0 h-full bg-white" style={{ left: `${i * (paper.width + gap)}mm`, width: `${paper.width}mm` }} />
        ))}
        <div
          className="sheet absolute"
          data-length={options.length}
          data-layout={options.layout}
          style={{
            ...sheetStyle(options, fit),
            left: `${MARGIN.side}mm`, top: `${MARGIN.top}mm`, width: `${width}mm`, height: `${height}mm`,
            columnWidth: `${width}mm`, columnGap: `${MARGIN.side * 2 + gap}mm`, columnFill: 'auto',
          }}
        >
          <SheetContent data={data} length={options.length} />
        </div>
      </div>
    </div>
  );
}
