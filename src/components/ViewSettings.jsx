import { useEffect, useRef } from 'react';
import { useBackground } from '../contexts/BackgroundContext';
import { useTheme } from '../contexts/ThemeContext';
import { BACKGROUND_DEFAULTS, BUNDLES, LIMITS, MOTIONS } from '../lib/background';
import { THEMES as COLOR_THEMES, themeIconColor } from '../lib/themes';
import { FONTS, SIZE, TYPE_DEFAULTS, WEIGHTS, loadFonts } from '../lib/typography';
import RangeSlider from './RangeSlider';
import Shape from './Shape';
import { Close, Eye, Font, Palette, Sliders, Sparkles, THEME_ICONS } from './icons';

const TABS = [
  { id: 'theme', label: 'Theme', Icon: Palette },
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
    <>
      {[['Light', false], ['Dark', true]].map(([heading, dark]) => (
        <div key={heading} role="group" aria-label={`${heading} themes`} className="mb-2">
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
    <>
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

      <p id="type-weight" className="mono mb-1.5 mt-3 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">Weight</p>
      <div className="grid grid-cols-4 overflow-hidden rounded-xl border-2 border-line" role="group" aria-labelledby="type-weight">
        {WEIGHTS.map(({ value, label }, i) => (
          <button key={value} type="button" onClick={() => setFontWeight(value)} aria-pressed={fontWeight === value}
            className={`flex flex-col items-center gap-0.5 py-1.5 transition-colors focus-visible:-outline-offset-2 ${i ? 'border-l-2 border-line' : ''} ${fontWeight === value ? 'bg-violet text-white' : 'hover:bg-[color:var(--surface-3)]'}`}>
            <span aria-hidden="true" className="text-[17px] leading-none" style={{ fontWeight: value }}>Aa</span>
            <span className="text-[10.5px] font-semibold leading-tight">{label}</span>
          </button>
        ))}
      </div>

      <div className="mb-1.5 mt-3 flex items-center justify-between px-1">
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
    </>
  );
}

const SHAPE_KEYS = ['bundle', 'count', 'size', 'motion', 'speed'];
const pick = (from, keys) => Object.fromEntries(keys.map((k) => [k, from[k]]));

function BackgroundTab() {
  const { background: bg, setBackground } = useBackground();
  const changed = SHAPE_KEYS.some((k) => String(bg[k]) !== String(BACKGROUND_DEFAULTS[k]));
  const off = bg.bundle === 'none';
  const still = bg.motion === 'still';
  return (
    <section aria-labelledby="bg-shapes">
      <div className="mb-1.5 flex h-6 items-center justify-between">
        <h3 id="bg-shapes" className={HEADING}>Floating shapes</h3>
        {changed && <button type="button" className={RESET} onClick={() => setBackground(pick(BACKGROUND_DEFAULTS, SHAPE_KEYS))}>Reset shapes</button>}
      </div>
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

export default function ViewSettings({ menu, tab, onTab }) {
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
    <div ref={anchorRef} className="sm:relative">
      <button
        type="button"
        onClick={toggle}
        className="icon-btn"
        aria-label="View settings: theme, text and background"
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
          className="scroll-slim absolute inset-x-0 top-full z-[70] mt-2.5 max-h-[calc(100dvh-108px)] overflow-y-auto rounded-2xl border-[2.5px] border-line bg-[color:var(--surface)] p-3.5 text-ink-1 shadow-[7px_7px_0_var(--shadow-ink)] sm:left-auto sm:w-[560px]"
        >
          <div className="sticky -top-3.5 z-10 -mt-3.5 mb-3 border-b-2 border-line/15 bg-[color:var(--surface)] pb-2.5 pt-3.5">
            <div className="flex items-center justify-between gap-2">
              <div ref={tabs} role="tablist" aria-label="View settings" onKeyDown={onKeyDown} className="flex min-w-0 gap-1">
                {TABS.map(({ id, label, Icon }) => (
                  <button key={id} type="button" role="tab" id={`vs-tab-${id}`} aria-selected={tab === id} aria-controls="vs-panel" tabIndex={tab === id ? 0 : -1} onClick={() => onTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-2 py-1.5 text-[12px] font-extrabold transition-colors sm:px-3 sm:text-[13px] ${tab === id ? 'border-line bg-violet text-white shadow-[2px_2px_0_var(--shadow-ink)]' : 'border-transparent hover:bg-[color:var(--surface-3)]'}`}>
                    <Icon size={14} /> {label}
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
          <div role="tabpanel" id="vs-panel" aria-labelledby={`vs-tab-${tab}`}>
            {tab === 'theme' && <ThemeTab onDone={() => setOpen(false)} />}
            {tab === 'text' && <TextTab />}
            {tab === 'background' && <BackgroundTab />}
          </div>
        </div>
      )}
    </div>
  );
}
