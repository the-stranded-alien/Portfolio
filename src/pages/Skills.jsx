import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, onScroll, stagger } from 'animejs';
import PageHeader from '../components/PageHeader';
import { useAnime, revealAll, prefersReduced } from '../lib/motion';
import { useTheme } from '../contexts/ThemeContext';
import { Brain, Chart, Cloud, Code, Cpu, Database, Server, Settings, Star } from '../components/icons';

const META = {
  'Generative AI & Agentic AI': { Icon: Brain, color: 'var(--violet)', fg: '#fff' },
  'Backend Development': { Icon: Server, color: 'var(--magenta)', fg: '#fff' },
  Databases: { Icon: Database, color: 'var(--amber)', fg: '#120d2b' },
  'Cloud & DevOps': { Icon: Cloud, color: 'var(--teal)', fg: '#120d2b' },
  'Programming Languages': { Icon: Code, color: 'var(--cyan)', fg: '#120d2b' },
  'Tools & Other': { Icon: Settings, color: 'var(--coral)', fg: '#120d2b' },
  'Frontend Development': { Icon: Cpu, color: 'var(--violet)', fg: '#fff' },
  'Data Science': { Icon: Chart, color: 'var(--magenta)', fg: '#fff' },
};

const label = (name) => name.replace(' & ', ' &\n').replace(' Development', '\nDev');

function SkillRadar({ cats, active }) {
  const box = useRef(null);
  const chart = useRef(null);
  const lib = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    let alive = true;
    let ro;
    import('../lib/echarts').then((mod) => {
      if (!alive || !box.current) return;
      lib.current = mod;
      const echarts = mod.default;
      const t = mod.tokens();
      chart.current?.dispose();
      const c = echarts.init(box.current, null, { renderer: 'svg' });
      chart.current = c;
      c.setOption({
        aria: { enabled: true, decal: { show: false } },
        animationDuration: prefersReduced() ? 0 : 1600,
        animationEasing: 'elasticOut',
        tooltip: { trigger: 'item', backgroundColor: t.surface, borderColor: t.line, borderWidth: 2, textStyle: { color: t.text1, fontFamily: t.font } },
        radar: {
          indicator: cats.map(([name]) => ({ name: label(name), max: 5 })),
          radius: '64%',
          splitNumber: 5,
          axisName: { color: t.text1, fontFamily: t.font, fontWeight: 700, fontSize: 12, lineHeight: 15 },
          splitLine: { lineStyle: { color: t.text3, opacity: 0.35, width: 1.5 } },
          splitArea: { show: false },
          axisLine: { lineStyle: { color: t.text3, opacity: 0.35 } },
        },
        series: [{
          type: 'radar',
          name: 'Self-rated depth (out of 5)',
          symbol: 'rect',
          symbolSize: 10,
          lineStyle: { width: 3.5, color: t.line },
          itemStyle: { color: t.amber, borderColor: t.line, borderWidth: 2.5 },
          areaStyle: { color: t.violet, opacity: 0.55 },
          data: [{ value: cats.map(([, c]) => c.rating ?? 5), name: 'Depth' }],
        }],
      });
      ro = new ResizeObserver(() => c.resize());
      ro.observe(box.current);
    });
    return () => {
      alive = false;
      ro?.disconnect();
      chart.current?.dispose();
      chart.current = null;
    };
  }, [cats, theme]);

  useEffect(() => {
    const c = chart.current;
    if (!c) return;
    const t = lib.current.tokens();
    const hot = active == null ? null : label(cats[active][0]);
    c.setOption({
      radar: {
        axisName: {
          formatter: (n) => (n === hot ? `{hl|${n}}` : n),
          rich: { hl: { backgroundColor: t.amber, color: '#120d2b', borderColor: t.line, borderWidth: 2, borderRadius: 5, padding: [4, 6], fontWeight: 800, fontSize: 12, lineHeight: 15 } },
        },
      },
    });
  }, [active, cats]);

  return <div ref={box} className="h-[320px] w-full sm:h-[460px]" role="img" aria-label={`Skill depth by area: ${cats.map(([n, c]) => `${n} ${c.rating ?? 5} of 5`).join(', ')}`} />;
}

export default function Skills({ data }) {
  const cats = useMemo(
    () => Object.entries(data.skills || {}).map(([k, v]) => [k, Array.isArray(v) ? { rating: 5, items: v } : v]),
    [data.skills]
  );
  const [active, setActive] = useState(null);
  const total = cats.reduce((n, [, c]) => n + c.items.length, 0);

  const root = useAnime(({ root, reduce }) => {
    revealAll(root, reduce);
    if (reduce) return;
    root.querySelectorAll('[data-meter]').forEach((m) => {
      animate(m.children, {
        scaleY: [0, 1],
        delay: stagger(70),
        duration: 700,
        ease: 'outElastic(1, .6)',
        autoplay: onScroll({ target: m, enter: 'bottom-=40 top', repeat: false }),
      });
    });
  });

  return (
    <div ref={root} className="page">
      <PageHeader title="Skills" lede={`${total} tools and techniques across ${cats.length} areas, rated honestly from 1 to 5.`} />

      <section className="wrap grid gap-8 pb-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="card p-2 sm:p-6" data-reveal="pop">
          <p className="eyebrow px-2 pt-1">Depth map</p>
          <SkillRadar cats={cats} active={active} />
        </div>
        <div data-reveal="right">
          <h2 className="display text-4xl uppercase sm:text-6xl">Backend at heart, <span className="prism-text">AI</span> in the loop.</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-2 sm:mt-5 sm:text-lg">
            Five years of distributed systems and APIs underneath; agents, MCP and RAG on top. Hover a card below to see where it sits on the map.
          </p>
        </div>
      </section>

      <section className="wrap pb-10">
        <div className="grid gap-5 sm:gap-6 md:grid-cols-2" data-stagger="up" data-step="80">
          {cats.map(([name, c], i) => {
            const m = META[name] || { Icon: Star, color: 'var(--amber)', fg: '#120d2b' };
            const r = c.rating ?? 5;
            return (
              <article key={name} className="card brutal-hover p-4 sm:p-6" onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                <div className="flex items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[2.5px] border-line shadow-[3px_3px_0_var(--shadow-ink)] sm:h-14 sm:w-14 sm:rounded-2xl" style={{ background: m.color, color: m.fg }}>
                    <m.Icon size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[17px] font-extrabold leading-tight tracking-tight sm:text-xl">{name}</h3>
                    <div className="mono text-xs font-bold text-ink-3">{c.items.length} skills</div>
                  </div>
                  <div className="flex items-end gap-1" data-meter aria-label={`Rated ${r} out of 5`} role="img">
                    {[1, 2, 3, 4, 5].map((k) => {
                      const fill = Math.max(0, Math.min(1, r - (k - 1)));
                      return (
                        <span key={k} className="relative block w-2.5 origin-bottom sm:w-3 overflow-hidden rounded-[3px] border-2 border-line bg-surface" style={{ height: 10 + k * 5 }}>
                          <span className="absolute inset-x-0 bottom-0" style={{ height: `${fill * 100}%`, background: m.color }} />
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                  {c.items.map((s) => <span key={s} className="chip">{s}</span>)}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
