import { useEffect, useRef, useState } from 'react';
import { useBackground } from '../contexts/BackgroundContext';
import { useTheme } from '../contexts/ThemeContext';
import { BACKGROUND_DEFAULTS, BUNDLES, LIMITS, MOTIONS, PATTERNS, PATTERN_MOTIONS } from '../lib/background';
import { THEMES as COLOR_THEMES, resolveTheme, themeIconColor } from '../lib/themes';
import { installSteps, promptInstall, useInstallState } from '../lib/install';
import { FONTS, SIZE, TYPE_DEFAULTS, WEIGHTS, loadFonts } from '../lib/typography';
import { DEFAULT_UI, UI_STYLES } from '../lib/uiStyles';
import RangeSlider from './RangeSlider';
import Shape from './Shape';
import { Close, Download, Eye, Font, Layers, Palette, Refresh, Sliders, Sparkles, THEME_ICONS } from './icons';

const TABS = [
  { id: 'theme', label: 'Theme', Icon: Palette },
  { id: 'style', label: 'Style', Icon: Layers },
  { id: 'text', label: 'Text', Icon: Font },
  { id: 'background', label: 'Background', Icon: Sparkles },
];

const HEADING = 'mono px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3';
const RESET = 'rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent-ink underline underline-offset-2';
const tile = (selected) => `rounded-xl border-2 transition-colors ${selected ? 'border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:border-line/30 hover:bg-[color:var(--surface-2)]'}`;

// Joined buttons, one choice at a time
function Segments({ label, options, value, onChange }) {
  return (
    <div className="flex overflow-hidden rounded-xl border-2 border-line" role="group" aria-label={label}>
      {options.map(({ id, label: text }, i) => (
        <button key={id} type="button" onClick={() => onChange(id)} aria-pressed={value === id}
          className={`min-w-0 flex-1 px-1 py-2 text-[12px] font-bold transition-colors focus-visible:-outline-offset-2 ${i ? 'border-l-2 border-line' : ''} ${value === id ? 'bg-violet text-white' : 'hover:bg-[color:var(--surface-3)]'}`}>
          {text}
        </button>
      ))}
    </div>
  );
}

