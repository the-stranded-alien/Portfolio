import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_UI, UI_STYLES, resolveUi } from '../src/lib/uiStyles';
import { FONTS } from '../src/lib/typography';

const css = readFileSync(new URL('../src/ui-styles.css', import.meta.url), 'utf8');

describe('interface styles', () => {
  it('falls back to the default for unknown styles', () => {
    expect(resolveUi('film')).toBe('film');
    expect(resolveUi(undefined)).toBe(DEFAULT_UI);
  });
  it.each(UI_STYLES)('$label has a preview, rules and a real title font', ({ id, headline }) => {
    expect(css).toContain(`.ui-demo[data-demo='${id}']`);
    if (id !== DEFAULT_UI) expect(css).toContain(`:root[data-ui='${id}'] {`);
    if (headline) expect(FONTS.some((f) => f.id === headline)).toBe(true);
  });
});
