import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// First-load tuning for slow mobile networks (no visual change):
// - the stylesheet link moves into <body> right after the inline splash, so the
//   splash paints before the CSS arrives (scripts still wait for the CSS)
// - the two Latin font files used above the fold are preloaded, so they download
//   alongside the JS instead of after it
function firstLoad() {
  return {
    name: 'first-load',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const css = html.match(/\s*<link rel="stylesheet"[^>]*>/)
        if (css) {
          html = html.replace(css[0], '')
          html = html.replace('<div id="root"></div>', `${css[0].trim()}\n    <div id="root"></div>`)
        }
        const fonts = Object.keys(ctx.bundle || {}).filter((f) =>
          /(inter-latin-opsz-normal|jetbrains-mono-latin-wght-normal)-[^/]+\.woff2$/.test(f)
        )
        const tags = fonts
          .map((f) => `    <link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
          .join('\n')
        return html.replace('</title>', `</title>\n${tags}`)
      },
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), firstLoad()],
  server: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        // Long-lived library chunks: cached across deploys, fetched in parallel
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          anime: ['animejs'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    css: true,
  },
})
