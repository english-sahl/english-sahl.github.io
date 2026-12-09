// يحفظ واجهة التطبيق في الجهاز، وحزم الصفوف تُحفظ عند تحميلها من داخل التطبيق
const CACHE = "english-sahl-shell-v17";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const f of FILES) { try { const r = await fetch(new Request(f, { cache: "reload" })); if (r.ok) await c.put(f, r); } catch {} }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  // نحذف نسخ الواجهة القديمة فقط، وحزم الصفوف تبقى
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && !k.startsWith("pack-")).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = (await c.match("./index.html")) || (await c.match("./"));
      const net = fetch(e.request).then((r) => { if (r.ok) c.put("./index.html", r.clone()); return r; }).catch(() => null);
      return hit || (await net) || new Response("offline", { status: 503 });
    })());
    return;
  }
  if (url.pathname.endsWith("/manifest.json")) return; // يجلبها التطبيق بنفسه
  if (url.searchParams.has("dl")) return; // تحميل حزمة جديدة: من الشبكة دائماً
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
