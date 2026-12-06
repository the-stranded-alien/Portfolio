// The tour: every page of the portfolio, in reading order. Facet colours give
// each section its own accent (Promptuary: one facet per surface).
export const SECTIONS = [
  { name: 'Home', hex: '#6a1bff', path: '/', num: '00', color: 'var(--violet)', blurb: 'Start here' },
  { name: 'About', hex: '#ff2d95', path: '/about', num: '01', color: 'var(--magenta)', blurb: 'Who I am' },
  { name: 'Work', hex: '#ff4d4f', path: '/work', num: '02', color: 'var(--coral)', blurb: 'Where I shipped' },
  { name: 'Education', hex: '#ffb000', path: '/education', num: '03', color: 'var(--amber)', blurb: 'What I studied' },
  { name: 'Skills', hex: '#00c49a', path: '/skills', num: '04', color: 'var(--teal)', blurb: 'What I use' },
  { name: 'Projects', hex: '#1ec8ff', path: '/projects', num: '05', color: 'var(--cyan)', blurb: 'What I built' },
  { name: 'Certifications', hex: '#6a1bff', path: '/certifications', num: '06', color: 'var(--violet)', blurb: 'What I earned' },
  { name: 'Reading', hex: '#ff2d95', path: '/reading', num: '07', color: 'var(--magenta)', blurb: 'What I read' },
  { name: 'Resume', hex: '#ffb000', path: '/resume', num: '08', color: 'var(--amber)', blurb: 'The one-pager' },
];

export const sectionIndex = (path) => {
  const i = SECTIONS.findIndex((s) => s.path === path);
  return i === -1 ? 0 : i;
};
