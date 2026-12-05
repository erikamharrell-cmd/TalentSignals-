/* Talent Signals app: works offline after the first visit.
   Pages always try the network first, so families get the newest version whenever they're online. */
const CACHE = "ts-v1";
const CORE = ["/", "/play.html", "/manifest.webmanifest", "/icons/icon192.png", "/icons/icon512.png", "/icons/apple180.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;      // never touch the anonymous play counts or other sites
  if (u.pathname.endsWith(".mp4")) return;                           // videos stream from the web
  const isPage = r.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname === "/";
  if (isPage) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match("/play.html"))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; })));
  }
});
