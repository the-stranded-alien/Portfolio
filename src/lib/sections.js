// The tour: every page of the portfolio, in reading order. Facet colours give
// each section its own accent (Promptuary: one facet per surface).
export const SECTIONS = [
  { name: 'Home', desc: 'Sahil Gupta, Senior Forward Deployed AI Engineer at GE HealthCare. 5+ years building cloud-native distributed systems, now shipping GenAI and agentic AI systems.', hex: '#6a1bff', path: '/', num: '00', color: 'var(--violet)', blurb: 'Start here' },
  { name: 'About', desc: 'Who Sahil Gupta is: an engineer in Bengaluru working across agentic AI, distributed systems and the cloud, and what drives the work.', hex: '#ff2d95', path: '/about', num: '01', color: 'var(--magenta)', blurb: 'Who I am' },
  { name: 'Work', desc: 'Where Sahil Gupta has shipped: GE HealthCare, AI LINC, RevSure AI, Rugged Monitoring, Beskar Technologies and Finvolv, with the systems built at each.', hex: '#ff4d4f', path: '/work', num: '02', color: 'var(--coral)', blurb: 'Where I shipped' },
  { name: 'Education', desc: "Sahil Gupta's education: IIT Roorkee, an M.Tech from BITS Pilani, a B.Tech (Hons.) from JIIT Noida, and an M.Sc. in Data Science & AI from BITS Pilani starting in 2027.", hex: '#ffb000', path: '/education', num: '03', color: 'var(--amber)', blurb: 'What I studied' },
  { name: 'Skills', desc: '238 skills across 11 areas, from agentic AI and backend systems to cloud, security and data, each marked by how well Sahil Gupta knows it.', hex: '#00c49a', path: '/skills', num: '04', color: 'var(--teal)', blurb: 'What I use' },
  { name: 'Projects', desc: 'Projects Sahil Gupta has built: Promptuary, voice agents, agentic platforms and microservices, with the stack and highlights of each.', hex: '#1ec8ff', path: '/projects', num: '05', color: 'var(--cyan)', blurb: 'What I built' },
  { name: 'Certifications', desc: 'Certifications earned by Sahil Gupta: six from Anthropic on Claude, plus Databricks, MongoDB, system design and DSA, and the AWS certifications planned next.', hex: '#6a1bff', path: '/certifications', num: '06', color: 'var(--violet)', blurb: 'What I earned' },
  { name: 'Library', desc: 'Blogs, a daily newsletter, free courses, books and papers from Sahil Gupta on engineering, systems and AI.', hex: '#ff2d95', path: '/reading', num: '07', color: 'var(--magenta)', blurb: 'What I write & read' },
  { name: 'Resume', desc: "Sahil Gupta's one-page resume: experience, skills and education, with a PDF to download.", hex: '#ffb000', path: '/resume', num: '08', color: 'var(--amber)', blurb: 'The one-pager' },
];

export const sectionIndex = (path) => {
  const i = SECTIONS.findIndex((s) => s.path === path);
  return i === -1 ? 0 : i;
};

export const isSection = (path) => SECTIONS.some((s) => s.path === path);

// Browser tab title for a route; unknown routes are the 404 page
export const pageTitle = (path, name = 'Sahil Gupta') => {
  if (!isSection(path)) return `Page not found · ${name}`;
  const s = SECTIONS[sectionIndex(path)];
  return s.path === '/' ? `${name} | Senior Forward Deployed AI Engineer` : `${s.name} · ${name}`;
};
