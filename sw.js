// 인터넷이 없어도 열리게 앱 파일과 글꼴을 폰에 담아 둡니다.
const PRE = "no-spend-purse-", NAME = PRE + "v1";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-180.png", "icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(
  caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
// 같은 주소를 쓰는 다른 프로젝트의 저장분은 건드리지 않습니다.
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys()
    .then((k) => Promise.all(k.filter((n) => n.startsWith(PRE) && n !== NAME).map((n) => caches.delete(n))))
    .then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const put = (r, key) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(NAME).then((c) => c.put(key, copy))); }
    return r;
  };
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request.url).then((hit) => hit ||
      fetch(e.request.url, { mode: "cors", credentials: "omit" }).then((r) => put(r, e.request.url))));
  } else if (u.origin === location.origin) {
    const key = e.request.mode === "navigate" ? "./" : e.request;
    e.respondWith(fetch(e.request).then((r) => put(r, key))
      .catch(() => caches.match(key).then((hit) => hit || Response.error())));
  }
});
