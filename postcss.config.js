// Font sizes written in px (text-[13px], .btn, .chip…) become rem, so the text
// size setting scales every label and not just the rem-based ones.
const scalableText = {
  postcssPlugin: 'scalable-text',
  OnceExit(root) {
    root.walkDecls('font-size', (decl) => {
      const px = decl.value.match(/^([\d.]+)px$/);
      if (px) decl.value = `${Number(px[1]) / 16}rem`;
    });
  },
};

// Borders, corners and hard shadows go through the dials that the interface
// styles in src/ui-styles.css turn. At their defaults nothing changes.
const HARD_SHADOW = /(-?[\d.]+px) \1 0(?:px)? (var\(--[\w-]+\)|#[\da-f]{3,8})/gi;
const styleable = {
  postcssPlugin: 'styleable',
  OnceExit(root, { result }) {
    if (/ui-styles\.css$/.test(result.opts.from || '')) return;
    root.walkDecls((decl) => {
      if (/^(box-shadow|--tw-shadow)$/.test(decl.prop)) {
        decl.value = decl.value.replace(HARD_SHADOW, (_, size, color) =>
          `calc(${size} * var(--sx, 1)) calc(${size} * var(--sy, 1)) calc(${size} * var(--sb, 0)) ${color === '#120d2b' ? 'var(--shadow-fixed, #120d2b)' : color}`);
      } else if (/^border(-(top|right|bottom|left))?-width$/.test(decl.prop)) {
        decl.value = decl.value.replace(/^([\d.]+px)$/, (_, size) => (parseFloat(size) > 1 ? `calc(${size} * var(--edge, 1))` : size));
      } else if (decl.prop === 'border') {
        decl.value = decl.value.replace(/^([\d.]+px|var\(--bw\)) solid var\(--line\)/, 'calc($1 * var(--edge, 1)) solid var(--line)');
      } else if (/^border(-(top|bottom)-(left|right))?-radius$/.test(decl.prop)) {
        const size = decl.value.match(/^([\d.]+)(px|rem)$/);
        if (size && size[1] * (size[2] === 'rem' ? 16 : 1) < 60) decl.value = `calc(${decl.value} * var(--round, 1))`;
      }
    });
  },
};

export default {
  plugins: [(await import('tailwindcss')).default, (await import('autoprefixer')).default, scalableText, styleable],
}
