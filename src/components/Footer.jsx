import { Link } from 'react-router-dom';
import { SECTIONS } from '../lib/sections';
import { useAnime, revealAll } from '../lib/motion';
import { animate, onScroll, stagger } from 'animejs';
import { ArrowRight, Github, Globe, LinkedIn, Mail, ArrowUp } from './icons';

export default function Footer({ personalData }) {
  const socials = [
    { Icon: Github, url: personalData?.social?.github, label: 'GitHub' },
    { Icon: LinkedIn, url: personalData?.social?.linkedin, label: 'LinkedIn' },
    { Icon: Globe, url: personalData?.social?.website, label: 'Website' },
  ].filter((s) => s.url);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    // Giant name rises letter by letter as the footer scrolls in (never clipped sideways)
    animate(root.querySelectorAll('[data-bigname] > span'), {
      y: ['70%', '0%'],
      delay: stagger(40),
      ease: 'linear',
      autoplay: onScroll({ target: root, enter: 'bottom top', leave: 'bottom bottom', sync: 0.4 }),
    });
  });

  return (
    <footer ref={root} className="relative z-10 overflow-hidden border-t-[3px] border-line bg-[color:var(--deep)] text-[#f5f2ff]">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div data-reveal="up">
          <p className="eyebrow !text-white/75">Let's build something</p>
          <a href={`mailto:${personalData?.email}`} className="link-u mt-3 inline-block text-2xl font-extrabold tracking-tight sm:text-3xl">
            {personalData?.email}
          </a>
          <p className="mt-4 max-w-sm text-white/75">{personalData?.tagline}</p>
        </div>
        <nav aria-label="Footer" data-reveal="up" data-delay="100">
          <p className="eyebrow !text-white/75">Sections</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {SECTIONS.map((s) => (
              <li key={s.path}>
                <Link to={s.path} className="link-u font-semibold">{s.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div data-reveal="up" data-delay="200">
          <p className="eyebrow !text-white/75">Elsewhere</p>
          <div className="mt-3 flex gap-3">
            {socials.map(({ Icon, url, label }) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                className="grid h-12 w-12 place-items-center rounded-xl border-[2.5px] border-[#f5f2ff] shadow-[4px_4px_0_var(--magenta)] transition-transform hover:-translate-y-1 hover:bg-[#f5f2ff] hover:text-[color:var(--deep)]">
                <Icon size={20} />
              </a>
            ))}
            {personalData?.email && (
              <a href={`mailto:${personalData.email}`} aria-label="Email" title="Email"
                className="grid h-12 w-12 place-items-center rounded-xl border-[2.5px] border-[#f5f2ff] shadow-[4px_4px_0_var(--amber)] transition-transform hover:-translate-y-1 hover:bg-[#f5f2ff] hover:text-[color:var(--deep)]">
                <Mail size={20} />
              </a>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="https://topmate.io/sahil_gupta_1611/" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#f5f2ff] px-3 py-2 text-sm font-bold text-[#f5f2ff] transition-colors hover:bg-[#f5f2ff] hover:text-[color:var(--deep)]">
              Topmate <ArrowRight size={14} />
            </a>
            <a href="https://promptuary.in/" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#f5f2ff] px-3 py-2 text-sm font-bold text-[#f5f2ff] transition-colors hover:bg-[#f5f2ff] hover:text-[color:var(--deep)]">
              Promptuary <ArrowRight size={14} />
            </a>
          </div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="mt-6 inline-flex items-center gap-2 font-semibold text-white/75 hover:text-white">
            <ArrowUp size={16} /> Back to top
          </button>
        </div>
      </div>
      <div aria-hidden="true" className="select-none overflow-hidden px-[2vw] pb-4">
        <div data-bigname className="display flex justify-center whitespace-nowrap text-[14.5vw] uppercase leading-[0.9]">
          {(personalData?.name || '').split('').map((ch, i, arr) => (
            <span
              key={i}
              className="prism-text inline-block"
              style={{ whiteSpace: 'pre', backgroundSize: `${arr.length * 100}% 100%`, backgroundPosition: `${(i / Math.max(1, arr.length - 1)) * 100}% 0` }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
      <div className="wrap mono flex flex-wrap gap-2 border-t-2 border-white/15 py-4 pb-24 text-xs text-white/75 sm:pb-4">
        <span>© {Math.max(2027, new Date().getFullYear())} {personalData?.name}</span>
      </div>
    </footer>
  );
}
