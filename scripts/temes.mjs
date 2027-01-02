// Classifica cada tuit per lliga segons els equips i paraules que hi surten (gratis, sense IA).
export const LLIGUES = {
  "Lleida CF": ["marc garcia", "marc garcía", "uesa", "hèrcules", "hercules", "alzira", "badalona", "cornellà", "cornella", "reus", "ibiza", "baleares", "atlètic balears", "ce europa", "descens", "play-off", "playoff", "ascens", "lleida", "lleida cf", "lleida esportiu", "camp d esports", "camp d'esports", "primera federación", "primera federacion", "primera federació", "primera rfef", "segunda rfef", "segona rfef", "1a rfef", "2a rfef", "orgull de la nació", "orgull de la nacio", "blaus", "olot", "nàstic", "nastic", "gimnàstic", "sabadell", "sant andreu", "terrassa", "andorra", "teruel", "tarazona", "barça atlètic", "barca atletic", "espanyol b", "girona b"],
  "LaLiga": ["málaga", "malaga", "zaragoza", "sporting", "almería", "almeria", "granada", "cádiz", "cadiz", "huesca", "eibar", "mirandés", "mirandes", "castellón", "castellon", "córdoba", "cordoba", "burgos", "albacete", "tenerife", "hypermotion", "copa del rey", "supercopa", "supercopa de españa", "el clásico", "clásico", "clasico", "pedri", "lamine", "yamal", "raphinha", "ferran torres", "ferran", "olmo", "casadó", "casado", "fermín", "fermin", "cubarsí", "cubarsi", "balde", "gavi", "koundé", "kounde", "lewandowski", "mbappé", "mbappe", "vini", "vinicius", "bellingham", "rodrygo", "militão", "militao", "güler", "guler", "brahim", "valverde", "camavinga", "tchouaméni", "griezmann", "julián álvarez", "julian alvarez", "koke", "oblak", "llorente", "nico williams", "iñaki williams", "oyarzabal", "kubo", "mingueza", "moleiro", "mamés", "mames", "butarque", "montilivi", "mestalla", "metropolitano", "leganés", "leganes", "las palmas", "valladolid", "depor", "dépor", "deportivo", "racing", "hansi flick", "laliga", "la liga", "barça", "barca", "fc barcelona", "real madrid", "madrid", "atleti", "atlético", "atletico", "athletic", "betis", "sevilla", "villarreal", "real sociedad", "la real", "girona", "valencia", "osasuna", "celta", "mallorca", "rayo", "getafe", "alavés", "alaves", "espanyol", "elche", "levante", "oviedo", "flick", "ancelotti", "xabi alonso", "simeone", "bernabéu", "bernabeu", "montjuïc", "montjuic"],
  "Premier League": ["carabao", "carabao cup", "fa cup", "anfield", "etihad", "emirates", "stamford bridge", "old trafford", "ipswich", "leicester", "southampton", "haaland", "salah", "gravenberch", "mac allister", "gakpo", "szoboszlai", "szobo", "trent", "taa", "van dijk", "darwin", "diogo jota", "luis díaz", "curtis jones", "bradley", "palmer", "caicedo", "cucurella", "enzo", "nicolas jackson", "isak", "gordon", "joelinton", "tonali", "bruno fernandes", "rashford", "garnacho", "foden", "rodri", "doku", "de bruyne", "mitoma", "rice", "saka", "odegaard", "ødegaard", "saliba", "bergvall", "kulusevski", "cunha", "chris wood", "iraola", "postecoglou", "emery", "howe", "premier", "arsenal", "chelsea", "liverpool", "man city", "manchester city", "city", "man united", "manchester united", "united", "tottenham", "spurs", "newcastle", "aston villa", "villa", "brighton", "leeds", "everton", "west ham", "fulham", "brentford", "crystal palace", "bournemouth", "wolves", "nottingham", "forest", "sunderland", "burnley", "guardiola", "arteta", "slot", "maresca", "amorim", "farke"],
  "Serie A": ["lecce", "frosinone", "parma", "cagliari", "verona", "empoli", "monza", "sassuolo", "pisa", "cremonese", "venezia", "rossoneri", "nerazzurri", "giallorossi", "bianconeri", "supercoppa", "dimarco", "lautaro", "barella", "kvaratskhelia", "kvara", "lukaku", "mctominay", "leão", "leao", "vlahović", "vlahovic", "dybala", "san siro", "maradona", "inzaghi", "serie a", "calcio", "inter", "milan", "juventus", "juve", "napoli", "roma", "lazio", "atalanta", "como 1907", "bologna", "fiorentina", "torino", "genoa", "udinese", "conte", "fàbregas", "fabregas", "gasperini"],
  "Bundesliga": ["kane", "musiala", "adeyemi", "olise", "gnabry", "guirassy", "schick", "grimaldo", "bundesliga", "bayern", "dortmund", "leverkusen", "leipzig", "stuttgart", "frankfurt", "eintracht", "wolfsburg", "gladbach", "freiburg", "hoffenheim", "union berlin", "werder", "kompany"],
  "Champions / Europa": ["uel", "uecl", "champions league", "ligue des champions", "champions", "ucl", "europa league", "conference league", "uefa"],
  "Seleccions": ["nations league", "españa", "selecció", "argentina", "scaloni", "eurocopa 2024", "euro 2024", "world cup", "selección", "seleccion", "mundial", "eurocopa", "la roja", "de la fuente"],
};

