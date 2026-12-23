// عامل الخدمة: الموقع يفتح بسرعة ويشتغل من غير نت باللي اتحفظ
// (ملفات الكود بتتحفظ أول ما تتحمّل، والصفحة الأساسية بتتجدد مع كل فتحة)
const VERSION = '__VERSION__'
const CORE = __CORE__
const SHELL = 'fanous-shell-' + VERSION
const ASSETS = 'fanous-assets'
const IMAGES = 'fanous-images'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('fanous-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// ملفات الكود في /assets اسمها بيتغيّر مع كل نسخة، فممكن نخزّنها للأبد،
// بس بنمسح القديم لو زادت عن حد معيّن
async function trim(name, max) {
  const c = await caches.open(name)
  const keys = await c.keys()
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) await c.delete(k)
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || req.headers.has('range')) return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return // Supabase والفيديوهات: من النت على طول

  // الصفحات: من النت الأول، ولو مفيش نت نفتح آخر نسخة محفوظة
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(SHELL).then((c) => c.put('/', copy))
          }
          return res
        })
        .catch(() => caches.match('/', { cacheName: SHELL }).then((r) => r || Response.error())),
    )
    return
  }

  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(ASSETS).then((c) => c.put(req, copy).then(() => trim(ASSETS, 300)))
            }
            return res
          }),
      ),
    )
    return
  }

  // الصور والأيقونات: من المحفوظ فورًا، ونجدّدها في الخلفية
  if (/\.(png|jpe?g|webp|svg|gif|ico|webmanifest)$/.test(url.pathname)) {
    e.respondWith(
      caches.open(IMAGES).then((c) =>
        c.match(req).then((hit) => {
          const net = fetch(req)
            .then((res) => {
              if (res.ok) c.put(req, res.clone()).then(() => trim(IMAGES, 200))
              return res
            })
            .catch(() => hit)
          return hit || net
        }),
      ),
    )
  }
})
