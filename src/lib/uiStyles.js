// Interface styles: how surfaces, edges, corners and shadows look. They work
// with every colour theme; the rules are in src/ui-styles.css. `headline` is
// the font for big titles while the text font is left on its default.
export const UI_STYLES = [
  { id: 'brutal', label: 'Neobrutalism', blurb: 'Bold outlines, hard shadows' },
  { id: 'glass', label: 'Liquid glass', blurb: 'Frosted layers, soft light' },
  { id: 'retro', label: 'Retrofuturism', blurb: 'Neon grid, glowing edges', headline: 'grotesk' },
  { id: 'film', label: 'Retro film', blurb: 'Grain, light leaks, serif titles', headline: 'serif' },
  { id: 'chaos', label: 'Gen Z chaos', blurb: 'Maximal colour, tilts, stickers', headline: 'hand' },
  { id: 'cyber', label: 'Cyberpunk', blurb: 'Glitch titles, cut corners', headline: 'mono' },
];
export const DEFAULT_UI = 'brutal';
export const resolveUi = (id) => (UI_STYLES.some((s) => s.id === id) ? id : DEFAULT_UI);
