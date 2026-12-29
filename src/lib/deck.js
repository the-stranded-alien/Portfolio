// What goes on each slide of the PDF portfolio, picked from the site's own data.
// Pure, so tests can cover it without a browser.
import { BUNDLES, shapeCount } from './background';
import { SECTIONS } from './sections';
import { STATS } from './stats';

export const SLIDE = { width: 1280, height: 720 }; // CSS px: 13.33 × 7.5 in, 16:9
const RADAR_NAMES = { 'Generative AI & Agentic AI': 'Agentic AI', 'Engineering & Delivery': 'Delivery', 'Cloud & DevOps': 'Cloud' };
const short = (name) => RADAR_NAMES[name] || name.replace(' Development', '').replace('Programming ', '').replace('Tools & Other', 'Tools');

const LAYERS = ['AI layer', 'Services', 'Integrations', 'Data', 'Platform', 'Observability', 'Security', 'Interfaces'];
export const FILLS = ['violet', 'magenta', 'amber', 'teal', 'cyan', 'coral'];
// Violet and magenta are dark enough for white text in every theme; the rest take dark text
export const textOn = (fill) => (fill === 'violet' || fill === 'magenta' ? '#fff' : '#120d2b');

// As many tags as fill two rows of the skills slide, going by the length of each name
export const twoRows = (items, room = 520) => {
  let [row, used] = [0, 0];
  const kept = [];
  for (const item of items) {
    const width = item.name.length * 7.1 + (item.icon ? 19 : 0) + 27;
    if (used + width > room) { row += 1; used = 0; }
    if (row === 2) break;
    used += width;
    kept.push(item);
  }
  return kept;
};

// The first clause of a long sentence, for points on a slide
export const clause = (text, from = 55) => {
  if (/, etc\.$/.test(text)) return text; // a list of names stays whole
  const cut = text.indexOf(', ', from);
  return (cut === -1 ? text : text.slice(0, cut)).replace(/\.$/, '');
};
// What to show of each job, by its place in the job's list of achievements
const WORK_POINTS = { 'GE HealthCare': [0, 1], 'AI LINC': [0, 1, 2], 'RevSure AI': [0, 1, 3], 'Rugged Monitoring': [0, 1, 2], 'Beskar Technologies': [0, 1, 2], Finvolv: [2, 1] };
const ABOUT_POINTS = [5, 3, 4, 7, 8];
const plain = (name) => name.replace(/ ?\[.*\]/, '').replace('Institute of Information Technology', 'Institute (JIIT)');
const span = ({ startDate, endDate }) => `${startDate} – ${endDate}`;
const years = (item) => span(item).replace(/[A-Z][a-z]+ (?=\d{4})/g, '').replace(/^(\d{4}) – \1$/, '$1');

