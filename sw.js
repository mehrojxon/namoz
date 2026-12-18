// Saqlangan nusxa darhol ochiladi, yangilari orqada yuklanadi.
const C = "namoz-v1";
const SHELL = ["./", "index.html", "vaqtlar.json", "manifest.json", "icon.svg"];
// Qur'on bo'limi internetsiz ochilishi uchun kerakli asosiy fayllar
const CORE = ["quran-meta.json", "quran-text.json", "qp-idx.json", "quran-audio.json", "UthmanicHafs_V22.ttf", "hijriy-taqvim.json", "three.min.js", "bog.js"]; // three.min.js + bog.js: Bog‘ ko‘rinishi internetsiz ishlashi uchun
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL).then(() => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(
  caches.open(C).then(c => c.keys().then(ks => Promise.all(ks.filter(k => /qm5-\d+\.bin|mushaf-\d+\.bin|ms-[pq]\d+\.jpg\?/.test(k.url)).map(k => c.delete(k)))))
    .catch(() => {}).then(() => clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const mu = new URL(e.request.url);
  if (/\/ms-(a\d+\.mp3|[pq]\d+\.jpg)$/.test(mu.pathname)) { // Muallimi soniy rasm/audio: versiyadan qat'i nazar bir marta saqlanadi (Range so'rovga ham to'liq javob beriladi)
    const mk = mu.origin + mu.pathname;
    e.respondWith(caches.match(mk).then(r => r || fetch(e.request).then(n => { if (n.status === 200 && /image|audio|octet/i.test(n.headers.get("content-type") || "")) { const cl = n.clone(); caches.open(C).then(c => c.put(mk, cl)); } return n; })));
    return;
  }
  if (e.request.headers.has("range")) return;
  if (/qp-(\d+\.bin|idx\.json)|quran-(meta|text|audio)\.json|UthmanicHafs|ms-[pq]\d+\.jpg/.test(e.request.url)) {
    e.respondWith(caches.match(e.request.url).then(r => r || fetch(e.request.url).then(n => { const k = n.clone(); if (n.ok) caches.open(C).then(c => c.put(e.request.url, k)); return n; }).catch(() => caches.match(e.request.url, { ignoreSearch: true }).then(x => x || Response.error()))));
    return;
  }
  // Tez ochilish: saqlangan nusxa DARHOL ko'rsatiladi, yangisi orqada yuklanib saqlanadi (keyingi ochilishda tayyor).
  // Nusxa yo'q bo'lsa (birinchi marta) internetdan olinadi; internet ham yo'q bo'lsa asosiy sahifa ochiladi.
  const u = new URL(e.request.url), k = u.origin + u.pathname;
  if (u.searchParams.has("c")) { // yangilanishni tekshirish so'rovi: har doim yangi
    e.respondWith(fetch(e.request.url, { cache: "no-store" }).catch(() => caches.match(k).then(r => r || Response.error())));
    return;
  }
  if (u.searchParams.has("v") && /\/(three\.min|bog|jannat|ms|kf)\.js$/.test(u.pathname)) { // versiyali 3D fayl: aynan shu versiya saqlangan bo'lsa darhol, bo'lmasa bir marta olib saqlanadi
    e.respondWith(caches.match(e.request.url).then(hit => hit || fetch(e.request.url).then(r => { if (r.ok && /javascript|ecmascript/i.test(r.headers.get("content-type") || "")) { const cl = r.clone(); caches.open(C).then(c => c.put(e.request.url, cl)); } return r; }).catch(() => caches.match(e.request.url, { ignoreSearch: true }).then(r => r || Response.error()))));
    return;
  }

  e.respondWith(caches.match(k).then(hit => {
    const net = fetch(e.request.url + (e.request.url.indexOf("?") < 0 ? "?r=" : "&r=") + Date.now(), { cache: "no-store" }).then(r => { if (r.ok) { const cl = r.clone(); caches.open(C).then(c => c.put(k, cl)); } return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => caches.match("index.html").then(x => x || Response.error()));
  }));
});

// Yangi o'zbek lotin alifbosi: O' G' Sh Ch -> Ö Ğ Ş Ç (matn o'zgarmaydi, faqat harflar). Rejim ilovadan keladi: n yangi, l eski, c kirill.
const NEWL = /[ĞğŞşÇçÖö]/, CAPL = /[A-ZĞŞÇÖ]/;
const toNew = s => String(s == null ? "" : s).replace(/([oOgG])[‘’ʻʼ'`ʹ′]/g, (m, x) => x === "o" ? "ö" : x === "O" ? "Ö" : x === "g" ? "ğ" : "Ğ").replace(/[sS][hH]/g, m => m[0] === "S" ? "Ş" : "ş").replace(/[cC][hH]/g, m => m[0] === "C" ? "Ç" : "ç");
const toOld = s => { s = String(s == null ? "" : s); return !NEWL.test(s) ? s : s.replace(/Ğ/g, "G‘").replace(/ğ/g, "g‘").replace(/Ö/g, "O‘").replace(/ö/g, "o‘").replace(/[ŞşÇç]/g, (m, i, t) => { const b = (m === "Ş" || m === "ş") ? "sh" : "ch"; if (m === "ş" || m === "ç") return b; return (CAPL.test(t[i + 1] || "") || CAPL.test(t[i - 1] || "")) ? b.toUpperCase() : b[0].toUpperCase() + b[1]; }); };
self.addEventListener("push", e => {
  let d = { title: "Jannat sari", body: "" };
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil((async () => {
    let m = "n";
    try { const r = await (await caches.open("jannat-mode")).match("mode"); if (r) m = await r.text(); } catch (x) {}
    const f = m === "l" ? toOld : m === "c" ? (t => t) : toNew;
    return self.registration.showNotification(f(d.title || "Jannat sari"), {
      body: f(d.body || ""), icon: "icon-192.png", badge: "icon.svg", tag: d.tag || "jannat", renotify: true
    });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const go = String(e.notification.tag || "").indexOf("xabar-") === 0; // admin xabari: ilovadagi "Xabarlar"ni ochadi
  e.waitUntil(clients.matchAll({ type: "window" }).then(l => {
    for (const c of l) if ("focus" in c) { if (go) { try { c.postMessage({ go: "xabarlar" }); } catch (x) {} } return c.focus(); }
    return clients.openWindow(go ? "./?xabarlar=1" : "./");
  }));
});

// Telefon obunani almashtirsa, o'zi yangisini olib serverga yozadi (bildirishnoma o'chib qolmasin)
const SB = "https://pxwrvdmegjrspvzcjvcs.supabase.co", KEY = "sb_publishable_VIboAeheatxih3ixWmyfgw_k4hz9DY0";
const VK = "BBp2PCSQOptsWv3cUxUypRLTfJZBKVgmMDNLzBUBKLJlCBx44nGPZmeUSX2gfx6kJABeclWuxbI4H4jGEM4F084";
const u8 = s => { const b = (s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(b), c => c.charCodeAt(0)); };
self.addEventListener("pushsubscriptionchange", e => {
  e.waitUntil((async () => {
    try {
      const o = e.oldSubscription && e.oldSubscription.options;
      const s = e.newSubscription || await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: (o && o.applicationServerKey) || u8(VK) });
      await fetch(SB + "/rest/v1/rpc/save_push", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ s: s.toJSON() }) });
    } catch (x) {}
  })());
});
