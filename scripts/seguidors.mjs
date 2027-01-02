// Llegeix la llista pública de seguidors d'un compte d'X amb Apify i la compara amb la de la
// setmana anterior per saber qui hi entra i qui en surt. Desa-ho a data/seguidors.json:
// - llista: els noms d'usuari actuals (el més recent primer, tal com els dona X)
// - moviments: una entrada per lectura, amb els comptes que hi han entrat i els que n'han sortit.
// Cost: x_guru/twitter-follower-scraper, 0,10 $ per 1.000 seguidors (≈0,05 $ per lectura amb
// ~500 seguidors; un cop per setmana ≈ 0,20 $ al mes, dins el crèdit gratuït d'Apify).
// El pla gratuït en permet fins a 1.000 per execució: si el compte en té més, no es compara res.
// Nota: si algú canvia el seu nom d'usuari, surt com una baixa i una alta.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const HANDLE = process.env.HANDLE || "EduRuizzz";
const TOKEN = (process.env.APIFY_TOKEN || "").trim();
const ACTOR = "x_guru~twitter-follower-scraper";
const MAXIM = 1000;
if (!TOKEN) throw new Error("Falta el secret APIFY_TOKEN");

const llegeix = async (f, def) => { try { return JSON.parse(await readFile(f, "utf8")); } catch { return def; } };

const res = await fetch(`https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?timeout=240`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ userNameList: [HANDLE], maxFollowers: MAXIM, maxFollowing: 1, getFollowers: true, getFollowing: false, outputMode: "usernames" }),
});
if (!res.ok) throw new Error(`Apify ${res.status}: ${(await res.text()).slice(0, 300)}`);
const items = await res.json();
const vist = new Set();
const llista = [];
for (const x of items) {
  if (!x || x.relation !== "followers" || !x.value) continue;
  const h = String(x.value).replace(/^@/, "");
  const k = h.toLowerCase();
  if (!vist.has(k)) { vist.add(k); llista.push(h); }
}
console.log(`Apify: ${llista.length} seguidors de @${HANDLE}`);

const perfil = await llegeix("data/perfil.json", { lectures: [] });
const ultima = (perfil.lectures || []).at(-1);
const esperats = ultima?.seguidors || 0;
// Si falten molts seguidors (lectura tallada o límit del pla), no comparem: sortirien baixes falses.
if (!llista.length || llista.length >= MAXIM || (esperats && llista.length < esperats * 0.97)) {
  console.log(`Lectura incompleta (${llista.length} de ~${esperats}); no es desa res.`);
  process.exit(0);
}

await mkdir("data", { recursive: true });
const S = await llegeix("data/seguidors.json", { compte: HANDLE, llista: [], moviments: [] });
const avui = new Date().toISOString().slice(0, 10);
const abans = new Set(S.llista.map((h) => h.toLowerCase()));
const ara = new Set(llista.map((h) => h.toLowerCase()));
if (S.llista.length) {
  const entren = llista.filter((h) => !abans.has(h.toLowerCase()));
  const surten = S.llista.filter((h) => !ara.has(h.toLowerCase()));
  S.moviments = S.moviments || [];
  S.moviments.push({ data: avui, des: S.actualitzat, total: llista.length, entren, surten });
  console.log(`Entren ${entren.length}, surten ${surten.length}`);
} else {
  console.log("Primera lectura: queda com a punt de partida.");
  S.inici = avui;
}
S.compte = HANDLE;
S.actualitzat = avui;
S.llista = llista;
await writeFile("data/seguidors.json", JSON.stringify(S));