// One or two slides for each tab of the site, in the order of its header
export const deckSlides = (data) => {
  const { personal, homeCards = [], about, work = [], education = [], projects = [], skills = {}, skillStack = [],
    certifications = [], plannedCertifications = [], books = [], promptuaryApps = [], blogs, newsletter } = data;
  const [title, ...alsoKnownAs] = personal.titleLines || [personal.title];
  const live = projects.filter((p) => p.status === 'Live');
  const sorted = [...live, ...projects.filter((p) => !live.includes(p))];
  const projectSlide = (list, start) => list.map((p, i) => ({
    number: start + i + 1,
    name: p.name,
    description: p.description,
    status: p.status,
    fill: FILLS[(start + i) % FILLS.length],
    points: i < 2 ? p.highlights.slice(0, 2) : [],
    tags: p.technologies.slice(0, i < 2 ? 4 : p.technologies.slice(0, 3).join('').length > 40 ? 2 : 3),
    href: p.demo || p.github,
    link: p.demo ? bare(p.demo) : 'View on GitHub',
  }));
  const job = (w, i) => ({
    company: w.company, position: w.position, dates: span(w), place: w.location?.split(',')[0], logo: w.logo, href: w.website, fill: ['violet', 'coral', 'teal', 'amber', 'cyan', 'magenta'][i % 6],
    // Team size is told once, as a total, on Home and About
    headlines: (w.headlines || []).filter((x) => !/engineers/.test(x.label)),
    points: (WORK_POINTS[w.company] || [0, 1, 2]).map((n) => w.achievements[n]).filter(Boolean).map((t) => clause(t)),
    tags: twoRows(w.technologies.map((name) => ({ name })), 310).map((t) => t.name),
  });
  const jobs = work.map(job);
  const school = (e) => ({ degree: e.degree, field: e.field, institution: plain(e.institution), dates: span(e), years: years(e), gpa: e.gpa, logo: e.logo, highlights: (e.highlights || []).slice(0, 3), soon: /expected/.test(e.endDate) });
  const degrees = education.filter((e) => !/CBSE/.test(e.degree)).map(school);
  const links = [
    { label: bare(personal.social.website), href: personal.social.website, kind: 'site' },
    { label: 'LinkedIn', href: personal.social.linkedin, kind: 'linkedin' },
    { label: 'GitHub', href: personal.social.github, kind: 'github' },
    { label: 'Email', href: `mailto:${personal.email}`, kind: 'email' },
  ];
  const slides = [
    {
      id: 'cover', path: '/',
      name: personal.name.split(' '),
      title,
      also: alsoKnownAs[0],
      company: work[0]?.company,
      tagline: personal.tagline,
      city: personal.location?.split(',')[0],
      links,
      terminal: [
        ['whoami', personal.name],
        ['role', `${work[0]?.position} @ ${work[0]?.company}`],
        ['focus --top 3', 'Agentic AI · Distributed Systems · Cloud'],
        ['based', personal.location?.split(',')[0]],
        ['status', 'shipping production AI'],
      ],
    },
    { id: 'now', path: '/', job: jobs[0], bio: personal.bio, stats: STATS },
    { id: 'about', path: '/about', heading: 'Who I am', // The teaching line is left to the highlights beside it
      lines: about.description.split(/(?<=\.) /).filter((t) => !/AI LINC/.test(t)), points: ABOUT_POINTS.map((n) => about.highlights[n]).filter(Boolean).map((t) => (t.length > 150 ? clause(t) : t)), interests: about.interests },
    { id: 'work', path: '/work', layout: 'work', heading: 'Where I shipped', jobs: jobs.slice(0, 3) },
    { id: 'work-2', path: '/work', layout: 'work', heading: 'Earlier roles', jobs: jobs.slice(3) },
    { id: 'education', path: '/education', heading: 'What I studied', degrees, schools: education.filter((e) => /CBSE/.test(e.degree)).map(school) },
    {
      id: 'skills', path: '/skills',
      areas: Object.entries(skills).map(([name, s]) => ({ name: short(name), rating: s.rating ?? 5 })),
      layers: LAYERS.map((id) => skillStack.find((l) => l.layer === id)).filter(Boolean)
        .map((l) => ({ name: l.layer, color: l.color, items: twoRows(l.items) })),
    },
    { id: 'projects', path: '/projects', layout: 'projects', heading: 'Things I’ve built', projects: projectSlide(sorted.slice(0, 5), 0), total: projects.length },
    { id: 'projects-2', path: '/projects', layout: 'projects', heading: 'More projects', projects: projectSlide(sorted.slice(5, 10), 5), total: projects.length },
    {
      id: 'certifications', path: '/certifications', heading: 'What I earned', total: certifications.length,
      featured: certifications.filter((c) => c.featured).map(cert),
      rest: certifications.filter((c) => !c.featured).map(cert),
      planned: plannedCertifications.map((c) => ({ ...cert(c), date: `Planned ${c.expectedDate}` })),
    },
    {
      id: 'library', path: '/reading', heading: 'What I write & read',
      writing: [blogs, newsletter].filter(Boolean).map((w, i) => ({ title: w.title, text: w.description, href: w.link, label: bare(w.link), fill: ['amber', 'teal'][i] })),
      courses: promptuaryApps.filter((a) => a.category === 'Courses').map((a) => ({ name: a.name, text: a.desc, href: a.url, label: bare(a.url) })),
      apps: promptuaryApps.filter((a) => ['Apps', 'Tools'].includes(a.category)).map((a) => ({ name: a.name, href: a.url })),
      books: books.slice(0, 7).map((b, i) => ({ title: b.title, author: b.author, lesson: b.takeaways?.[0], fill: FILLS[i % FILLS.length] })),
    },
    {
      id: 'resume', path: '/resume', heading: 'Let’s build something',
      jobs: jobs.map((j, i) => ({ ...j, dates: years(work[i]) })),
      degrees,
      links: [...links.slice(1), { label: 'Full resume', href: `${personal.social.website.replace(/\/$/, '')}/resume`, kind: 'resume' }],
      cards: homeCards.filter((c) => c.id !== 'promptuary').map((c) => ({ kicker: c.kicker, title: c.title, text: c.text, fill: c.color, href: c.link === 'mailto' ? `mailto:${personal.email}` : c.link, cta: c.cta })),
    },
  ];
  return slides.map((s) => {
    const { name, num, color } = SECTIONS.find((x) => x.path === s.path);
    return { layout: s.id, ...s, tab: { name, num, fill: color.match(/--(\w+)/)[1] } };
  });
};

