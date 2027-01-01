// edu-myorm · botó «Actualitza ara» del tauler d'edu.myorm.es
// POST /actualitza {password}  → engega el workflow de GitHub que llegeix els tuits (si la contrasenya és bona
//                                i no n'hi ha cap en marxa ni de fa menys de MINUTS_ENTRE_LECTURES minuts)
// GET  /estat                  → estat de l'última lectura (per saber quan ha acabat)
// El token de GitHub viu només aquí, com a secret del Worker; la pàgina no el veu mai.

const GH = "https://api.github.com";

function cors(env, req) {
  const origen = req.headers.get("Origin") || "";
  const ok = (env.ORIGENS || "").split(",").map((s) => s.trim()).includes(origen);
  return {
    "Access-Control-Allow-Origin": ok ? origen : "https://edu.myorm.es",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });

async function gh(env, path, init = {}) {
  return fetch(`${GH}/repos/${env.REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GH_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "edu-myorm-worker",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
}

// Compara les contrasenyes pel seu resum SHA-256, sempre amb el mateix temps
async function igual(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}

async function ultima(env) {
  const r = await gh(env, `/actions/workflows/${env.WORKFLOW}/runs?per_page=1`);
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const run = (await r.json()).workflow_runs?.[0];
  return run ? { estat: run.status, resultat: run.conclusion, creat: run.created_at, actualitzat: run.updated_at } : null;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const h = cors(env, req);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });

    if (req.method === "GET" && url.pathname === "/estat") {
      try { return json({ ok: true, ultima: await ultima(env) }, 200, h); }
      catch (e) { return json({ ok: false, error: e.message }, 502, h); }
    }

    if (req.method === "POST" && url.pathname === "/actualitza") {
      if (!env.GH_TOKEN || !env.EDU_PASSWORD) return json({ ok: false, error: "El botó encara no està configurat" }, 503, h);
      let body = {};
      try { body = await req.json(); } catch { /* cos buit */ }
      if (!(await igual(String(body.password || ""), env.EDU_PASSWORD))) {
        await new Promise((r) => setTimeout(r, 1200)); // frena els intents a l'atzar
        return json({ ok: false, error: "Contrasenya incorrecta" }, 401, h);
      }
      try {
        const u = await ultima(env);
        const minuts = Number(env.MINUTS_ENTRE_LECTURES || 10);
        if (u && (u.estat === "queued" || u.estat === "in_progress"))
          return json({ ok: false, error: "Ja hi ha una lectura en marxa", ultima: u }, 409, h);
        if (u && Date.now() - Date.parse(u.creat) < minuts * 60000)
          return json({ ok: false, error: `L'última lectura és de fa menys de ${minuts} minuts`, ultima: u }, 429, h);
        const r = await gh(env, `/actions/workflows/${env.WORKFLOW}/dispatches`, { method: "POST", body: JSON.stringify({ ref: "main", inputs: { max: "40" } }) });
        if (r.status !== 204) return json({ ok: false, error: `GitHub ${r.status}: ${(await r.text()).slice(0, 160)}` }, 502, h);
        return json({ ok: true, missatge: "Lectura engegada" }, 202, h);
      } catch (e) {
        return json({ ok: false, error: e.message }, 502, h);
      }
    }
    return new Response("edu-myorm 👋", { headers: h });
  },
};
