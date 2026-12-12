import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SECTIONS } from './src/lib/sections.js'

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

// One real HTML file per section (GitHub Pages serves /skills from skills.html),
// each with its own title, description and link-preview image, so search engines
// and chat apps see the right page and a refresh stays on it. Also writes the
// 404 page, sitemap.xml and robots.txt.
const SITE = 'https://guptasahil.in'
function staticPages() {
  const data = JSON.parse(readFileSync(resolve('src/data/portfolio.json'), 'utf8'))
  const p = data.personal
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: 'Senior Forward Deployed AI Engineer',
    worksFor: { '@type': 'Organization', name: 'GE HealthCare' },
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
    url: `${SITE}/`,
    image: `${SITE}/og/home.png`,
    alumniOf: data.education.slice(0, 3).map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
    knowsAbout: ['Agentic AI', 'Generative AI', 'Distributed Systems', 'Cloud-native architecture', 'Backend engineering'],
    sameAs: [p.social.linkedin, p.social.github, 'https://topmate.io/sahil_gupta_1611/', 'https://promptuary.in/'],
  }
  const head = (s, { notFound = false } = {}) => {
    const home = s.path === '/'
    const title = notFound ? `Page not found · ${p.name}` : home ? `${p.name} | Senior Forward Deployed AI Engineer` : `${s.name} · ${p.name}`
    const url = `${SITE}${home ? '/' : s.path}`
    const img = `${SITE}/og/${home ? 'home' : s.path.slice(1)}.png`
    return { title, tags: [
      notFound ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
      `<meta property="og:type" content="${home ? 'profile' : 'website'}" />`,
      `<meta property="og:site_name" content="${p.name}" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(s.desc)}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${img}" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      `<meta property="og:image:alt" content="${esc(`${s.name === 'Home' ? p.name : s.name}: ${s.blurb}`)}" />`,
      '<meta name="twitter:card" content="summary_large_image" />',
      `<script type="application/ld+json">${JSON.stringify(person)}</script>`,
    ] }
  }
  const render = (html, s, opts) => {
    const { title, tags } = head(s, opts)
    return html
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(s.desc)}" />`)
      .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
  }
  return {
    name: 'static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'].source
      for (const s of SECTIONS) {
        const file = s.path === '/' ? 'index.html' : `${s.path.slice(1)}.html`
        if (file === 'index.html') bundle['index.html'].source = render(html, s)
        else this.emitFile({ type: 'asset', fileName: file, source: render(html, s) })
      }
      this.emitFile({ type: 'asset', fileName: '404.html', source: render(html, SECTIONS[0], { notFound: true }) })
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source:
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SECTIONS.map((s) =>
          `  <url><loc>${SITE}${s.path}</loc><lastmod>${today}</lastmod><priority>${s.path === '/' ? '1.0' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n` })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n` })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), firstLoad(), staticPages()],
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
