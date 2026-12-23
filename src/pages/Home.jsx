import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, createTimeline, stagger, utils } from 'animejs';
import { useAnime, revealAll, countUp, scrambleTo, splitIn, prefersReduced } from '../lib/motion';
import { useTour } from '../contexts/TourContext';
import { SECTIONS } from '../lib/sections';
import Magnet from '../components/vendor/reactbits/Magnet';
import SpotlightCard from '../components/vendor/reactbits/SpotlightCard';
import Marquee from '../components/Marquee';
import { PromptuaryAppsModal } from '../components/PromptuaryApps';
import { getAssetPath } from '../utils/paths';

const TopmateBooking = lazy(() => import('../components/TopmateBooking'));
import {
  ArrowRight, Book, Briefcase, Calendar, Certificate, Code, Degree, Download, Mail, Pdf, Pin, Refresh, Rocket, Sparkles, Terminal, User, Check,
} from '../components/icons';

function RotatingWord({ words }) {
  const el = useRef(null);
  useEffect(() => {
    if (!words.length) return undefined;
    let i = 0;
    let stop = () => {};
    const reduce = prefersReduced();
    const id = setInterval(() => {
      i = (i + 1) % words.length;
      stop();
      stop = scrambleTo(el.current, words[i], { duration: 650, reduce });
    }, 2400);
    return () => { clearInterval(id); stop(); };
  }, [words]);
  return (
    <span className="relative inline-block rounded-lg border-[2.5px] border-line bg-amber px-3 py-1 text-[#120d2b] shadow-[4px_4px_0_var(--shadow-ink)]">
      <span ref={el} className="mono font-bold" aria-live="polite">{words[0]}</span>
    </span>
  );
}

function AgentTerminal({ personal, work }) {
  const lines = [
    ['whoami', personal.name],
    ['role', `${work?.[0]?.position} @ ${work?.[0]?.company}`],
    ['focus --top 3', 'Agentic AI · Distributed Systems · Cloud'],
    ['based', personal.location?.split(',')[0]],
    ['status', 'shipping production AI'],
  ];
  const { introDone } = useTour();
  const root = useAnime(({ root, reduce }) => {
    const outs = root.querySelectorAll('[data-out]');
    const cmds = root.querySelectorAll('[data-cmd]');
    if (reduce || !introDone) {
      cmds.forEach((c) => (c.textContent = c.dataset.text));
      outs.forEach((o) => (o.textContent = o.dataset.text));
      return;
    }
    cmds.forEach((c) => (c.textContent = ''));
    outs.forEach((o) => (o.textContent = ''));
    const tl = createTimeline({ delay: 1100 });
    cmds.forEach((c, i) => {
      const t = { n: 0 };
      tl.add(t, { n: c.dataset.text.length, duration: c.dataset.text.length * 45, ease: 'linear', onUpdate: () => (c.textContent = c.dataset.text.slice(0, Math.round(t.n))) })
        .call(() => (outs[i].textContent = outs[i].dataset.text))
        .add(outs[i], { opacity: [0, 1], x: [-8, 0], duration: 300, ease: 'outQuad' })
        .add({}, { duration: 140 });
    });
  }, [introDone]);

  return (
    <div ref={root} className="card overflow-hidden !p-0" data-reveal="pop" data-delay="600">
      <div className="flex items-center gap-2 border-b-[2.5px] border-line bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] px-4 py-2.5">
        <span className="h-3.5 w-3.5 rounded-full border-2 border-line bg-coral" />
        <span className="h-3.5 w-3.5 rounded-full border-2 border-line bg-amber" />
        <span className="h-3.5 w-3.5 rounded-full border-2 border-line bg-teal" />
        <span className="mono ml-2 flex items-center gap-1.5 text-xs font-bold text-ink-2"><Terminal size={14} /> sahil@agent ~ zsh</span>
      </div>
      <div className="mono space-y-2 p-4 text-[12px] leading-relaxed sm:space-y-2.5 sm:p-5 sm:text-sm">
        {lines.map(([cmd, out]) => (
          <div key={cmd}>
            <div><span className="font-bold text-magenta-ink">❯</span> <span data-cmd data-text={cmd} className="font-bold" /></div>
            <div data-out data-text={`→ ${out}`} className="pl-4 text-ink-2" />
          </div>
        ))}
        <div><span className="font-bold text-magenta-ink">❯</span> <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-[var(--text-1)]" /></div>
      </div>
    </div>
  );
}

