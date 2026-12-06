// Supabase Edge Function: eslatma-yubor
// Har daqiqada cron chaqiradi: vaqti kelgan eslatmalarni telefonlarga yuboradi.
import webpush from "npm:web-push@3.6.7";

const VAPID_PUBLIC = "BBp2PCSQOptsWv3cUxUypRLTfJZBKVgmMDNLzBUBKLJlCBx44nGPZmeUSX2gfx6kJABeclWuxbI4H4jGEM4F084";

export async function yubor(env, deps) {
  const { rpc, del, send } = deps;
  const rows = await rpc("eslatma_olish");
  let ok = 0, oldi = 0, xato = 0;
  // Bir vaqtda ko'p yuborish, lekin cheklangan (20 tadan)
  for (let i = 0; i < rows.length; i += 20) {
    await Promise.all(rows.slice(i, i + 20).map(async (r) => {
      try {
        await send(r.sub, JSON.stringify({ title: r.sarlavha, body: r.matn, tag: "namoz-" + r.id }));
        ok++;
      } catch (e) {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) { await del(r.endpoint); oldi++; }
        else { xato++; console.error("yuborilmadi", r.id, e && (e.statusCode || e.message)); }
      }
    }));
  }
  return { jami: rows.length, ok, oldi, xato };
}

if (typeof Deno !== "undefined") {
  Deno.serve(async (req) => {
    const kalit = Deno.env.get("ESLATMA_KALIT");
    if (!kalit || req.headers.get("x-kalit") !== kalit) return new Response("ruxsat yo'q", { status: 401 });
    const url = Deno.env.get("SUPABASE_URL");
    const srk = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const priv = Deno.env.get("VAPID_PRIVATE_KEY");
    if (!url || !srk || !priv) return new Response("sozlama yetarli emas", { status: 500 });
    webpush.setVapidDetails("https://mehrojxon.github.io/namoz/", VAPID_PUBLIC, priv);
    const H = { apikey: srk, Authorization: "Bearer " + srk, "Content-Type": "application/json" };
    const res = await yubor({}, {
      rpc: async (fn) => {
        const r = await fetch(url + "/rest/v1/rpc/" + fn, { method: "POST", headers: H, body: "{}" });
        if (!r.ok) throw new Error("rpc " + r.status + " " + (await r.text()));
        return await r.json();
      },
      del: (endpoint) => fetch(url + "/rest/v1/eslatma_obuna?endpoint=eq." + encodeURIComponent(endpoint), { method: "DELETE", headers: H }),
      send: (sub, payload) => webpush.sendNotification(sub, payload, { TTL: 600, urgency: "high" }),
    });
    return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
  });
}
