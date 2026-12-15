// version, assets and routes are injected by site.mjs. Install a complete revision
// before switching clients. Do not mix old scripts with a new data bundle.
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      try {
        for (let i = 0; i < assets.length; i += 16) {
          const requests = assets.slice(i, i + 16).map(
            ([path, integrity]) =>
              new Request(path, {
                cache: 'reload',
                mode: 'same-origin',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                redirect: 'error',
                integrity,
              }),
          )
          await cache.addAll(requests)
        }
      } catch (error) {
        await caches.delete(version)
        throw error
      }
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (/^mandarin-[a-f0-9]{16}$/.test(name) && name !== version) await caches.delete(name)
      await self.clients.claim()
    })(),
  ),
)

async function partial(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const blob = await response.blob()
  const start = match[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1
  if (start > end)
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } })
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': blob.type,
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + blob.size,
      'Accept-Ranges': 'bytes',
    },
  })
}

const resourcePaths = new Set(assets.map(([path]) => new URL(path, location.origin).pathname))

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const route =
    url.pathname.length > 1 && url.pathname.endsWith('/') ? url.pathname.slice(0, -1) : url.pathname
  const page = request.mode === 'navigate' && routes.includes(route)
  if (!page && (!resourcePaths.has(url.pathname) || url.search)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      const hit = await cache.match(page ? '/index.html' : request.url)
      if (!hit) return fetch(request)
      const range = request.headers.get('Range')
      return range && url.pathname.endsWith('.mp3') ? partial(hit, range) : hit
    })(),
  )
})
