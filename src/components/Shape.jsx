// Every floating shape, drawn on a 40 × 40 board with the theme's outline.
const LINE = { stroke: 'var(--line)', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };

// A stroke with an outline: thick in the line colour, thinner in the fill on top
const Tube = ({ d, fill }) => (
  <>
    <path d={d} fill="none" {...LINE} strokeWidth={8} />
    <path d={d} fill="none" {...LINE} strokeWidth={3.6} style={{ stroke: fill }} />
  </>
);
const eye = (x, y, r = 2.4) => <circle key={x} cx={x} cy={y} r={r} fill="var(--line)" />;

const DRAW = {
  // Geometric
  ring: (f) => <><circle cx="20" cy="20" r="15" fill="none" {...LINE} strokeWidth={5} style={{ stroke: f }} /><circle cx="20" cy="20" r="15" fill="none" {...LINE} strokeWidth={1.5} /></>,
  square: (f) => <rect x="5" y="5" width="30" height="30" rx="4" fill={f} {...LINE} />,
  plus: (f) => <path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" fill={f} {...LINE} />,
  star: (f) => <path d="M20 2l4 12 13 1-10 8 4 13-11-7-11 7 4-13L3 15l13-1z" fill={f} {...LINE} />,
  zigzag: (f) => <path d="M2 24l7-9 7 9 7-9 7 9 7-9" fill="none" {...LINE} strokeWidth={4} style={{ stroke: f }} />,
  triangle: (f) => <path d="M20 4l17 30H3z" fill={f} {...LINE} />,
  dot: (f) => <circle cx="20" cy="20" r="16" fill={f} {...LINE} strokeWidth={5} />,
  // Cosmic
  planet: (f) => (
    <g transform="rotate(-20 20 20)">
      <path d="M2 20a18 6 0 0 1 36 0" fill="none" {...LINE} />
      <circle cx="20" cy="20" r="11.5" fill={f} {...LINE} />
      <path d="M2 20a18 6 0 0 0 36 0" fill="none" {...LINE} />
    </g>
  ),
  sparkle: (f) => <path d="M20 2c2 11 7 16 18 18-11 2-16 7-18 18-2-11-7-16-18-18C13 18 18 13 20 2z" fill={f} {...LINE} />,
  moon: (f) => <path d="M26 4a16.5 16.5 0 1 0 10 22A14 14 0 0 1 26 4z" fill={f} {...LINE} />,
  rocket: (f) => (
    <g transform="rotate(35 20 20)">
      <path d="M13 19l-7 8v7l8-5M27 19l7 8v7l-8-5" fill="var(--surface)" {...LINE} />
      <path d="M20 2c7 6 9 16 6.5 27h-13C11 18 13 8 20 2z" fill={f} {...LINE} />
      <circle cx="20" cy="15" r="3.5" fill="var(--surface)" {...LINE} strokeWidth={2.4} />
      <path d="M17 33l3 5 3-5" fill="none" {...LINE} />
    </g>
  ),
  comet: (f) => <><path d="M17 15L4 24M20 21L6 35M26 24l-9 13" fill="none" {...LINE} /><circle cx="27" cy="13" r="9" fill={f} {...LINE} /></>,
  // Code
  braces: (f) => <Tube fill={f} d="M14 5c-5 0-5 3-5 7s0 6-4 8c4 2 4 4 4 8s0 7 5 7M26 5c5 0 5 3 5 7s0 6 4 8c-4 2-4 4-4 8s0 7-5 7" />,
  prompt: (f) => <><rect x="3" y="6" width="34" height="28" rx="4" fill={f} {...LINE} /><path d="M10 15l6 5-6 5M20 26h9" fill="none" {...LINE} /></>,
  tag: (f) => <Tube fill={f} d="M12 11l-8 9 8 9M28 11l8 9-8 9M23 7l-6 26" />,
  cursor: (f) => <path d="M8 3l25 15-11 3-6 12z" fill={f} {...LINE} />,
  hash: (f) => <Tube fill={f} d="M16 5l-4 30M28 5l-4 30M6 14h29M5 26h29" />,
  // Botanical
  leaf: (f) => <><path d="M6 34C3 15 14 5 35 5c1 20-9 31-29 29z" fill={f} {...LINE} /><path d="M6 34l17-17" fill="none" {...LINE} /></>,
  flower: (f) => (
    <>
      {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="20" cy="10" r="7" fill={f} {...LINE} strokeWidth={2.6} transform={`rotate(${a} 20 20)`} />)}
      <circle cx="20" cy="20" r="5.5" fill="var(--surface)" {...LINE} strokeWidth={2.6} />
    </>
  ),
  mushroom: (f) => <><path d="M14 20h12l2 15H12z" fill="var(--surface)" {...LINE} /><path d="M3 21C3 11 11 4 20 4s17 7 17 17z" fill={f} {...LINE} />{eye(14, 13)}{eye(25, 11, 3)}</>,
  sprout: (f) => <><path d="M20 37V19" fill="none" {...LINE} /><path d="M20 23C20 13 13 8 4 9c0 10 6 15 16 14zM20 18c0-9 6-14 15-13 1 10-5 15-15 13z" fill={f} {...LINE} /></>,
  raindrop: (f) => <><path d="M20 3c8 10 12 15 12 21a12 12 0 0 1-24 0C8 18 12 13 20 3z" fill={f} {...LINE} /><path d="M14 25a6 6 0 0 0 5 6" fill="none" {...LINE} strokeWidth={2.4} /></>,
  // Arcade
  tetT: (f) => <><path d="M3 9h34v12H26v11H14V21H3z" fill={f} {...LINE} /><path d="M14 9v12h12V9" fill="none" {...LINE} strokeWidth={2} /></>,
  heart: (f) => <path d="M9 6h8v4h6V6h8v4h5v10h-4v5h-4v4h-4v5h-8v-5h-4v-4H8v-5H4V10h5z" fill={f} {...LINE} />,
  ghost: (f) => <><path d="M6 36V18a14 14 0 0 1 28 0v18l-4.7-5-4.6 5-4.7-5-4.7 5-4.6-5z" fill={f} {...LINE} />{eye(15, 18, 2.8)}{eye(25, 18, 2.8)}</>,
  tetS: (f) => <><path d="M14 8h23v12H26v12H3V20h11z" fill={f} {...LINE} /><path d="M26 8v12H14v12" fill="none" {...LINE} strokeWidth={2} /></>,
  chomper: (f) => <><path d="M34 11a17 17 0 1 0 0 18l-14-9z" fill={f} {...LINE} />{eye(21, 11)}</>,
  pad: (f) => <><rect x="2" y="10" width="36" height="20" rx="10" fill={f} {...LINE} /><path d="M12 16v8M8 20h8" fill="none" {...LINE} />{eye(25, 22)}{eye(31, 18)}</>,
};

export default function Shape({ kind, size, fill }) {
  return <svg width={size} height={size} viewBox="-2 -2 44 44" aria-hidden="true">{DRAW[kind]?.(fill)}</svg>;
}
