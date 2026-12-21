// seal: burn-after-reading encrypted notes.
// The server only ever sees ciphertext. The key lives in the URL fragment,
// which browsers never send to the server.
const enc = new TextEncoder();
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function newId() {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const buf = new Uint8Array(10);
  crypto.getRandomValues(buf);
  return [...buf].map(b => alphabet[b % alphabet.length]).join("");
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/note" && req.method === "POST") {
      const body = await req.json().catch(() => null);
      if (!body || typeof body.data !== "string" || body.data.length > 200000) return json({ error: "bad note" }, 400);
      const ttl = Math.min(Math.max(parseInt(body.ttl) || 86400, 300), 7 * 86400);
      const id = newId();
      await env.NOTES.put("note:" + id, JSON.stringify({ data: body.data, burn: !!body.burn, created: Date.now() }), { expirationTtl: ttl });
      return json({ id, ttl });
    }
    const m = url.pathname.match(/^\/api\/note\/([a-z0-9]{10})$/);
    if (m && req.method === "GET") {
      const raw = await env.NOTES.get("note:" + m[1]);
      if (!raw) return json({ error: "gone" }, 404);
      const note = JSON.parse(raw);
      if (note.burn) await env.NOTES.delete("note:" + m[1]);
      return json({ data: note.data, burn: note.burn });
    }
    if (url.pathname === "/api/health") return json({ ok: true });
    return env.ASSETS.fetch(req);
  }
};
