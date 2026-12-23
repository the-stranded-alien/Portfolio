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

export default {
  plugins: [(await import('tailwindcss')).default, (await import('autoprefixer')).default, scalableText],
}
