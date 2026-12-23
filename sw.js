// Միշտ նախ վերցնում է նոր տարբերակը համացանցից, կապ չլինելու դեպքում ՝ պահվածը
const CACHE = "bible";
// առաջին բացելիս պահվում են բոլոր ֆայլերը, որ աշխատի առանց ինտերնետի
const FILES = ["./", "index.html", "data.js", "data-ru.js", "data-en.js", "prayers.js", "manifest.json", "logo.svg", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/ArianAMU.ttf", "fonts/ArianAMU-Bold.ttf"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE)
  .then(c => Promise.all(FILES.map(f => c.add(new Request(f, {cache: "no-cache"})).catch(() => {}))))
  .then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || (url.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) || url.pathname.endsWith(".mp3")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, {cache: "no-cache"});
      if (res.ok || res.type === "opaque") await cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const old = await cache.match(e.request) || await cache.match(e.request, {ignoreSearch: true});
      if (old) return old;
      throw err;
    }
  })());
});