const cert = (c) => ({
  title: c.title.replace('Post Graduation Program (PGP) in', 'PGP in').replace('AWS Certified', 'AWS'), by: (c.institute || c.instructor).replace('Amazon Web Services', 'AWS'), logo: c.logo, href: c.certificateLink,
  date: c.date?.replace(/^(\d{4})-\d\d$/, '$1'), score: c.score && `${c.score} / ${c.scoreMax}`, skills: (c.skills || []).slice(0, 3),
});

export const bare = (url = '') => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// Shapes stay near the edges and in the gaps, so they never sit on text.
// x and y are the centre in %, `t` runs from the smallest to the largest size.
const SPOTS = {
  cover: [
    { x: 55, y: 11, t: 0.7 }, { x: 97, y: 10, t: 0.8 }, { x: 2, y: 47, t: 0.45 }, { x: 52, y: 88, t: 0.75 },
    { x: 96, y: 90, t: 1 }, { x: 45, y: 26, t: 0.3 }, { x: 74, y: 92, t: 0.3 }, { x: 30, y: 4, t: 0.2 },
  ],
  skills: [
    { x: 1.5, y: 40, t: 0.6 }, { x: 98.5, y: 95, t: 0.7 }, { x: 42, y: 7, t: 0.4 }, { x: 99, y: 5, t: 0.4 },
    { x: 41.5, y: 96, t: 0.3 }, { x: 2, y: 3, t: 0.3 },
  ],
};
// Every other slide: down the side margins, mirrored on alternate slides
const EDGES = [
  { x: 98, y: 5, t: 0.8 }, { x: 1.5, y: 62, t: 0.5 }, { x: 98.5, y: 58, t: 0.55 }, { x: 2, y: 5, t: 0.35 },
  { x: 98, y: 95, t: 0.45 }, { x: 68, y: 7, t: 0.3 }, { x: 1.5, y: 93, t: 0.3 },
];
export const deckShapes = (id, { bundle, size: [small, large], count }, index = 0) => {
  const kinds = BUNDLES.find((b) => b.id === bundle)?.kinds;
  if (!kinds) return [];
  const spots = SPOTS[id] || EDGES.map((s) => (index % 2 && s.x !== 68 ? { ...s, x: 100 - s.x, t: s.y < 10 ? s.t * 0.4 : s.t } : s));
  return spots.slice(0, shapeCount(count, SLIDE.width)).map((s, i) => ({
    kind: kinds[(i + index) % kinds.length],
    fill: `var(--${FILLS[(i * 5 + 1) % FILLS.length]})`,
    size: Math.round(small + (Math.min(large, 90) - small) * s.t),
    x: s.x, y: s.y,
  }));
};