const CARD_ICONS = { Mail, Calendar, Sparkles };

// "Email me": copy the address, or open Gmail or the visitor's mail app
function EmailChooser({ email, subject, label, className }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); } catch { /* clipboard blocked: the address is shown to select by hand */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const su = encodeURIComponent(subject);
  const opt = 'mono inline-flex items-center justify-center whitespace-nowrap rounded-lg border-2 border-line bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink-1 transition-transform hover:-translate-y-0.5';
  return (
    <span ref={box} className="relative inline-flex" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <button type="button" className={className} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        {label} <ArrowRight size={16} className={`transition-transform duration-300 ${open ? '-rotate-90' : ''}`} />
      </button>
      {open && (
        <span role="dialog" aria-label="Email options" className="absolute bottom-[calc(100%+10px)] left-0 z-30 w-[290px] max-w-[calc(100vw-4rem)] rounded-2xl border-[2.5px] border-line bg-surface p-3 text-ink-1 shadow-[5px_5px_0_var(--shadow-ink)]">
          <span className="block select-all break-all text-sm font-extrabold">{email}</span>
          <span className="mt-2.5 grid grid-cols-3 gap-1.5">
            <button type="button" onClick={copy} className={opt}>{copied ? 'Copied' : 'Copy'}</button>
            <a className={opt} href={`https://mail.google.com/mail/?view=cm&to=${email}&su=${su}`} target="_blank" rel="noopener noreferrer">Gmail</a>
            <a className={opt} href={`mailto:${email}?subject=${su}`}>Mail app</a>
          </span>
        </span>
      )}
    </span>
  );
}

