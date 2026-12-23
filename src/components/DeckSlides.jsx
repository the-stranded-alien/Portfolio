import { SkillLogo } from '../lib/skillIcons';
import { deckShapes, textOn } from '../lib/deck';
import { getAssetPath } from '../utils/paths';
import Shape from './Shape';
import { Github, Globe, LinkedIn, Mail, Pdf, Pin, Terminal } from './icons';

const LINK_ICONS = { site: Globe, linkedin: LinkedIn, github: Github, email: Mail, resume: Pdf };
const filled = (fill) => ({ background: `var(--${fill})`, color: textOn(fill) });
// Links leave the preview in a new tab; in a PDF the address is all that counts
const Out = ({ href, children, ...rest }) => <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;

const Logo = ({ src, size = 52 }) => <span className="deck-logo" style={{ width: size, height: size }}><img src={getAssetPath(src)} alt="" /></span>;
const Tab = ({ tab }) => <span data-paint="lift" className="deck-sticker" style={filled(tab.fill)}>{tab.num} / {tab.name}</span>;
const Head = ({ slide, children }) => (
  <div className="deck-head" data-paint="wash">
    <h2 className="display deck-title">{slide.heading}</h2>
    <div>{children && <p className="deck-eyebrow">{children}</p>}<Tab tab={slide.tab} /></div>
  </div>
);
const Links = ({ links, main = 0 }) => (
  <div className="deck-links">
    {links.map(({ label, href, kind }, i) => {
      const Icon = LINK_ICONS[kind];
      return <Out key={kind} href={href} data-paint="lift" className={`deck-btn ${i === main ? 'deck-btn-main' : ''}`}><Icon size={18} /> {label}</Out>;
    })}
  </div>
);

