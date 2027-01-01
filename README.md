# edu.myorm.es

Espai d'aprenentatge d'Oscar Ruiz. Primer projecte: l'analítica del compte d'X **@EduRuizzz** (futbol: LaLiga, Premier, Serie A i Bundesliga).

## Com funciona
- **Recollida** (`.github/workflows/dades.yml` + `scripts/recull.mjs`): cada dia GitHub Actions llegeix els 40 tuits més recents amb Apify (`hyperbach/x-tweet-scraper`, que dona les visualitzacions: 0,13 $ per 1.000 tuits + 0,002 $ per execució ≈ 0,22 $ al mes, dins el crèdit gratuït d'Apify) i els desa a `data/`.
  - `data/tuits.json`: cada tuit amb lliga, format, mètriques de l'última lectura i l'historial de lectures.
  - `data/perfil.json`: seguidors, seguits i nombre de tuits a cada lectura.
- **Classificació** (`scripts/temes.mjs`): lliga segons els equips que esmenta el tuit (o el tuit citat). Sense IA, gratis.
- **Tauler** (`index.html`): engagement de cada tuit i evolució setmanal, per lliga, format i hora. Engagement = (m'agrada + reposts + respostes + cites + desats) ÷ visualitzacions.

## Posada en marxa
1. Secret del repositori `APIFY_TOKEN` (Settings → Secrets and variables → Actions) amb el token d'Apify.
2. Actions → «Recull les dades d'X» → Run workflow (la primera vegada, `max` = 200 per tenir historial).

El domini apunta aquí amb un CNAME `edu → oscarruizmangela-dot.github.io`.

## Botó «Actualitza» (protegit amb contrasenya)
El tauler té un botó que engega la lectura a l'instant. La contrasenya la comprova un Worker de Cloudflare (`worker/`, gratuït), que és l'únic que té el token de GitHub per engegar el workflow; la pàgina no el veu mai. També evita lectures repetides: cap mentre n'hi ha una en marxa ni si l'última és de fa menys de 10 minuts.
- Secrets del Worker: `GH_TOKEN` (token fine-grained de GitHub només per a aquest repositori, permís «Actions: Read and write») i `EDU_PASSWORD`.
- Es publica i configura amb «Configura botó edu.command» (Escriptori del Mac).
