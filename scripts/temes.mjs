// Classifica cada tuit per lliga segons els equips i paraules que hi surten (gratis, sense IA).
export const LLIGUES = {
  "Lleida CF": ["lleida", "lleida cf", "lleida esportiu", "camp d esports", "camp d'esports", "primera federación", "primera federacion", "primera federació", "primera rfef", "segunda rfef", "segona rfef", "1a rfef", "2a rfef", "orgull de la nació", "orgull de la nacio", "blaus", "olot", "nàstic", "nastic", "gimnàstic", "sabadell", "sant andreu", "terrassa", "andorra", "teruel", "tarazona", "barça atlètic", "barca atletic", "espanyol b", "girona b"],
  "LaLiga": ["laliga", "la liga", "barça", "barca", "fc barcelona", "real madrid", "madrid", "atleti", "atlético", "atletico", "athletic", "betis", "sevilla", "villarreal", "real sociedad", "la real", "girona", "valencia", "osasuna", "celta", "mallorca", "rayo", "getafe", "alavés", "alaves", "espanyol", "elche", "levante", "oviedo", "flick", "ancelotti", "xabi alonso", "simeone", "bernabéu", "bernabeu", "montjuïc", "montjuic"],
  "Premier League": ["premier", "arsenal", "chelsea", "liverpool", "man city", "manchester city", "city", "man united", "manchester united", "united", "tottenham", "spurs", "newcastle", "aston villa", "villa", "brighton", "leeds", "everton", "west ham", "fulham", "brentford", "crystal palace", "bournemouth", "wolves", "nottingham", "forest", "sunderland", "burnley", "guardiola", "arteta", "slot", "maresca", "amorim", "farke"],
  "Serie A": ["serie a", "calcio", "inter", "milan", "juventus", "juve", "napoli", "roma", "lazio", "atalanta", "como", "bologna", "fiorentina", "torino", "genoa", "udinese", "conte", "fàbregas", "fabregas", "gasperini"],
  "Bundesliga": ["bundesliga", "bayern", "dortmund", "leverkusen", "leipzig", "stuttgart", "frankfurt", "eintracht", "wolfsburg", "gladbach", "freiburg", "hoffenheim", "union berlin", "werder", "kompany"],
  "Champions / Europa": ["champions", "ucl", "europa league", "conference league", "uefa"],
  "Seleccions": ["selección", "seleccion", "mundial", "eurocopa", "la roja", "de la fuente"],
};

const norm = (s) => ` ${String(s || "").toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ")} `;

export function classifica(text) {
  const t = norm(text);
  // Hashtags i mencions (#ElLleidaEsQuedaACasa, @LleidaCF, LLEIDAA): «lleid» dins d'una paraula ja compta
  if (/lleid/.test(t)) return "Lleida CF";
  let millor = "Altres", punts = 0;
  // a igualtat de punts guanya la primera llista (el Lleida, l'equip de l'Edu)
  for (const [lliga, paraules] of Object.entries(LLIGUES)) {
    let p = 0;
    for (const w of paraules) if (t.includes(` ${norm(w).trim()} `)) p += w.length > 4 ? 2 : 1;
    if (p > punts) { millor = lliga; punts = p; }
  }
  return millor;
}