function ThemeTab({ onDone }) {
  const { theme, setTheme, highContrast, setHighContrast } = useTheme();
  return (
    <div className="flex flex-1 flex-col justify-between gap-2">
      {[['Light', false], ['Dark', true]].map(([heading, dark]) => (
        <div key={heading} role="group" aria-label={`${heading} themes`}>
          <p className="mono mb-1 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3" aria-hidden="true">{heading}</p>
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
            {COLOR_THEMES.filter((item) => item.dark === dark).map((item) => {
              const ThemeIcon = THEME_ICONS[item.id];
              const selected = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setTheme(item.id); onDone(); }}
                  aria-pressed={selected}
                  className={`flex min-w-0 items-center gap-2 rounded-xl border-2 p-1.5 text-left text-[12px] font-bold transition-all hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--shadow-ink)] focus-visible:outline-offset-2 ${selected ? 'border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:border-line/30 hover:bg-[color:var(--surface-2)]'}`}
                >
                  {/* Each tile previews the theme in its own colours */}
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2" style={{ color: themeIconColor(item), background: item.bg, borderColor: item.colors[0] }}>
                    <ThemeIcon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate leading-tight">{item.label}</span>
                    <span className="mt-1 flex h-1.5 overflow-hidden rounded-full" aria-hidden="true">
                      {item.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setHighContrast((value) => !value)} aria-pressed={highContrast}
        className={`mt-3 flex w-full items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-xs font-extrabold transition-colors ${highContrast ? 'border-line bg-[color:var(--surface-2)] text-accent-ink' : 'border-line/20 hover:border-line/40 hover:bg-[color:var(--surface-2)]'}`}>
        <span className="grid h-7 w-7 place-items-center rounded-lg border border-line/25"><Eye size={15} /></span>
        <span className="flex-1">High contrast</span>
        <span className="mono text-[10px] uppercase tracking-wide text-ink-3">{highContrast ? 'On' : 'Off'}</span>
      </button>
    </div>
  );
}

function StyleTab() {
  const { uiStyle, setUiStyle } = useTheme();
  // Two of the previews are set in their style's own title font
  useEffect(() => { loadFonts(FONTS.filter((f) => UI_STYLES.some((s) => s.headline === f.id))); }, []);
  return (
    <>
      <p className={`${HEADING} mb-1.5`}>Interface style</p>
      <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Interface style">
        {UI_STYLES.map(({ id, label, blurb }) => (
          <button key={id} type="button" onClick={() => setUiStyle(id)} aria-pressed={uiStyle === id} className={`flex flex-col p-2 text-left ${tile(uiStyle === id)}`}>
            <span className="ui-demo" data-demo={id} aria-hidden="true"><b /></span>
            <span className="mt-2 block px-1 text-[13px] font-extrabold leading-tight">{label}</span>
            <span className="mt-0.5 hidden px-1 text-[11px] leading-snug text-ink-3 sm:block">{blurb}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 px-1 text-[11px] text-ink-3">Every style works with every colour theme.</p>
    </>
  );
}

function TextTab() {
  const { fontStyle, setFontStyle, fontWeight, setFontWeight, fontSize, setFontSize } = useTheme();
  const customType = fontStyle !== TYPE_DEFAULTS.fontStyle || fontWeight !== TYPE_DEFAULTS.fontWeight || fontSize !== TYPE_DEFAULTS.fontSize;
  const resetType = () => {
    setFontStyle(TYPE_DEFAULTS.fontStyle);
    setFontWeight(TYPE_DEFAULTS.fontWeight);
    setFontSize(TYPE_DEFAULTS.fontSize);
  };

  // The font logos are set in their own typefaces
  useEffect(() => { loadFonts(); }, []);

  return (
    <div className="flex flex-1 flex-col justify-between gap-3">
      <section>
      <div className="mb-1.5 flex h-6 items-center justify-between px-1">
        <span className="mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Font</span>
        {customType && (
          <button type="button" onClick={resetType} className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-accent-ink underline underline-offset-2">
            Reset text
          </button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1" role="group" aria-label="Font">
        {FONTS.map((font) => {
          const selected = fontStyle === font.id;
          const light = font.tint === 'violet' || font.tint === 'magenta';
          return (
            <button key={font.id} type="button" onClick={() => setFontStyle(font.id)} aria-pressed={selected} aria-label={`${font.label}, ${font.name}`} title={font.name}
              className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl border-2 px-0.5 py-2 transition-colors ${selected ? 'border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:border-line/30 hover:bg-[color:var(--surface-2)]'}`}>
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center border-2 border-line text-[17px] leading-none"
                style={{ fontFamily: font.family, fontWeight: 700, borderRadius: font.shape, background: `var(--${font.tint})`, color: light ? '#fff' : '#120d2b' }}>
                {font.glyph}
              </span>
              <span className="max-w-full truncate text-[11px] leading-tight" style={{ fontFamily: font.family, fontWeight: 650 }}>{font.label}</span>
            </button>
          );
        })}
      </div>
      </section>

      <section>
      <p id="type-weight" className="mono mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Weight</p>
      <div className="grid grid-cols-4 overflow-hidden rounded-xl border-2 border-line" role="group" aria-labelledby="type-weight">
        {WEIGHTS.map(({ value, label }, i) => (
          <button key={value} type="button" onClick={() => setFontWeight(value)} aria-pressed={fontWeight === value}
            className={`flex flex-col items-center gap-0.5 py-1.5 transition-colors focus-visible:-outline-offset-2 ${i ? 'border-l-2 border-line' : ''} ${fontWeight === value ? 'bg-violet text-white' : 'hover:bg-[color:var(--surface-3)]'}`}>
            <span aria-hidden="true" className="text-[17px] leading-none" style={{ fontWeight: value }}>Aa</span>
            <span className="text-[10.5px] font-semibold leading-tight">{label}</span>
          </button>
        ))}
      </div>
      </section>

      <section>
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Size</span>
        <span className="mono text-[11px] font-bold" aria-live="polite">{Math.round((fontSize / SIZE.base) * 100)}%</span>
      </div>
      <div className="flex items-center gap-2" role="group" aria-label="Text size">
        <button type="button" onClick={() => setFontSize(fontSize - 1)} disabled={fontSize <= SIZE.min} aria-label="Smaller text"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-line text-[12px] font-extrabold hover:bg-[color:var(--surface-3)] disabled:opacity-40">A</button>
        {/* One bar per size step, rising with the text size */}
        <div className="flex h-9 flex-1 items-end gap-1">
          {Array.from({ length: SIZE.max - SIZE.min + 1 }, (_, i) => SIZE.min + i).map((size, i) => (
            <button key={size} type="button" onClick={() => setFontSize(size)} aria-pressed={fontSize === size} aria-label={`${Math.round((size / SIZE.base) * 100)}% text size`}
              className="group/size flex h-full flex-1 items-end">
              <span className={`w-full rounded-[4px] border-2 transition-colors ${size <= fontSize ? 'border-line bg-violet' : 'border-line opacity-35 group-hover/size:opacity-70'}`} style={{ height: `${34 + i * 11}%` }} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setFontSize(fontSize + 1)} disabled={fontSize >= SIZE.max} aria-label="Larger text"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-line text-[19px] font-extrabold hover:bg-[color:var(--surface-3)] disabled:opacity-40">A</button>
      </div>
      </section>
    </div>
  );
}

// Section title with a reset link that shows once something in it has changed
function SettingsHeading({ id, title, keys }) {
  const { background, setBackground } = useBackground();
  const changed = keys.some((k) => String(background[k]) !== String(BACKGROUND_DEFAULTS[k]));
  return (
    <div className="mb-1.5 flex h-6 items-center justify-between">
      <h3 id={id} className={HEADING}>{title}</h3>
      {changed && (
        <button type="button" className={RESET} aria-label={`Reset ${title.toLowerCase()}`} onClick={() => setBackground(Object.fromEntries(keys.map((k) => [k, BACKGROUND_DEFAULTS[k]])))}>
          Reset
        </button>
      )}
    </div>
  );
}

const PATTERN_ART = {
  dots: <g fill="currentColor" stroke="none">{[6, 18, 30, 42].flatMap((x) => [6, 16, 26].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.9" />))}</g>,
  dashes: <path d="M3 6h7M16 6h7M29 6h7M42 6h4M9 16h7M22 16h7M35 16h7M3 26h7M16 26h7M29 26h7M42 26h4" />,
  crosses: <path d="M5 9h8M9 5v8M20 9h8M24 5v8M35 9h8M39 5v8M5 23h8M9 19v8M20 23h8M24 19v8M35 23h8M39 19v8" />,
  lines: <path d="M2 5h44M2 12.3h44M2 19.7h44M2 27h44" />,
  grid: <path d="M2 6h44M2 16h44M2 26h44M9 1v30M19 1v30M29 1v30M39 1v30" />,
  waves: <path d="M2 8q5.5-7 11 0t11 0 11 0 11 0M2 17q5.5-7 11 0t11 0 11 0 11 0M2 26q5.5-7 11 0t11 0 11 0 11 0" />,
  diagonal: <path d="M2 14L14 2M2 28L28 2M12 30L40 2M26 30L46 10M40 30l6-6" />,
  none: null,
};

function PatternSettings() {
  const { background: bg, setBackground } = useBackground();
  const off = bg.pattern === 'none';
  return (
    <section aria-labelledby="bg-pattern" className="mt-4 border-t-2 border-line/15 pt-3">
      <SettingsHeading id="bg-pattern" title="Pattern" keys={['pattern', 'patternMotion', 'gap', 'ink']} />
      <div className="grid grid-cols-4 gap-1" role="group" aria-label="Pattern">
        {PATTERNS.map(({ id, label }) => (
          <button key={id} type="button" onClick={() => setBackground({ pattern: id })} aria-pressed={bg.pattern === id} className={`flex flex-col items-center gap-1.5 px-1 py-2 ${tile(bg.pattern === id)}`}>
            {PATTERN_ART[id] ? (
              <svg width="48" height="32" viewBox="0 0 48 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-accent-ink" aria-hidden="true">{PATTERN_ART[id]}</svg>
            ) : <span className="grid h-8 place-items-center" aria-hidden="true"><span className="h-6 w-6 rounded-full border-2 border-dashed border-line opacity-60" /></span>}
            <span className="text-[12px] font-bold leading-tight">{label}</span>
          </button>
        ))}
      </div>
      <fieldset disabled={off} className="mt-3 space-y-3 disabled:opacity-40">
        <Segments label="Pattern motion" options={PATTERN_MOTIONS} value={bg.patternMotion} onChange={(patternMotion) => setBackground({ patternMotion })} />
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <RangeSlider label="Spacing" value={bg.gap} onChange={(gap) => setBackground({ gap })} {...LIMITS.gap} format={(v) => `${v}px`} />
          <RangeSlider label="Visibility" value={bg.ink} onChange={(ink) => setBackground({ ink })} {...LIMITS.ink} format={(v) => `${Math.round(v * 100)}%`} />
        </div>
      </fieldset>
    </section>
  );
}

function RippleSettings() {
  const { background: bg, setBackground } = useBackground();
  const off = bg.pattern === 'none';
  const dry = !bg.trail && !bg.tap && !bg.rain;
  return (
    <section aria-labelledby="bg-ripple" className="mt-4 border-t-2 border-line/15 pt-3">
      <SettingsHeading id="bg-ripple" title="Ripples" keys={['trail', 'tap', 'rain', 'strength', 'reach']} />
      {off && <p className="px-1 pb-2 text-[11px] text-ink-3">Ripples move the pattern, so pick one above to use them.</p>}
      <fieldset disabled={off} className="space-y-3 disabled:opacity-40">
        <div className="grid grid-cols-2 gap-2">
          {[['trail', 'Follow the pointer'], ['tap', 'On click or tap']].map(([key, label]) => (
            <button key={key} type="button" role="switch" aria-checked={bg[key]} onClick={() => setBackground({ [key]: !bg[key] })}
              className="flex items-center justify-between gap-2 rounded-xl border-2 border-line px-2.5 py-2 text-left text-[12px] font-bold hover:bg-[color:var(--surface-2)]">
              {label}
              <span className={`relative h-5 w-9 shrink-0 rounded-full border-2 border-line transition-colors ${bg[key] ? 'bg-violet' : 'bg-[color:var(--surface-3)]'}`} aria-hidden="true">
                <span className={`absolute top-0.5 h-3 w-3 rounded-full transition-[left] ${bg[key] ? 'left-[18px] bg-white' : 'left-0.5 bg-[color:var(--text-3)]'}`} />
              </span>
            </button>
          ))}
        </div>
        <RangeSlider label="Raindrops" value={bg.rain} onChange={(rain) => setBackground({ rain })} {...LIMITS.rain} format={(v) => (v ? `${v} a minute` : 'Off')} />
        <fieldset disabled={dry} className={`grid gap-x-6 gap-y-3 sm:grid-cols-2 ${dry && !off ? 'opacity-40' : ''}`}>
          <RangeSlider label="Strength" value={bg.strength} onChange={(strength) => setBackground({ strength })} {...LIMITS.strength} format={(v) => `${v}×`} />
          <RangeSlider label="Reach" value={bg.reach} onChange={(reach) => setBackground({ reach })} {...LIMITS.reach} />
        </fieldset>
      </fieldset>
    </section>
  );
}

function ShapeSettings() {
  const { background: bg, setBackground } = useBackground();
  const off = bg.bundle === 'none';
  const still = bg.motion === 'still';
  return (
    <section aria-labelledby="bg-shapes">
      <SettingsHeading id="bg-shapes" title="Floating shapes" keys={['bundle', 'count', 'size', 'motion', 'speed']} />
      <div className="grid grid-cols-3 gap-1" role="group" aria-label="Shape bundle">
        {[...BUNDLES, { id: 'none', label: 'None', kinds: [] }].map((b) => (
          <button key={b.id} type="button" onClick={() => setBackground({ bundle: b.id })} aria-pressed={bg.bundle === b.id} className={`flex flex-col items-center gap-1.5 px-1 py-2.5 ${tile(bg.bundle === b.id)}`}>
            <span className="flex h-8 items-center gap-1" aria-hidden="true">
              {b.kinds.slice(0, 3).map((kind, i) => <Shape key={kind} kind={kind} size={28} fill={`var(--${['violet', 'amber', 'teal'][i]})`} />)}
              {!b.kinds.length && <span className="h-7 w-7 rounded-full border-2 border-dashed border-line opacity-60" />}
            </span>
            <span className="text-[12px] font-bold leading-tight">{b.label}</span>
          </button>
        ))}
      </div>
      <fieldset disabled={off} className="mt-3 space-y-3 disabled:opacity-40">
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <RangeSlider label="Number" value={bg.count} onChange={(count) => setBackground({ count })} {...LIMITS.count} />
          <RangeSlider label="Size" value={bg.size} onChange={(size) => setBackground({ size })} {...LIMITS.size} format={(v) => `${v}px`} />
        </div>
        <p className="px-1 text-[11px] text-ink-3">Phones show the lower number, wide screens the higher one.</p>
        <Segments label="Shape motion" options={MOTIONS} value={bg.motion} onChange={(motion) => setBackground({ motion })} />
        <fieldset disabled={still} className={still && !off ? 'opacity-40' : ''}>
          <RangeSlider label="Speed" value={bg.speed} onChange={(speed) => setBackground({ speed })} {...LIMITS.speed} format={(v) => `${v}×`} />
        </fieldset>
      </fieldset>
    </section>
  );
}

const defaultAppearance = () => ({
  ...TYPE_DEFAULTS,
  theme: resolveTheme(null, window.matchMedia('(prefers-color-scheme: dark)').matches),
  autoTheme: true,
  uiStyle: DEFAULT_UI,
  highContrast: false,
});

// Why the full screen button on an iPad opened this menu
function FullScreenHint() {
  return (
    <div className="shrink-0 border-b-2 border-line/15 px-1 py-3 text-[12px]">
      <p className="font-bold">Full screen on iPad needs the app</p>
      <p className="text-[11px] text-ink-3">In the browser, iPadOS closes full screen as soon as you swipe down.</p>
      <p className="mt-1.5 font-bold">{installSteps(navigator)}</p>
    </div>
  );
}

// One slim row under every tab: install on the left, reset on the right
function MenuFooter() {
  const install = useInstallState();
  const { theme, autoTheme, uiStyle, fontStyle, fontWeight, fontSize, highContrast, applyAppearance } = useTheme();
  const { background, setBackground } = useBackground();
  const [steps, setSteps] = useState('');
  const [before, setBefore] = useState(null); // what a reset replaced, for Undo

  const appearance = { theme, autoTheme, uiStyle, fontStyle, fontWeight, fontSize, highContrast };
  const same = (a, b) => Object.keys(b).every((k) => String(a[k]) === String(b[k]));
  const isDefault = same(appearance, defaultAppearance()) && same(background, BACKGROUND_DEFAULTS);

  const reset = () => {
    setSteps('');
    setBefore({ appearance, background });
    applyAppearance(defaultAppearance());
    setBackground(BACKGROUND_DEFAULTS);
  };
  const undo = () => {
    applyAppearance(before.appearance);
    setBackground(before.background);
    setBefore(null);
  };
  const canUndo = before && isDefault;

  return (
    <div className="shrink-0 border-t-2 border-line/15 pt-2.5">
      {steps && install === 'manual' && <p role="status" className="mb-2 px-1 text-[12px] font-bold">{steps}</p>}
      <div className="flex h-8 items-center gap-3">
        {install !== 'installed' && (
          <button type="button" onClick={() => (install === 'ready' ? promptInstall() : setSteps(steps ? '' : installSteps(navigator)))}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border-2 border-line bg-amber px-2.5 text-[11.5px] font-bold text-[#120d2b]">
            <Download size={13} /> Install app
          </button>
        )}
        <p role="status" className="min-w-0 flex-1 truncate text-[11px] text-ink-3">
          {canUndo ? <>Settings reset. <button type="button" onClick={undo} className={RESET}>Undo</button></> : install !== 'installed' && 'Works offline'}
        </p>
        <span className="h-5 w-0.5 shrink-0 bg-[color:var(--line)] opacity-20" aria-hidden="true" />
        <button type="button" onClick={reset} disabled={isDefault} aria-label="Reset all view settings" title="Reset all view settings"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-line bg-[color:var(--surface-2)] hover:bg-[color:var(--surface-3)] disabled:opacity-40">
          <Refresh size={14} />
        </button>
      </div>
    </div>
  );
}

export default function ViewSettings({ menu, tab, onTab, forFullScreen }) {
  const { open, setOpen, toggle, close, anchorRef, panelRef } = menu;
  const tabs = useRef(null);
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation(); // the arrow keys also move between pages
    const next = (TABS.findIndex((t) => t.id === tab) + step + TABS.length) % TABS.length;
    onTab(TABS[next].id);
    tabs.current.children[next].focus();
  };

  return (
    <div ref={anchorRef}>
      <button
        type="button"
        onClick={toggle}
        className="icon-btn"
        aria-label="View settings: theme, style, text and background"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="view-settings"
        title="View settings"
      >
        <Sliders size={17} />
      </button>
      {open && (
        <div
          ref={panelRef}
          id="view-settings"
          role="group"
          aria-label="View settings"
          className="panel menu-panel absolute right-0 top-full z-[70] mt-2.5 flex w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border-[2.5px] border-line bg-[color:var(--surface)] p-3.5 text-ink-1 shadow-[7px_7px_0_var(--shadow-ink)]"
        >
          <div className="shrink-0 border-b-2 border-line/15 pb-2.5">
            <div className="flex items-center justify-between gap-2">
              <div ref={tabs} role="tablist" aria-label="View settings" onKeyDown={onKeyDown} className="flex min-w-0 gap-1">
                {TABS.map(({ id, label, Icon }) => (
                  <button key={id} type="button" role="tab" id={`vs-tab-${id}`} aria-selected={tab === id} aria-controls="vs-panel" tabIndex={tab === id ? 0 : -1} onClick={() => onTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-2 py-1.5 text-[12px] font-extrabold transition-colors sm:px-3 sm:text-[13px] ${tab === id ? 'border-line bg-violet text-white shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:bg-[color:var(--surface-3)]'}`}>
                    <Icon size={14} className="hidden sm:block" /> {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={close}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-line bg-[color:var(--surface-2)] shadow-[2px_2px_0_var(--shadow-ink)] transition-transform hover:-translate-y-0.5"
                aria-label="Close view settings"
              >
                <Close size={14} />
              </button>
            </div>
          </div>
          {forFullScreen && <FullScreenHint />}
          {/* Only this part scrolls. The key starts each tab at its top. Shorter tabs
              stretch to fill it, so the window looks full on every tab. */}
          <div key={tab} role="tabpanel" id="vs-panel" aria-labelledby={`vs-tab-${tab}`} className="scroll-slim -mx-3.5 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3.5 py-3">
            {tab === 'theme' && <ThemeTab onDone={() => setOpen(false)} />}
            {tab === 'style' && <StyleTab />}
            {tab === 'text' && <TextTab />}
            {tab === 'background' && <><ShapeSettings /><PatternSettings /><RippleSettings /></>}
          </div>
          <MenuFooter />
        </div>
      )}
    </div>
  );
}
