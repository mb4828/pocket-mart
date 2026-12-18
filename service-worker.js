const scope = new URL(self.registration.scope)
const index = new URL('index.html', scope)
const cachePrefix = `pocket-mart:${scope.href}:`
const cacheName = `${cachePrefix}${version}`
const precache = new Set(assets.map((asset) => new URL(asset, scope).href))

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) =>
    cache.addAll(Array.from(precache, (url) => new Request(url, { cache: 'reload' }))),
  ))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const oldCaches = (await caches.keys()).filter((key) =>
      key.startsWith(cachePrefix) && key !== cacheName,
    )
    await Promise.all(oldCaches.map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  const isHome = request.mode === 'navigate' && url.origin === scope.origin &&
    (url.pathname === scope.pathname || url.pathname === index.pathname)
  const cachedUrl = isHome ? index.href : url.href
  if (!precache.has(cachedUrl)) return

  event.respondWith(caches.open(cacheName).then(async (cache) =>
    (await cache.match(cachedUrl)) ?? fetch(request),
  ))
})