// Paraules de competició: si n'hi ha una, el tuit va a la competició i no a la lliga dels equips
const COMPETICIONS = {
  "Champions / Europa": ["champions", "ucl", "uel", "uecl", "europa league", "conference league", "uefa"],
  Seleccions: ["nations league", "mundial", "eurocopa", "world cup", "euro 2024", "selección", "seleccion", "selecció", "la roja"],
};

// Paraules que només surten en català (no en castellà): «els», «amb», «però», «això»…
const CATALA = / (els|amb|però|això|aquest|aquesta|aquests|avui|demà|quin|quina|hem|ens|molt|més|tinc|som|seva|nostre|nostra|anem|partit|equip|jugadors|tret|fotuts|puntet|mica|xaval|banqueta) /g;

const norm = (s) => ` ${String(s || "").toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ")} `;

// Codis de tres lletres dels equips de la Premier que X fa servir als hashtags de partit (#TOTLIV)
const CODIS_PREMIER = "ars avl bou bre bha bur che cry eve ful ips lee lei liv mci mun new nfo sou sun tot whu wol".split(" ");
const compacte = (w) => norm(w).replace(/\s+/g, "");

export function classifica(text) {
  const t = norm(text);
  // Hashtags: les paraules hi van enganxades (#PremierLeagueDAZN, #BarçaAtleti), així que es busquen a dins
  const tags = (String(text || "").toLowerCase().match(/#[\p{L}\p{N}_]+/gu) || []).map((h) => h.slice(1));
  // Hashtags i mencions (#ElLleidaEsQuedaACasa, @LleidaCF, LLEIDAA): «lleid» dins d'una paraula ja compta
  if (/lleid/.test(t)) return "Lleida CF";
  const tc = t.replace(/ (zona|puestos?|plazas?|places?) (de )?champions /g, " ");
  const hi = (w) => t.includes(` ${norm(w).trim()} `) || (w.length >= 4 && tags.some((h) => h.includes(compacte(w))));
  // Una competició europea o de seleccions mana sobre els equips que hi juguen
  if (COMPETICIONS["Champions / Europa"].some((w) => tc.includes(` ${norm(w).trim()} `) || (w.length >= 4 && tags.some((h) => h.includes(compacte(w)))))) return "Champions / Europa";
  if (COMPETICIONS.Seleccions.some(hi)) return "Seleccions";
  let millor = "Altres", punts = 0;
  // a igualtat de punts guanya la primera llista (el Lleida, l'equip de l'Edu)
  for (const [lliga, paraules] of Object.entries(LLIGUES)) {
    let p = 0;
    for (const w of paraules) {
      if (t.includes(` ${norm(w).trim()} `)) p += w.length > 4 ? 2 : 1;
      else if (w.length >= 4 && tags.some((h) => h.includes(compacte(w)))) p += 2;
    }
    if (lliga === "Premier League") for (const h of tags) if (h.length === 6 && CODIS_PREMIER.includes(h.slice(0, 3)) && CODIS_PREMIER.includes(h.slice(3))) p += 3;
    if (p > punts) { millor = lliga; punts = p; }
  }
  // Sense cap equip reconegut: l'Edu escriu en català sobretot quan parla del Lleida
  if (millor === "Altres" && (t.match(CATALA) || []).length >= 2) return "Lleida CF";
  return millor;
}
