// App-shell cache only. API calls and the resource model always go to the network.
const CACHE = "veneer-shell-v4"
const scope = self.registration.scope

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([scope, scope + "icon.svg", scope + "icon-192.png"])))
  self.skipWaiting()
})

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})

self.addEventListener("fetch", (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(scope)) return
  if (url.pathname.endsWith("_veneer.json") || url.pathname.endsWith("manifest.webmanifest")) return // always fresh (the manifest can be themed)
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy))
        }
        return res
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match(scope) : Response.error()))),
  )
})
