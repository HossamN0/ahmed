// وقت البناء: بنجيب نصوص "seo" من Supabase ونحطها في index.html (للمعاينة على واتساب
// وفيسبوك وجوجل)، ونعمل manifest للتثبيت كتطبيق، وعامل الخدمة للشغل من غير نت
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

type Seo = {
  site_name: string
  short_name: string
  title: string
  description: string
  share_title: string
  share_description: string
  image_alt: string
}
const fallback: Seo = {
  site_name: 'فانوس',
  short_name: 'فانوس',
  title: 'فانوس | تعلّم ومتعة للأطفال',
  description: 'فانوس موقع تعليم وترفيه للأطفال من ٣ لـ ٨ سنين: حروف وأرقام وقصص وأناشيد وألعاب بالعربي والإنجليزي، من غير إعلانات.',
  share_title: 'فانوس | طفلك بيتعلّم وهو بيلعب 🏮',
  share_description: 'حروف وأرقام وقصص وأناشيد بالعربي والإنجليزي لأطفال من ٣ لـ ٨ سنين.',
  image_alt: 'فانوس: موقع تعليم وترفيه للأطفال',
}
const THEME = '#070b2e'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

async function loadSeo(env: Record<string, string>): Promise<Seo> {
  const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return fallback
  try {
    const r = await fetch(`${url}/rest/v1/site_blocks?key=eq.seo&select=value`, { headers: { apikey: key }, signal: AbortSignal.timeout(8000) })
    const rows = (await r.json()) as { value: Partial<Seo> }[]
    return { ...fallback, ...(rows[0]?.value ?? {}) }
  } catch {
    console.warn('[brand] مقدرناش نجيب نصوص seo من Supabase — هنستخدم النصوص الافتراضية')
    return fallback
  }
}

function manifest(s: Seo) {
  return JSON.stringify(
    {
      name: s.site_name,
      short_name: s.short_name,
      description: s.description,
      lang: 'ar',
      dir: 'rtl',
      start_url: '/?source=app',
      scope: '/',
      display: 'standalone',
      orientation: 'any',
      background_color: THEME,
      theme_color: THEME,
      categories: ['education', 'kids'],
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
      shortcuts: [
        { name: 'Learn', url: '/learn', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
        { name: 'Fun', url: '/fun', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
        { name: 'نجومي', url: '/stars', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
        { name: 'ولي الأمر', url: '/parent', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      ],
    },
    null,
    2,
  )
}

export default function brand(env: Record<string, string>): Plugin {
  let seo = fallback
  let root = process.cwd()
  // اللينك الكامل للموقع (للصورة في المعاينة)؛ من غيره بنستخدم لينكات نسبية
  const site = (env.VITE_SITE_URL ?? '').replace(/\/$/, '')
  return {
    name: 'fanous-brand',
    configResolved(c) {
      root = c.root
    },
    async buildStart() {
      seo = await loadSeo(env)
      if (!site) console.warn('[brand] VITE_SITE_URL مش متحدد — صورة المعاينة على واتساب وفيسبوك محتاجة لينك كامل')
    },
    configureServer(server) {
      server.middlewares.use('/manifest.webmanifest', (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json')
        res.end(manifest(seo))
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const img = `${site}/og.jpg`
        const tags = [
          `<title>${esc(seo.title)}</title>`,
          `<meta name="description" content="${esc(seo.description)}" />`,
          `<meta name="theme-color" content="${THEME}" />`,
          `<meta name="color-scheme" content="dark" />`,
          `<link rel="manifest" href="/manifest.webmanifest" />`,
          `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
          `<meta name="apple-mobile-web-app-capable" content="yes" />`,
          `<meta name="mobile-web-app-capable" content="yes" />`,
          `<meta name="apple-mobile-web-app-title" content="${esc(seo.short_name)}" />`,
          `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="${esc(seo.site_name)}" />`,
          `<meta property="og:locale" content="ar_EG" />`,
          `<meta property="og:title" content="${esc(seo.share_title)}" />`,
          `<meta property="og:description" content="${esc(seo.share_description)}" />`,
          `<meta property="og:image" content="${img}" />`,
          `<meta property="og:image:type" content="image/jpeg" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${esc(seo.image_alt)}" />`,
          ...(site ? [`<meta property="og:url" content="${site}/" />`, `<link rel="canonical" href="${site}/" />`] : []),
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${esc(seo.share_title)}" />`,
          `<meta name="twitter:description" content="${esc(seo.share_description)}" />`,
          `<meta name="twitter:image" content="${img}" />`,
        ]
        return html.replace(/<title>.*?<\/title>/, tags.join('\n    '))
      },
    },
    generateBundle(_opts, bundle) {
      // أول ما الموقع يتثبّت بنحفظ الصفحة الأساسية وملفات البداية، والباقي بيتحفظ وهو بيتحمّل
      const entry = Object.values(bundle).find((c) => c.type === 'chunk' && c.isEntry)
      const core = new Set<string>(['/', '/manifest.webmanifest', '/icon-192.png', '/favicon-64.png', '/img/mascot.webp'])
      const walk = (name: string) => {
        const c = bundle[name]
        if (!c || c.type !== 'chunk' || core.has('/' + name)) return
        core.add('/' + name)
        c.viteMetadata?.importedCss.forEach((f) => core.add('/' + f))
        c.imports.forEach(walk)
      }
      if (entry) walk(entry.fileName)
      const version = (entry?.fileName.match(/-([\w-]+)\.js$/)?.[1] ?? String(Date.now())).slice(0, 12)
      const sw = readFileSync(resolve(root, 'build/sw.js'), 'utf8')
        .replace('__VERSION__', version)
        .replace('__CORE__', JSON.stringify([...core]))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw })
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifest(seo) })
    },
  }
}