// Teaching, Topmate sessions and Promptuary, in one row under the hero buttons.
// They flip up after the intro, their icons idle-bob, and each card tilts toward the pointer with a shine sweep.
function HomeCards({ cards, email, introDone, promptuaryApps }) {
  const root = useRef(null);
  const reduce = prefersReduced();
  const [flipped, setFlipped] = useState({});
  const [showPromptuary, setShowPromptuary] = useState(false);

  // Turn a card over to show the story behind it
  const flip = (id) => {
    const card = root.current?.querySelector(`[data-hc-id="${id}"] [data-hc-flip]`);
    const next = !flipped[id];
    setFlipped((f) => ({ ...f, [id]: next }));
    if (!card) return;
    if (reduce) { card.style.transform = next ? 'rotateY(180deg)' : ''; return; }
    animate(card, { rotateY: next ? 180 : 0, duration: 1000, ease: 'outElastic(1, .75)' });
  };

  useEffect(() => {
    const el = root.current;
    if (!el || reduce || !introDone) return undefined;
    const items = el.querySelectorAll('[data-hc]');
    const icons = el.querySelectorAll('[data-hc-icon]');
    const entry = animate(items, {
      y: [70, 0],
      rotateX: [-75, 0],
      scale: [0.85, 1],
      opacity: [0, 1],
      duration: 1300,
      delay: stagger(140, { start: 1500 }),
      ease: 'outElastic(1, .7)',
    });
    const pop = animate(icons, { scale: [0, 1], rotate: [-200, 0], duration: 1200, delay: stagger(140, { start: 1800 }), ease: 'outElastic(1, .5)' });
    const bob = animate(icons, {
      y: [0, -5],
      rotate: () => utils.random(-8, 8),
      duration: () => utils.random(1400, 2000),
      delay: stagger(220, { start: 3200 }),
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });
    return () => { entry.revert(); pop.revert(); bob.revert(); };
  }, [introDone, reduce]);

  if (!cards?.length) return null;

  const tilt = (e) => {
    if (reduce || e.pointerType === 'touch') return;
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    animate(card, { rotateY: px * 14, rotateX: -py * 14, duration: 400, ease: 'outQuad' });
  };
  const enter = (e) => {
    if (reduce) return;
    const card = e.currentTarget;
    animate(card.querySelector('[data-hc-shine]'), { x: ['-120%', '220%'], duration: 900, ease: 'inOutQuad' });
    animate(card.querySelector('[data-hc-icon] > span'), { rotate: [0, 360], scale: [1, 1.25, 1], duration: 700, ease: 'outBack(2)' });
  };
  const leave = (e) => {
    if (reduce) return;
    animate(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 900, ease: 'outElastic(1, .5)' });
  };

  const [booking, setBooking] = useState(null);

  return (
    <div ref={root} className="grid gap-5 [perspective:1100px] md:grid-cols-3">
      {booking && (
        <Suspense fallback={null}>
          <TopmateBooking user={booking.user} profileUrl={booking.url} onClose={() => setBooking(null)} />
        </Suspense>
      )}
      {cards.map((c) => {
        const Icon = CARD_ICONS[c.icon] || Sparkles;
        const mail = c.link === 'mailto';
        const href = mail ? `mailto:${email}?subject=${encodeURIComponent(c.title)}` : c.link;
        const dark = ['violet', 'magenta'].includes(c.color);
        const ink = dark ? '#fff' : '#120d2b';
        const isFlipped = !!flipped[c.id];
        const face = 'relative flex flex-col overflow-hidden rounded-3xl border-[3px] border-line p-5 shadow-[7px_7px_0_var(--shadow-ink)] transition-shadow duration-300 [backface-visibility:hidden] [grid-area:1/1] group-hover:shadow-[11px_11px_0_var(--shadow-ink)] sm:p-6';
        const btnCls = 'inline-flex items-center gap-2 rounded-xl border-[2.5px] border-line bg-[#120d2b] px-4 py-2.5 text-sm font-extrabold text-white shadow-[3px_3px_0_var(--shadow-ink)] transition-transform duration-300 hover:-translate-y-0.5';
        // mailto: does nothing for visitors without a mail app, so email opens a small chooser instead
        const topmate = /topmate\.io\/([^/?#]+)/.exec(c.link || '')?.[1];
        const cta = mail ? (
          <EmailChooser email={email} subject={c.title} label={c.cta} className={btnCls} />
        ) : topmate ? (
          // Booking opens in a popup on the page; the iframe loads only on click
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setBooking({ user: topmate, url: c.link }); }}
            onPointerEnter={() => import('../components/TopmateBooking')}
            className={btnCls}
          >
            {c.cta} <ArrowRight size={16} />
          </button>
        ) : (
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={btnCls}>
            {c.cta} <ArrowRight size={16} />
          </a>
        );
        const badge = (text) => (
          <span className="mono inline-flex items-center gap-1.5 rounded-full border-2 border-line bg-surface px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-1">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
            </span>
            {text}
          </span>
        );
        const isPromptuary = c.id === 'promptuary' && promptuaryApps?.length > 0;
        const knowMoreBtn = isPromptuary && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setShowPromptuary(true); }}
            className="inline-flex items-center gap-1.5 rounded-xl border-[2.5px] border-line bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#120d2b] shadow-[3px_3px_0_var(--shadow-ink)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            Know more
          </button>
        );
        return (
          <div
            key={c.id}
            data-hc
            data-hc-id={c.id}
            className="group [transform-style:preserve-3d]"
            style={{ opacity: reduce ? 1 : 0 }}
            onPointerMove={tilt}
            onPointerEnter={enter}
            onPointerLeave={leave}
          >
            <div data-hc-flip className="grid h-full cursor-pointer [transform-style:preserve-3d]" onClick={() => flip(c.id)}>
              {/* Front: what it is */}
              <div
                className={face}
                style={{ background: `var(--${c.color})`, color: ink }}
                inert={isFlipped ? '' : undefined}
              >
                <span data-hc-shine aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[120%] -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
                <Icon size={150} className="pointer-events-none absolute -bottom-8 -right-6 opacity-[0.12] transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
                <div className="relative flex items-center justify-between gap-3">
                  <span data-hc-icon className="inline-flex">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border-[2.5px] border-line bg-surface text-ink-1 shadow-[3px_3px_0_var(--shadow-ink)]">
                      <Icon size={24} />
                    </span>
                  </span>
                  {badge(c.kicker)}
                </div>
                <h2 className="relative mt-5 text-2xl font-extrabold leading-[1.1] tracking-tight sm:text-[26px]">
                  {c.why ? (
                    <button
                      type="button"
                      className="relative text-left"
                      aria-expanded={isFlipped}
                      onClick={(e) => { e.stopPropagation(); flip(c.id); }}
                    >
                      {c.title}<span className="sr-only">. Show why I do this</span>
                    </button>
                  ) : c.title}
                </h2>
                <p className="relative mt-2 text-[15px] font-semibold leading-snug opacity-90">{c.text}</p>
                {c.tags?.length > 0 && (
                  <ul className="relative mt-4 flex flex-wrap gap-1.5">
                    {c.tags.map((t) => (
                      <li key={t} className="rounded-lg border-2 border-line bg-surface px-2 py-0.5 text-xs font-bold text-ink-1">{t}</li>
                    ))}
                  </ul>
                )}
                <div className="relative mt-auto pt-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {cta}
                    {knowMoreBtn}
                  </div>
                  {c.why && (
                    <span className="mono mt-3 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] opacity-80">
                      Why I do this <Refresh size={13} />
                    </span>
                  )}
                </div>
              </div>

              {/* Back: why I do it */}
              {c.why && (
                <div
                  className={`${face} [transform:rotateY(180deg)]`}
                  style={{ background: `color-mix(in srgb, var(--${c.color}) 30%, var(--surface))` }}
                  inert={isFlipped ? undefined : ''}
                  aria-hidden={!isFlipped}
                >
                  <div className="relative flex items-center justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border-[2.5px] border-line shadow-[3px_3px_0_var(--shadow-ink)]" style={{ background: `var(--${c.color})`, color: ink }}>
                      <Icon size={24} />
                    </span>
                    {badge('Why I do this')}
                  </div>
                  <p className="relative mt-5 text-[15px] font-medium leading-relaxed text-ink-1">{c.why}</p>
                  <div className="relative mt-auto pt-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {cta}
                      {knowMoreBtn}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); flip(c.id); }}
                      className="mono mt-3 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-2"
                    >
                      <Refresh size={13} /> Flip back
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
      {showPromptuary && promptuaryApps?.length > 0 && (
        <PromptuaryAppsModal
          apps={promptuaryApps}
          onClose={() => setShowPromptuary(false)}
        />
      )}
    </div>
  );
}

