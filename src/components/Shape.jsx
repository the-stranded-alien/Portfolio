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
  // Music
  note: (f) => <><path d="M14 30V7l20-4v22" fill="none" {...LINE} strokeWidth={3.6} /><path d="M14 13l20-4" fill="none" {...LINE} strokeWidth={3.6} /><ellipse cx="9" cy="31" rx="6" ry="5" fill={f} {...LINE} /><ellipse cx="29" cy="26" rx="6" ry="5" fill={f} {...LINE} /></>,
  vinyl: (f) => <><circle cx="20" cy="20" r="17" fill={f} {...LINE} /><path d="M9 20a11 11 0 0 1 11-11M31 20a11 11 0 0 1-11 11" fill="none" {...LINE} strokeWidth={2} /><circle cx="20" cy="20" r="5.5" fill="var(--surface)" {...LINE} strokeWidth={2.4} />{eye(20, 20, 1.4)}</>,
  headphones: (f) => <><path d="M6 25v-5a14 14 0 0 1 28 0v5" fill="none" {...LINE} strokeWidth={3.6} /><rect x="3" y="22" width="9" height="14" rx="4" fill={f} {...LINE} /><rect x="28" y="22" width="9" height="14" rx="4" fill={f} {...LINE} /></>,
  cassette: (f) => <><rect x="2" y="7" width="36" height="26" rx="4" fill={f} {...LINE} /><rect x="8" y="13" width="24" height="10" rx="5" fill="var(--surface)" {...LINE} strokeWidth={2.4} />{eye(14, 18, 2)}{eye(26, 18, 2)}<path d="M11 33l3-5h12l3 5" fill="none" {...LINE} strokeWidth={2.4} /></>,
  speaker: (f) => <><rect x="7" y="2" width="26" height="36" rx="4" fill={f} {...LINE} /><circle cx="20" cy="25" r="8" fill="var(--surface)" {...LINE} strokeWidth={2.6} />{eye(20, 25, 2.6)}{eye(20, 10, 3)}</>,
  // Weather
  sun: (f) => <><path d="M20 1v5M20 34v5M1 20h5M34 20h5M6.5 6.5l3.5 3.5M30 30l3.5 3.5M6.5 33.5L10 30M30 10l3.5-3.5" fill="none" {...LINE} /><circle cx="20" cy="20" r="9.5" fill={f} {...LINE} /></>,
  cloud: (f) => <path d="M11 32a8 8 0 0 1-1-16 11 11 0 0 1 21-1 8.5 8.5 0 0 1-1 17z" fill={f} {...LINE} />,
  umbrella: (f) => <><path d="M20 19v13a4 4 0 0 0 8 0" fill="none" {...LINE} /><path d="M2 21a18 18 0 0 1 36 0c-3-3-9-3-12 0-3-3-9-3-12 0-3-3-9-3-12 0z" fill={f} {...LINE} /></>,
  bolt: (f) => <path d="M23 2L7 23h11l-3 15 18-22H21z" fill={f} {...LINE} />,
  snowflake: (f) => <Tube fill={f} d="M20 4v32M6 12l28 16M34 12L6 28M15 6l5 5 5-5M15 34l5-5 5 5" />,
  // Undersea
  fish: (f) => <><path d="M26 20l11-9v18z" fill={f} {...LINE} /><path d="M2 20c6-14 21-14 27 0-6 14-21 14-27 0z" fill={f} {...LINE} />{eye(10, 18)}<path d="M18 13c3 4 3 10 0 14" fill="none" {...LINE} strokeWidth={2.2} /></>,
  anchor: (f) => <Tube fill={f} d="M20 13v22M12 18h16M5 24c1 7 7 11 15 11s14-4 15-11M20 13a4.5 4.5 0 1 1 .1 0" />,
  starfish: (f) => <><path d="M20 3c4 0 4 9 7 11s11 0 11 4-8 6-9 9 4 10 1 12-8-5-10-5-7 7-10 5 2-9 1-12-9-5-9-9 8-2 11-4 3-11 7-11z" fill={f} {...LINE} />{eye(16, 20, 2)}{eye(24, 20, 2)}</>,
  shell: (f) => <><path d="M15 34C5 28 1 19 5 11 9 4 15 3 20 3s11 1 15 8c4 8 0 17-10 23z" fill={f} {...LINE} /><path d="M20 32V10M16 31L10 13M24 31l6-18" fill="none" {...LINE} strokeWidth={2.2} /></>,
  jellyfish: (f) => <><path d="M11 21c-3 5 2 8-1 15M20 21c-3 5 3 9 0 16M29 21c-3 5 2 8-1 15" fill="none" {...LINE} /><path d="M4 21C4 10 11 3 20 3s16 7 16 18c-3 2-5 2-8 0-3 2-5 2-8 0-3 2-5 2-8 0-3 2-5 2-8 0z" fill={f} {...LINE} />{eye(15, 13, 2)}{eye(25, 13, 2)}</>,
  // Café
  mug: (f) => <><path d="M28 17h4a5 5 0 0 1 0 11h-4" fill="none" {...LINE} /><path d="M5 13h23v15a7 7 0 0 1-7 7h-9a7 7 0 0 1-7-7z" fill={f} {...LINE} /><path d="M12 8c-2-2 2-3 0-6M20 8c-2-2 2-3 0-6" fill="none" {...LINE} strokeWidth={2.4} /></>,
  donut: (f) => <><circle cx="20" cy="20" r="17" fill={f} {...LINE} /><circle cx="20" cy="20" r="5.5" fill="var(--surface)" {...LINE} /><path d="M10 13l3 2M26 9l-1 3M31 21l-3 1M11 26l3-1M22 32l0-3" fill="none" {...LINE} strokeWidth={2.4} /></>,
  cupcake: (f) => <><path d="M8 22h24l-4 15H12z" fill="var(--surface)" {...LINE} /><path d="M16 23l1 13M24 23l-1 13" fill="none" {...LINE} strokeWidth={2} /><path d="M7 22c-5-1-4-9 2-9C10 6 15 4 20 4s10 2 11 9c6 0 7 8 2 9z" fill={f} {...LINE} /></>,
  bean: (f) => <g transform="rotate(35 20 20)"><ellipse cx="20" cy="20" rx="11.5" ry="17" fill={f} {...LINE} /><path d="M20 3c-6 7 6 11 0 17s4 11 0 17" fill="none" {...LINE} strokeWidth={2.6} /></g>,
  cookie: (f) => <><path d="M22 3a17 17 0 1 0 15 19c-4 1-7-1-7-5-5 1-8-3-8-7 0-2 0-5 0-7z" fill={f} {...LINE} />{eye(13, 15)}{eye(12, 25, 2)}{eye(21, 21, 2)}{eye(22, 30)}</>,
  // Travel
  balloon: (f) => <><path d="M16 28l1 4M24 28l-1 4" fill="none" {...LINE} strokeWidth={2.4} /><path d="M20 2c9 0 14 6 14 13 0 6-5 10-9 13H15C11 25 6 21 6 15 6 8 11 2 20 2z" fill={f} {...LINE} /><path d="M16 28c-4-8-4-19 4-26 8 7 8 18 4 26" fill="none" {...LINE} strokeWidth={2.2} /><rect x="15" y="32" width="10" height="6" rx="1.5" fill="var(--surface)" {...LINE} strokeWidth={2.4} /></>,
  pin: (f) => <><path d="M20 38C11 27 7 21 7 15a13 13 0 0 1 26 0c0 6-4 12-13 23z" fill={f} {...LINE} /><circle cx="20" cy="15" r="4.5" fill="var(--surface)" {...LINE} strokeWidth={2.6} /></>,
  mountains: (f) => <><path d="M18 34L29 13l10 21z" fill={f} {...LINE} /><path d="M1 34L15 7l14 27z" fill={f} {...LINE} /><path d="M9 18l4 3 3-3 3 3 2-2L15 7z" fill="var(--surface)" {...LINE} strokeWidth={2.2} /></>,
  compass: (f) => <><circle cx="20" cy="20" r="17" fill={f} {...LINE} /><path d="M28 12l-5 11-11 5 5-11z" fill="var(--surface)" {...LINE} strokeWidth={2.4} />{eye(20, 20, 1.6)}</>,
  suitcase: (f) => <><path d="M14 11V5h12v6" fill="none" {...LINE} /><rect x="3" y="11" width="34" height="24" rx="4" fill={f} {...LINE} /><path d="M11 11v24M29 11v24" fill="none" {...LINE} strokeWidth={2.4} /></>,
  // Study
  pencil: (f) => <g transform="rotate(45 20 20)"><path d="M13 1h14v27l-7 11-7-11z" fill={f} {...LINE} /><path d="M13 8h14M13 28h14" fill="none" {...LINE} strokeWidth={2.4} /></g>,
  book: (f) => <><path d="M20 10C15 6 9 6 3 7v25c6-1 12-1 17 3 5-4 11-4 17-3V7c-6-1-12-1-17 3z" fill={f} {...LINE} /><path d="M20 10v25" fill="none" {...LINE} /></>,
  bulb: (f) => <><path d="M14 28c0-4-7-7-7-14a13 13 0 0 1 26 0c0 7-7 10-7 14z" fill={f} {...LINE} /><path d="M15 33h10M17 38h6" fill="none" {...LINE} /><path d="M16 16l4 4 4-4" fill="none" {...LINE} strokeWidth={2.2} /></>,
  paperplane: (f) => <><path d="M37 3L2 17l11 6z" fill={f} {...LINE} /><path d="M37 3L13 23l2 13 7-9 9 6z" fill={f} {...LINE} /></>,
  flask: (f) => <><path d="M15 3h10M16 3v12L5 32c-1 3 0 5 3 5h24c3 0 4-2 3-5L24 15V3" fill="var(--surface)" {...LINE} /><path d="M10 25h20l5 7c1 3 0 5-3 5H8c-3 0-4-2-3-5z" fill={f} {...LINE} />{eye(17, 31, 1.8)}{eye(24, 29, 1.5)}</>,
};

export default function Shape({ kind, size, fill }) {
  return <svg width={size} height={size} viewBox="-2 -2 44 44" aria-hidden="true">{DRAW[kind]?.(fill)}</svg>;
}
