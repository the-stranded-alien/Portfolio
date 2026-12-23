import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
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

// Readable page content written into each HTML file at build time. Search
// engines and no-JS readers get the real text; with JS, React replaces it
// on mount (the splash covers the swap, so visitors never see it).
function pageContent(path, data, esc, sections) {
  const h = (t) => esc(String(t ?? ''))
  const li = (xs) => xs.map((x) => `<li>${x}</li>`).join('')
  const skillNames = (v) => (Array.isArray(v) ? v : v.items).map((i) => (typeof i === 'string' ? i : i.name))
  const p = data.personal
  const body = {
    '/': () => `<p>${h(p.bio)}</p><ul>${li(data.homeCards.map((c) => `<strong>${h(c.title)}</strong>: ${h(c.text)}`))}</ul>`,
    '/about': () => `<p>${h(data.about.description)}</p><h2>Highlights</h2><ul>${li(data.about.highlights.map(h))}</ul>`,
    '/work': () => data.work.map((w) => `<article><h2>${h(w.position)}, ${h(w.company)}</h2><p>${h(w.startDate)} – ${h(w.endDate)} · ${h(w.location)}</p><p>${h(w.description)}</p><ul>${li((w.achievements || []).map(h))}</ul></article>`).join(''),
    '/education': () => data.education.map((e) => `<article><h2>${h(e.degree)}${e.field ? `, ${h(e.field)}` : ''}</h2><p>${h(e.institution)} · ${h(e.startDate)} – ${h(e.endDate)}</p></article>`).join(''),
    '/skills': () => Object.entries(data.skills).map(([area, v]) => `<h2>${h(area)}</h2><p>${skillNames(v).map(h).join(', ')}</p>`).join(''),
    '/projects': () => data.projects.map((x) => `<article><h2>${h(x.name)}</h2><p>${h(x.description)}</p><p>${(x.technologies || []).map(h).join(', ')}</p></article>`).join(''),
    '/certifications': () => `<ul>${li(data.certifications.map((c) => `${h(c.title)}${c.institute ? ` (${h(c.institute)})` : ''}`))}</ul><h2>Planned</h2><ul>${li(data.plannedCertifications.map((c) => `${h(c.title)}, ${h(c.expectedDate)}`))}</ul>`,
    '/reading': () => `<ul>${li(data.books.map((b) => `<strong>${h(b.title)}</strong> by ${h(b.author)}: ${h(b.description)}${b.takeaways?.length ? `<ol>${li(b.takeaways.map(h))}</ol>` : ''}`))}</ul>`,
    '/resume': () => `<p>${h(data.resume.sections.summary)}</p><p><a href="${data.resume.pdfUrl}">Download the resume (PDF)</a></p>`,
  }[path]
  const s = sections.find((x) => x.path === path)
  const title = path === '/' ? `${h(p.name)}, ${h(p.titleLines?.[0] || p.title)}` : h(s.name)
  const nav = sections.map((x) => `<a href="${x.path}">${h(x.name)}</a>`).join(' · ')
  return `<div class="wrap" style="padding:7rem 0 4rem"><nav aria-label="Sections">${nav}</nav><main><h1>${title}</h1><p>${h(s.desc)}</p>${body ? body() : ''}</main></div>`
}
// Cloudflare Web Analytics: cookieless visit counts, added to production builds only
// so local development never shows up in the stats
function analytics() {
  return {
    name: 'cloudflare-analytics',
    apply: 'build',
    transformIndexHtml: (html) => html.replace(
      '</body>',
      `  <!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "dddfa49bf084457bac133b332fcf2c9c"}'></script><!-- End Cloudflare Web Analytics -->\n  </body>`,
    ),
  }
}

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
    alumniOf: [...new Set(data.education.filter((e) => !/class/i.test(e.degree)).map((e) => e.institution.replace(/\s*(\([^)]*\)|\[[^\]]*\])/g, '')))].map((name) => ({ '@type': 'CollegeOrUniversity', name })),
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
      // GitHub Pages answers /skills/ with this 404 page: send known pages to their clean URL first
      ...(notFound ? [`<script>(function(l){var p=l.pathname.replace(/\\/+$/,'');if(p!==l.pathname&&${JSON.stringify(SECTIONS.map((x) => x.path).filter((x) => x !== '/'))}.indexOf(p)>-1)l.replace(p+l.search+l.hash)})(location)</script>`] : []),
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
    if (!opts?.notFound) html = html.replace('<div id="root"></div>', `<div id="root">${pageContent(s.path, data, esc, SECTIONS)}</div>`)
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

// Writes /sw.js, listing what the installed app needs to open offline: every
// page, all code and styles, and the two fonts used by default
function offline() {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((f) =>
        /^assets\/.*\.(js|css)$/.test(f) || /(inter-latin-opsz-normal|jetbrains-mono-latin-wght-normal)-[^/]+\.woff2$/.test(f))
      const files = [...SECTIONS.map((s) => s.path), ...built.map((f) => `/${f}`), '/favicon.svg', '/manifest.webmanifest', '/icons/192.png']
      const html = Object.values(bundle).filter((f) => f.fileName.endsWith('.html')).map((f) => f.source).join('')
      const version = createHash('sha256').update(files.join() + html).digest('hex').slice(0, 12)
      const source = readFileSync(resolve('src/sw.js'), 'utf8')
        .replace('__VERSION__', version)
        .replace('__FILES__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), firstLoad(), analytics(), staticPages(), offline()],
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
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
})