const TOUR_ICONS = { '/about': User, '/work': Briefcase, '/education': Degree, '/skills': Sparkles, '/projects': Code, '/certifications': Certificate, '/reading': Book, '/resume': Pdf };

export default function Home({ data }) {
  const { personal, work = [] } = data;
  const { introDone, visited } = useTour();
  const first = useRef(null);
  const last = useRef(null);
  const [lineA, lineB] = personal.name.toUpperCase().split(' ');
  const [jobTitle, ...otherTitles] = personal.titleLines || [personal.title];

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    root.querySelectorAll('[data-count]').forEach((el) => countUp(el, reduce));
    if (!introDone) return;
    splitIn(first.current, { delay: 100, step: 55, reduce });
    splitIn(last.current, { delay: 350, step: 55, reduce });
    if (reduce) return;
    animate(root.querySelectorAll('[data-hero]'), { y: [40, 0], opacity: [0, 1], duration: 1000, delay: stagger(90, { start: 250 }), ease: 'outExpo' });
    animate(root.querySelectorAll('[data-float]'), {
      y: () => utils.random(-26, -12),
      rotate: () => utils.random(-6, 6),
      duration: () => utils.random(2600, 3600),
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });
    animate(root.querySelectorAll('[data-sticker-in]'), { scale: [0, 1], rotate: [-40, 0], duration: 1100, delay: stagger(120, { start: 1200 }), ease: 'outElastic(1, .55)' });
  }, [introDone]);

  const stats = [
    { n: '5', suffix: '+', label: 'Years shipping enterprise software and AI solutions', bg: 'var(--violet)', fg: '#fff' },
    { n: '15', suffix: '+', label: 'Certifications from AWS, IIT Roorkee, Anthropic, Coding Blocks and more', bg: 'var(--amber)', fg: '#120d2b' },
    { n: '10', suffix: '+', label: 'Skill areas, including AI, backend, cloud, data and security', bg: 'var(--teal)', fg: '#120d2b' },
    { n: '25', suffix: '+', label: 'Engineers led and mentored', bg: 'var(--magenta)', fg: '#fff' },
  ];

  return (
    <div ref={root} className="page">
      {/* ── Hero ── */}
      <section className="wrap grid min-h-[100svh] items-center gap-10 pb-12 pt-28 sm:gap-12 sm:pb-16 sm:pt-32 lg:grid-cols-[1.25fr_1fr] lg:pt-28 xl:grid-cols-[1.42fr_1fr]">
        <div className="relative">
          <div data-hero className="mb-6 flex flex-wrap items-center gap-3">
            <span className="sticker bg-teal"><Pin size={14} /> {personal.location?.split(',')[0]}</span>
            {personal.showAvailableForOpportunities !== false && <span className="sticker bg-amber">Open to opportunities</span>}
          </div>
          <h1 className="display text-[17vw] uppercase leading-[0.85] sm:text-[6.5rem] lg:text-[7rem] xl:text-[8rem]">
            <span ref={first} className="block" style={{ opacity: introDone ? undefined : 0 }}>{lineA}</span>
            <span ref={last} className="block text-magenta dark:text-accent-ink" style={{ opacity: introDone ? undefined : 0 }}>{lineB}</span>
          </h1>
          <div data-hero className="mt-5 sm:mt-6">
            <p className="text-balance text-[clamp(1.44rem,6.72vw,1.92rem)] font-extrabold leading-tight tracking-[-0.035em] text-ink-1 sm:text-[2.7rem] lg:text-[2.1rem] xl:text-[2.58rem]">{jobTitle}</p>
            {work[0]?.company && <p className="mt-1.5 text-2xl font-bold leading-snug text-accent-ink sm:text-[2.04rem]">{work[0].company}</p>}
          </div>
          {otherTitles.map((t) => (
            <p key={t} data-hero className="mt-7 text-xl font-bold leading-snug tracking-tight text-ink-2 sm:mt-9 sm:text-[1.7rem]">{t}</p>
          ))}
          <div data-hero className="mt-3 flex flex-wrap items-center gap-3 text-lg">
            <span className="text-ink-2">Building with</span>
            <RotatingWord words={personal.buzzWords || []} />
          </div>
          <p data-hero className="mt-5 max-w-xl text-base leading-relaxed text-ink-2 sm:mt-6 sm:text-lg">{personal.tagline}.</p>
          <div data-hero className="mt-8 flex flex-wrap gap-4">
            <Magnet padding={50} magnetStrength={4}>
              <Link to="/about" className="btn btn-primary">
                <Rocket size={20} /> Take the tour <ArrowRight size={18} />
              </Link>
            </Magnet>
            <Magnet padding={50} magnetStrength={4}>
              <a href={getAssetPath(data.resume?.pdfUrl || '/Resume.pdf')} download className="btn btn-glass">
                <Download size={20} /> Résumé
              </a>
            </Magnet>
          </div>
        </div>

        <div>
          <div className="relative">
            <div data-float className="absolute -left-4 -top-10 z-20 hidden -rotate-6 sm:block">
              <span data-sticker-in style={{ display: 'inline-flex' }} className="sticker bg-magenta !text-white">Agentic AI</span>
            </div>
            <div data-float className="absolute -right-3 top-1/2 z-20 hidden rotate-6 sm:block">
              <span data-sticker-in style={{ display: 'inline-flex' }} className="sticker bg-amber">FDE</span>
            </div>
            <div data-float className="absolute -bottom-8 left-10 z-20 hidden -rotate-3 sm:block">
              <span data-sticker-in style={{ display: 'inline-flex' }} className="sticker bg-cyan">Cloud · Distributed systems</span>
            </div>
            <AgentTerminal personal={personal} work={work} />
          </div>
        </div>
        <div className="lg:col-span-2">
          <HomeCards cards={data.homeCards} email={personal.email} introDone={introDone} promptuaryApps={data.promptuaryApps} />
        </div>
      </section>

      {/* ── Ticker ── */}
      <div className="relative -mx-4 py-6">
        <Marquee items={personal.buzzWords || []} rotate={-2} bg="var(--violet)" color="#fff" />
        <Marquee items={['Forward deployed', 'Multi-agent systems', 'SSO · OAuth · SAML', 'Data pipelines', 'Kubernetes', 'MCP servers']} reverse rotate={1.5} className="-mt-3" />
      </div>

      {/* ── Right now + numbers: two squares side by side ── */}
      <div className="wrap grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-6">
        <section className="flex flex-col" aria-labelledby="now-h">
          <h2 id="now-h" className="eyebrow mb-6 !tracking-[0.12em]" data-reveal="up">Right now</h2>
          <div className="card flex flex-1 flex-col justify-between gap-6 p-5 sm:p-9 lg:aspect-square lg:p-7 xl:p-9" data-reveal="up">
            {work[0] && (
              <div className="flex items-center gap-4 sm:gap-5">
                {work[0].logo && (
                  <img src={getAssetPath(work[0].logo)} alt="" width="96" height="96" loading="lazy" decoding="async" className="h-16 w-16 shrink-0 rounded-2xl border-[2.5px] border-line bg-white object-contain p-2 shadow-[4px_4px_0_var(--shadow-ink)] sm:h-24 sm:w-24" />
                )}
                <div>
                  <p className="text-lg font-extrabold leading-tight sm:text-2xl">{work[0].position}</p>
                  <p className="mt-1 font-bold text-accent-ink sm:text-lg">{work[0].company}</p>
                </div>
              </div>
            )}
            <p className="text-[17px] font-semibold leading-relaxed sm:text-[22px] lg:text-[17px] xl:text-[22px]">{personal.bio}</p>
          </div>
        </section>
        <section className="flex flex-col" aria-labelledby="numbers-h">
          <h2 id="numbers-h" className="eyebrow mb-6 !tracking-[0.12em]" data-reveal="up">By the numbers</h2>
          <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-4 lg:aspect-square lg:gap-5" data-stagger="pop" data-step="90">
            {stats.map((s) => (
              <div key={s.label} className="brutal brutal-hover flex flex-col justify-between gap-3 rounded-[18px] p-4 sm:rounded-[22px] sm:p-6" style={{ background: s.bg, color: s.fg }}>
                <div className="display text-5xl sm:text-7xl" data-count={s.n} data-suffix={s.suffix}>{s.n}{s.suffix}</div>
                <div className="text-[13px] font-bold leading-snug sm:text-[17px]">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── The tour (bento) ── */}
      <section className="wrap py-12 sm:py-16" aria-labelledby="tour-h">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow" data-reveal="up">Eight rooms, one story</p>
            <h2 id="tour-h" className="display mt-2 text-5xl uppercase sm:text-7xl" data-reveal="up" data-delay="80">Pick a door</h2>
          </div>
          <p className="max-w-sm text-ink-2" data-reveal="up" data-delay="160">Every section has its own scene. Visited ones get a tick, and the meter in the corner keeps score.</p>
        </div>
        <div className="grid grid-flow-row-dense auto-rows-[150px] grid-cols-2 gap-4 sm:auto-rows-[190px] sm:gap-5 lg:grid-cols-4" data-stagger="tilt" data-step="80" style={{ perspective: 1200 }}>
          {SECTIONS.slice(1).map((s, i) => {
            const Icon = TOUR_ICONS[s.path];
            const big = i === 0;
            const wide = i === 5;
            return (
              <Link key={s.path} to={s.path} className={`group block ${big ? 'col-span-2 lg:row-span-2' : ''} ${wide ? 'col-span-2' : ''}`}>
                <SpotlightCard
                  theme="light"
                  spotlightColor={s.hex}
                  className="!h-full !rounded-[18px] !p-4 sm:!rounded-[22px] sm:!p-6 border-[2.5px] border-line transition-transform duration-200 group-hover:-translate-x-1 group-hover:-translate-y-1"
                  style={{
                    '--spotlight-card-surface': 'var(--glass-fill)',
                    '--spotlight-card-shadow': '6px 6px 0 var(--shadow-ink)',
                    '--spotlight-card-border': 'transparent',
                    backdropFilter: 'blur(16px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                  }}
                >
                  <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl border-[2.5px] border-line text-[#120d2b] sm:h-14 sm:w-14 sm:rounded-2xl shadow-[3px_3px_0_var(--shadow-ink)] transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110" style={{ background: s.color }}>
                        <Icon size={26} />
                      </span>
                      {visited.has(s.path) ? (
                        <span className="sticker bg-teal !px-1.5 !py-0.5 sm:!px-3 sm:!py-1"><Check size={14} /><span className="hidden sm:inline">seen</span></span>
                      ) : (
                        <span className="mono text-sm font-bold text-ink-3">{s.num}</span>
                      )}
                    </div>
                    <div className="mt-auto">
                      <div className={`display uppercase ${big ? 'text-4xl sm:text-6xl' : wide ? 'text-3xl sm:text-4xl' : 'text-[22px] sm:text-3xl'}`}>{s.name}</div>
                      <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink-2 sm:text-base">
                        <span className="truncate">{s.blurb}</span> <ArrowRight size={16} className="hidden shrink-0 transition-transform duration-300 group-hover:translate-x-2 sm:inline-flex" />
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
