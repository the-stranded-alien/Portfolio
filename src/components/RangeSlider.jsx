// Slider with one or two handles. Built on native range inputs, so keyboard,
// touch and screen readers work without extra code.
export default function RangeSlider({ label, value, onChange, min, max, step = 1, format = String }) {
  const pair = Array.isArray(value);
  const values = pair ? value : [value];
  const at = (v) => ((v - min) / (max - min)) * 100;
  const from = pair ? at(value[0]) : 0;
  const to = at(values[values.length - 1]);
  const change = (i, next) => {
    if (!pair) { onChange(next); return; }
    // Handles stop at each other instead of crossing
    onChange(i === 0 ? [Math.min(next, value[1]), value[1]] : [value[0], Math.max(next, value[0])]);
  };
  return (
    <div>
      <div className="flex items-baseline justify-between px-1 text-[12px] font-semibold">
        <span>{label}</span>
        <span className="mono text-[11px] font-bold">{values.map(format).join(' – ')}</span>
      </div>
      <div className="range mt-1" style={{ '--from': `${from}%`, '--to': `${to}%` }}>
        {values.map((v, i) => (
          <input
            key={i}
            type="range"
            min={min}
            max={max}
            step={step}
            value={v}
            onChange={(e) => change(i, Number(e.target.value))}
            aria-label={pair ? `${label}, ${i ? 'most' : 'least'}` : label}
            aria-valuetext={format(v)}
            // Both handles at the far end: keep the lower one reachable
            style={pair && i === 0 && v > (min + max) / 2 ? { zIndex: 2 } : undefined}
          />
        ))}
      </div>
    </div>
  );
}