function Cover({ slide }) {
  return (
    <div className="deck-cover">
      <div data-paint="wash">
        <span data-paint="lift" className="deck-sticker" style={{ background: 'var(--teal)' }}><Pin size={15} /> {slide.city}</span>
        <h2 className="display deck-name">{slide.name.map((n) => <span key={n}>{n}</span>)}</h2>
        <p className="deck-job">{slide.title}</p>
        <p className="deck-company">{slide.company}</p>
        <p className="deck-also">{slide.also && <b>{slide.also}. </b>}{slide.tagline}.</p>
        <Links links={slide.links} />
      </div>
      <div style={{ position: 'relative' }}>
        <span data-paint="lift" className="deck-sticker deck-pinned" style={{ left: -22, top: -44, rotate: '-5deg', ...filled('magenta') }}>Agentic AI</span>
        <span data-paint="lift" className="deck-sticker deck-pinned" style={{ right: -16, top: '52%', rotate: '5deg', background: 'var(--amber)' }}>FDE</span>
        <span data-paint="lift" className="deck-sticker deck-pinned" style={{ left: 34, bottom: -20, rotate: '-2.5deg', background: 'var(--cyan)' }}>Cloud · Distributed systems</span>
        <div data-paint="card" className="deck-card deck-term">
          <div className="deck-term-bar">
            {['coral', 'amber', 'teal'].map((c) => <i key={c} style={{ background: `var(--${c})` }} />)}
            <Terminal size={15} /> sahil@agent ~ zsh
          </div>
          <div className="deck-term-body">
            {slide.terminal.map(([cmd, out]) => <p key={cmd}><em>❯</em> <b>{cmd}</b><span>→ {out}</span></p>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Projects({ slide }) {
  return (
    <>
      <Head slide={slide}>{slide.projects[0].number}–{slide.projects.at(-1).number} of {slide.total}</Head>
      <div className="deck-projects">
        {slide.projects.map((p, i) => {
          const big = i < 2;
          return (
            <article key={p.name} data-paint="card" data-big={big || undefined} className="deck-card deck-project" style={{ '--fill': `var(--${p.fill})` }}>
              <div className="deck-project-top" style={filled(p.fill)}><span>{String(p.number).padStart(2, '0')}</span><small>{p.status}</small></div>
              <div className="deck-project-text">
                <h3>{big ? p.name : <Out href={p.href}>{p.name}</Out>}</h3>
                <p>{p.description}</p>
                {big && <ul>{p.points.map((t) => <li key={t}>{t}</li>)}</ul>}
                <div className="deck-project-foot">
                  <div>{p.tags.map((t) => <span key={t} className="deck-tag">{t}</span>)}</div>
                  <Out href={p.href}>{p.link}</Out>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

const C = { x: 235, y: 196, r: 142 };
const at = (i, n, r) => {
  const a = (Math.PI * 2 * i) / n - Math.PI / 2;
  return [C.x + Math.cos(a) * r, C.y + Math.sin(a) * r];
};
const outline = (points) => points.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

function Radar({ areas }) {
  const n = areas.length;
  const points = areas.map((a, i) => at(i, n, (C.r * a.rating) / 5));
  return (
    <svg viewBox="-10 8 490 380" aria-hidden="true">
      <g stroke="var(--text-3)" strokeOpacity="0.45" fill="none" strokeWidth="1.2">
        {[1, 2, 3, 4, 5].map((l) => <polygon key={l} points={outline(areas.map((_, i) => at(i, n, (C.r * l) / 5)))} />)}
        {areas.map((a, i) => { const [x, y] = at(i, n, C.r); return <line key={a.name} x1={C.x} y1={C.y} x2={x} y2={y} />; })}
      </g>
      <polygon points={outline(points)} fill="var(--violet)" fillOpacity="0.55" stroke="var(--line)" strokeWidth="3" strokeLinejoin="round" />
      {points.map(([x, y], i) => <rect key={areas[i].name} x={x - 5} y={y - 5} width="10" height="10" fill="var(--amber)" stroke="var(--line)" strokeWidth="2" />)}
      {areas.map((a, i) => {
        const [x, y] = at(i, n, C.r + 17);
        const side = x - C.x;
        return <text key={a.name} x={x} y={y + 5} textAnchor={Math.abs(side) < 8 ? 'middle' : side > 0 ? 'start' : 'end'}>{a.name}</text>;
      })}
    </svg>
  );
}

function Skills({ slide }) {
  return (
    <div className="deck-skills">
      <div className="deck-skills-left">
        <div><Tab tab={slide.tab} /></div>
        <h2 className="display deck-title" data-paint="wash">Backend at heart, AI in the loop</h2>
        <div data-paint="card" className="deck-card deck-radar"><Radar areas={slide.areas} /></div>
      </div>
      <div className="deck-stack">
        {slide.layers.map((l) => (
          <div key={l.name} data-paint="card" className="deck-card deck-layer">
            <h3 style={filled(l.color)}>{l.name}</h3>
            <div>{l.items.map((s) => <span key={s.name} className="deck-tag">{s.icon && <SkillLogo slug={s.icon} size={13} />}{s.name}</span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Now({ slide }) {
  return (
    <div className="deck-now">
      <div>
        <p className="deck-eyebrow" data-paint="wash">Right now</p>
        <div data-paint="card" className="deck-card">
          <div className="deck-who"><Logo src={slide.job.logo} size={92} /><div><h3>{slide.job.position}</h3><p>{slide.job.company}</p></div></div>
          <p className="deck-bio">{slide.bio}</p>
        </div>
      </div>
      <div>
        <p className="deck-eyebrow" data-paint="wash">By the numbers</p>
        <div className="deck-stats">
          {slide.stats.map((s) => <div key={s.label} data-paint="lift" className="deck-card" style={filled(s.fill)}><b className="display">{s.n}{s.suffix}</b><span>{s.label}</span></div>)}
        </div>
      </div>
    </div>
  );
}

function About({ slide }) {
  const [first, ...more] = slide.lines;
  return (
    <>
      <Head slide={slide} />
      <div className="deck-about">
        <div data-paint="card" className="deck-card deck-pad">
          <p className="deck-lead">{first}</p>
          {more.map((t) => <p key={t}>{t}</p>)}
        </div>
        <div>
          <div data-paint="card" className="deck-card deck-pad"><h3>Highlights</h3><ul className="deck-points">{slide.points.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div data-paint="card" className="deck-card deck-pad"><h3>Interests</h3><div className="deck-tags">{slide.interests.map((t) => <span key={t} className="deck-tag">{t}</span>)}</div></div>
        </div>
      </div>
    </>
  );
}

function Work({ slide }) {
  return (
    <>
      <Head slide={slide} />
      <div className="deck-jobs" data-many={slide.jobs.length > 2 || undefined}>
        {slide.jobs.map((j) => (
          <article key={j.company} data-paint="card" className="deck-card deck-pad" style={{ '--fill': `var(--${j.fill})` }}>
            <div className="deck-who"><Logo src={j.logo} size={60} /><div><h3>{j.position}</h3><p>{j.company}</p></div></div>
            <p className="deck-when">{j.dates} · {j.place}</p>
            <div className="deck-wins">{j.headlines.map((x) => <div key={x.label} style={filled(j.fill)}><b>{x.value}</b><span>{x.label}</span></div>)}</div>
            <ul className="deck-points">{j.points.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="deck-tags">{j.tags.map((t) => <span key={t} className="deck-tag">{t}</span>)}</div>
          </article>
        ))}
      </div>
    </>
  );
}

function Education({ slide }) {
  return (
    <>
      <Head slide={slide} />
      <div className="deck-degrees">
        {slide.degrees.map((d) => (
          <article key={d.degree} data-paint="card" className="deck-card deck-pad">
            <div className="deck-who"><Logo src={d.logo} size={72} /><div><h3>{d.degree}</h3><b>{d.field}</b><p>{d.institution}</p></div></div>
            <p className="deck-when">{d.soon ? `Starts ${d.dates}` : d.dates}{d.gpa && <mark>{d.gpa}</mark>}</p>
            <ul className="deck-points">{d.highlights.map((t) => <li key={t}>{t}</li>)}</ul>
          </article>
        ))}
        {slide.schools.map((s) => (
          <div key={s.degree} data-paint="card" className="deck-card deck-school"><Logo src={s.logo} size={42} /><div><b>{s.degree}</b><p>{s.institution} · {s.years}</p></div><mark>{s.gpa}</mark></div>
        ))}
      </div>
    </>
  );
}

function Certifications({ slide }) {
  return (
    <>
      <Head slide={slide}>{slide.total} earned</Head>
      <div className="deck-certs">
        {slide.featured.map((c) => (
          <article key={c.title} data-paint="card" className="deck-card" data-big>
            <Logo src={c.logo} size={104} />
            <div><h3>{c.href ? <Out href={c.href}>{c.title}</Out> : c.title}</h3><p><b>{c.by}</b> · {c.date}{c.score && <mark>{c.score}</mark>}</p><div className="deck-tags">{c.skills.map((s) => <span key={s} className="deck-tag">{s}</span>)}</div></div>
          </article>
        ))}
        {[...slide.rest, ...slide.planned].map((c) => (
          <article key={c.title} data-paint="card" className="deck-card" data-planned={/^Planned/.test(c.date) || undefined}>
            <Logo src={c.logo} size={46} />
            <div><h3>{c.href ? <Out href={c.href}>{c.title}</Out> : c.title}</h3><p>{c.by} · {c.date}</p></div>
          </article>
        ))}
      </div>
    </>
  );
}

function Library({ slide }) {
  return (
    <>
      <Head slide={slide} />
      <div className="deck-library">
        <div>
          <div className="deck-writing">
            {slide.writing.map((w) => <div key={w.title} data-paint="lift" className="deck-card deck-pad" style={filled(w.fill)}><h3>{w.title}</h3><p>{w.text}</p><Out href={w.href}>{w.label}</Out></div>)}
          </div>
          <div data-paint="card" className="deck-card deck-pad deck-courses"><h3>Free courses I built</h3>{slide.courses.map((c) => <p key={c.name}><b>{c.name}</b> {c.text}<Out href={c.href}>{c.label}</Out></p>)}</div>
          <div data-paint="card" className="deck-card deck-pad"><h3>Promptuary apps and tools</h3><div className="deck-tags">{slide.apps.map((a) => <Out key={a.name} href={a.href} className="deck-tag">{a.name}</Out>)}</div></div>
        </div>
        <div data-paint="card" className="deck-card deck-pad deck-books">
          <h3>On my desk</h3>
          {slide.books.map((b) => <div key={b.title}><i style={{ background: `var(--${b.fill})` }} /><div><b>{b.title}</b> <small>{b.author}</small><p>{b.lesson}</p></div></div>)}
        </div>
      </div>
    </>
  );
}

function Resume({ slide }) {
  const row = (logo, title, by, when) => <div key={title + by}><Logo src={logo} size={38} /><div><b>{title}</b><p>{by}</p></div><span>{when}</span></div>;
  return (
    <div className="deck-resume">
      <div data-paint="card" className="deck-card deck-pad deck-glance">
        <h3>Experience</h3>
        {slide.jobs.map((j) => row(j.logo, j.position, j.company, j.dates))}
        <h3>Education</h3>
        {slide.degrees.map((d) => row(d.logo, `${d.degree}, ${d.field}`, d.institution, d.years.replace(' (expected)', '')))}
      </div>
      <div>
        <div><Tab tab={slide.tab} /></div>
        <h2 className="display deck-title" data-paint="wash">{slide.heading}</h2>
        <Links links={slide.links} main={slide.links.length - 1} />
        <div className="deck-offers">
          {slide.cards.map((c) => <div key={c.title} data-paint="lift" className="deck-card deck-pad" style={filled(c.fill)}><small>{c.kicker}</small><h3>{c.title}</h3><p>{c.text}</p><Out href={c.href}>{c.cta}</Out></div>)}
        </div>
      </div>
    </div>
  );
}

const LAYOUTS = { cover: Cover, now: Now, about: About, work: Work, education: Education, skills: Skills, projects: Projects, certifications: Certifications, library: Library, resume: Resume };

export default function DeckSlide({ slide, index, total, background, picture, owner, site }) {
  const Layout = LAYOUTS[slide.layout];
  return (
    <section className="deck-slide" data-slide={slide.id}>
      {picture && <img className="deck-picture" src={picture} alt="" />}
      {deckShapes(slide.id, background, index).map((s, i) => (
        <span key={i} className="deck-shape" style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${((i * 47) % 40) - 20}deg` }}><Shape kind={s.kind} size={s.size} fill={s.fill} /></span>
      ))}
      <div className="deck-body">
        <div className="deck-main"><Layout slide={slide} /></div>
        <div className="deck-foot" data-paint="wash"><b>{owner}</b><Out href={site.href}>{site.label}</Out><span>{index + 1} / {total}</span></div>
      </div>
    </section>
  );
}
