// Recull els tuits recents d'un compte d'X amb Apify i els acumula a data/.
// - data/tuits.json: cada tuit amb les seves mètriques de l'última lectura i l'historial de lectures.
// - data/perfil.json: seguidors, seguits i tuits del compte a cada lectura.
// Cost: hyperbach/x-tweet-scraper (dona les visualitzacions), 0,13 $ per 1.000 tuits + 0,002 $ per execució
// (40 tuits cada dia ≈ 0,22 $ al mes, dins el crèdit gratuït d'Apify).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { classifica } from "./temes.mjs";

const HANDLE = process.env.HANDLE || "EduRuizzz";
const MAX = Number(process.env.MAX_ITEMS || 40);
const TOKEN = (process.env.APIFY_TOKEN || "").trim();
const ACTOR = "hyperbach~x-tweet-scraper";
if (!TOKEN) throw new Error("Falta el secret APIFY_TOKEN");

const llegeix = async (f, def) => { try { return JSON.parse(await readFile(f, "utf8")); } catch { return def; } };

const res = await fetch(`https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?timeout=240`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ twitterHandles: [HANDLE], maxItems: MAX }),
});
if (!res.ok) throw new Error(`Apify ${res.status}: ${(await res.text()).slice(0, 300)}`);
const items = (await res.json()).filter((x) => x && x.id && x.createdAt && (!x.record_type || x.record_type === "tweet") && (x.author?.userName || "").toLowerCase() === HANDLE.toLowerCase());
console.log(`Apify: ${items.length} tuits de @${HANDLE}`);
if (!items.length) process.exit(0);

const ara = new Date().toISOString();
await mkdir("data", { recursive: true });
const tuits = await llegeix("data/tuits.json", { compte: HANDLE, tuits: {} });
const perfil = await llegeix("data/perfil.json", { compte: HANDLE, lectures: [] });

const tipusMedia = (x) => {
  const m = x.extendedEntities?.media || x.media || [];
  const t = [x.mediaType || "", ...(Array.isArray(m) ? m : []).map((e) => e.type || e.media_type || "")].join(" ");
  return /video|gif/.test(t) ? "vídeo" : t ? "imatge" : "text";
};

let nous = 0;
for (const x of items) {
  const m = { v: x.viewCount ?? 0, l: x.likeCount ?? 0, rt: x.retweetCount ?? 0, r: x.replyCount ?? 0, q: x.quoteCount ?? 0, b: x.bookmarkCount ?? 0 };
  const prev = tuits.tuits[x.id];
  const text = x.fullText || x.text || "";
  const base = prev || {
    id: x.id,
    url: x.url || `https://x.com/${HANDLE}/status/${x.id}`,
    data: new Date(x.createdAt).toISOString(),
    text,
    // fil = resposta a un tuit propi (continuació d'un fil); resposta = a un altre compte
    tipus: x.isRetweet ? "repost" : x.isReply ? ((x.inReplyToUsername || "").toLowerCase() === HANDLE.toLowerCase() ? "fil" : "resposta") : x.isQuote || x.quoteId ? "cita" : "original",
    media: tipusMedia(x),
    cita: x.quote?.text || x.quote?.fullText || "",
    historial: [],
  };
  if (!prev) nous++;
  base.m = m;
  base.media = tipusMedia(x);
  if (x.isReply && x.inReplyToUsername) base.a = x.inReplyToUsername;
  const ult = base.historial[base.historial.length - 1];
  if (!ult || JSON.stringify([ult.v, ult.l, ult.rt, ult.r, ult.q, ult.b]) !== JSON.stringify([m.v, m.l, m.rt, m.r, m.q, m.b])) base.historial.push({ d: ara, ...m });
  tuits.tuits[x.id] = base;
}
// Reclassifica tots els tuits (si les paraules de temes.mjs canvien, s'apliquen a tot l'historial)
for (const t of Object.values(tuits.tuits)) t.lliga = classifica(`${t.text} ${t.cita || ""}`);
tuits.actualitzat = ara;

const a = items[0].author || {};
perfil.nom = a.name || perfil.nom;
perfil.foto = a.profilePicture || perfil.foto;
perfil.descripcio = a.description || perfil.descripcio || "";
perfil.creat = a.createdAt ? new Date(a.createdAt).toISOString() : perfil.creat || "2022-09-01T06:59:37.000Z";
perfil.lectures.push({ d: ara, seguidors: a.followers ?? null, seguits: a.following ?? null, tuits: a.statusesCount ?? null });
// Una sola lectura per dia (la darrera), encara que s'executi més d'una vegada
perfil.lectures = Object.values(Object.fromEntries(perfil.lectures.map((l) => [l.d.slice(0, 10), l])));
perfil.actualitzat = ara;

await writeFile("data/tuits.json", JSON.stringify(tuits, null, 1));
await writeFile("data/perfil.json", JSON.stringify(perfil, null, 1));
console.log(`Desats: ${Object.keys(tuits.tuits).length} tuits (${nous} de nous), ${a.followers} seguidors`);
