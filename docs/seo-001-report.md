# SEO-001 — CibeRO Search Visibility & Organic Growth

Data: 15 decembrie 2026. Branch: `main`. Flux: commit și push direct, GitHub Pages; fără PR sau Vercel.

## Rezultat și limite

Implementat și publicat pe GitHub Pages prin commit-ul `5406821`. Verificarea read-only `node scripts/check-public-seo.cjs` a trecut toate cele **31 de controale publice**; rezultatul este păstrat în `docs/seo-001-public-validation.json`. Au fost confirmate separat afișarea reală publicată pe desktop și mobil, cu resursele externe și fonturile active, și lipsa overflow-ului orizontal. Fără PR, conform fluxului proiectului.

Sitelinks, titlurile și descrierile din rezultatele reale sunt alese de motoarele de căutare. Nu sunt garantate poziții, rich results, citări AI sau termene de reindexare. [Documentația Google despre sitelinks](https://developers.google.com/search/docs/appearance/sitelinks).

## Înainte / după

| Componentă | Înainte, confirmat public | După |
| --- | --- | --- |
| Pagina comercială `/subflote/` | `noindex, nofollow` | Indexabilă, titlu și descriere dedicate |
| Canonical | Vechiul domeniu GitHub pe orașe, campanii și beneficii; absent pe platforme și paginile juridice | Domeniul oficial și URL canonic individual pe cele 11 pagini indexabile |
| robots.txt / sitemap.xml | Ambele HTTP 404 | Fișiere statice, sitemap cu 11 URL-uri canonice, fără `lastmod` artificial |
| Identitate / JSON-LD | Fără JSON-LD | CibeRO: Organization, WebSite, WebPage, breadcrumbs și Service unde conținutul justifică |
| Homepage HTML | Conținutul CURIER și „Despre noi” necesita un fetch ulterior | Același conținut real, inclus în HTML inițial și folosit de tab-uri; fallback fără JavaScript |
| Orașe | Hartă și filtre generate prin JavaScript | Și listă HTML expandabilă cu cele 66 de localități confirmate în sursa existentă |
| Descoperirea paginilor | Linkuri importante dispersate | Navigație existentă păstrată, plus linkuri descriptive în footer și ancore distincte pentru aceeași pagină de venituri |
| Favicon | PNG 1254 × 1254, 2.313.211 bytes | Același simbol oficial, PNG 96 × 96 pentru căutare și 192 × 192 pentru touch icon |
| Imagini mici în footer | Aproximativ 2,2–2,35 MB fiecare, afișate la 38 px | Variante WebP 114 × 114 de aproximativ 10 KB fiecare |
| Demo-uri și fundal | Imagini PNG de 1,6–2,4 MB | WebP de calitate 96, fără mărire artificială; proporții și originale păstrate |
| Emblemă mobilă | 1448 × 1448, 1.666.266 bytes | Același Ci, 240 × 240, 70.071 bytes |

Nu au fost schimbate comisioanele, formulele calculatorului, regulile calendarului, condițiile comerciale, autentificarea, baza de date, Supabase, CibeRO Reach, DNS sau site-ul extern CibeRO Manager. Nu au fost introduse tracking, cookie-uri analitice sau dependențe noi.

## Metadatele homepage-ului

- Site name: **CibeRO**
- Title: **CibeRO – Rețea de curieri și flote | Bolt Food, Glovo, Wolt**
- Description: **Delivery Network. Livrează independent sau dezvoltă-ți propria flotă de curieri cu CibeRO. Acoperire națională, plăți săptămânale și infrastructură CibeRO Manager.**
- Canonical: `https://cibero.delivery/`
- Favicon: `https://cibero.delivery/assets/cibero-favicon-96.png`, PNG 96 × 96, identitate aurie existentă
- Imagine socială aprobată, păstrată: `https://cibero.delivery/assets/cibero-social-preview-d-v1.png`, PNG 600 × 600

`og:site_name`, Open Graph, Twitter, descrierea vizibilă a rețelei și JSON-LD folosesc aceeași identitate. Imaginea OG nu a fost redesenată, recomprimată sau înlocuită. Fișierul public este comparat prin SHA-256 cu cel din repository. Nu s-a efectuat un nou test manual în WhatsApp/Facebook; aprobarea anterioară a variantei D rămâne relevantă.

## Sitelinks preferate și destinații

| Etichetă | Destinație | Descriere preferată |
| --- | --- | --- |
| Deschide propria flotă | https://cibero.delivery/subflote/ | Construiește, administrează și dezvoltă propria echipă. |
| Colaborare PFA & SRL | https://cibero.delivery/taxe-si-venituri/#colaborare-pfa-srl | Livrează independent. Descoperă avantajele colaborării. |
| Taxe și venituri | https://cibero.delivery/taxe-si-venituri/#taxe-si-venituri | Comisioane, venituri și forme de colaborare. |
| Orașe active | https://cibero.delivery/orase/ | Descoperă acoperirea națională CibeRO. |
| Compară platformele | https://cibero.delivery/platforme/ | Vezi care platformă ți se potrivește. |

Cele două ancore de pe pagina de venituri indică secțiuni existente. Nu au fost create pagini duplicate pentru sitelinks. Ancorele nu se introduc ca URL-uri separate în sitemap.

## Structură și date structurate

Registrul celor 11 pagini este `scripts/seo-pages.json`: homepage, flote, venituri, orașe, platforme, beneficii, campanii, network și cele trei pagini juridice. Titluri și descrieri unice; canonical, OG și Twitter în HTML inițial.

Organization folosește exclusiv informații publice deja afișate: CibeRO / CibeRO S.R.L., CUI RO53182698, telefonul administratorului și cele patru profiluri oficiale. Nu se inventează sedii locale. `sameAs` este rezervat acelor profiluri. CibeRO Manager apare ca pagină menționată, nu ca aceeași organizație sau ca profil social.

Service descrie colaborarea PFA/SRL și infrastructura oferită flotelor. Nu sunt adăugate rating-uri, recenzii, prețuri suplimentare, certificări sau statistici. Nu există conținut editorial eligibil nou pentru Article. Demo-ul de panou nu justifică un SoftwareApplication cu prețuri sau evaluări inventate; nu s-a adăugat. Nu s-a adăugat FAQ markup pentru a sugera rich results comerciale neeligibile.

Lista localităților este derivată exclusiv din `assets/platform-coverage.js`, confirmat anterior de flotă. Nu au fost adăugate combinații oraș/platformă sau pagini locale artificiale. Descrierea națională precizează dependența de disponibilitatea platformelor.

## Indexare, duplicate și componente deja conforme

- HTTPS, `www` și domeniul GitHub redirecționau deja permanent într-un singur pas către `https://cibero.delivery/`. `/subflote` redirecționează 301 la `/subflote/`. Aceste mecanisme nu au fost modificate.
- Un URL inexistent produce deja HTTP 404 real. Nu a fost introdus un fallback care să producă soft 404.
- `/index.html` rămâne HTTP 200 cu canonical către `/`. GitHub Pages publicat din fișiere nu oferă reguli HTTP 301 individuale. Canonical, sitemap și linkurile interne folosesc `/`; nu pretindem că un redirect JavaScript este 301. Rezolvarea strictă prin 301 ar necesita o configurare de hosting/proxy separată, neefectuată aici.
- Parametrii URL nu modifică adresa canonică. Nu au fost create variante lingvistice fictive: RO/EN folosesc același URL și un selector client-side. Nu s-au adăugat hreflang incorecte către același document. Metadatele inițiale sunt românești; textele și titlurile la alegerea limbii sunt păstrate.
- Hub-uri, preview-uri, statistici și rutele inactive aveau deja `noindex`. Acesta a fost păstrat. Onboarding și copia sa din `public/` au primit `noindex, nofollow`. Copiile publice orașe/campanii sunt `noindex, follow`, canonice către paginile oficiale.
- Rutele din `ROUTE_STATUS.md` nu au fost editate; noindex-ul lor a fost verificat. Noindex/robots nu înlocuiesc autentificarea, care a rămas neatinsă.
- `robots.txt` permite crawlerele legitime de căutare și resursele CSS/JS necesare. OAI-SearchBot și PerplexityBot urmează grupul public permis. GPTBot, Google-Extended, CCBot, ClaudeBot și Bytespider sunt blocate explicit pentru a nu activa training. [Distincția OpenAI între search și training](https://developers.openai.com/api/docs/bots).
- Producția este statică GitHub Pages. Fișierele SEO sunt servite din rădăcina publicată; implementarea unor rute Next.js robots/sitemap în aplicația nepornită în producție nu ar remedia site-ul live. Nu s-a migrat hosting-ul și nu s-a modificat aplicația Next pentru a simula acest lucru.

## Performanță — laborator, nu date reale CWV

Metodă: Chromium local, cache dezactivat, 8 Mbps download, latență 80 ms, CPU desktop 1× / mobil 4×, viewport 1440 × 1000 / 390 × 844. Vizitator revenit, RO, tab FLOTĂ. Resursele HTTPS externe blocate pentru izolare. Transferurile de mai jos includ resursele, nu HTML-ul inițial. Detalii și resursele dominante: `docs/seo-001-lab-results.json`.

| Indicator | Desktop înainte | Desktop după | Mobil înainte | Mobil după |
| --- | ---: | ---: | ---: | ---: |
| LCP | 14,020 s | 1,512 s | 7,672 s | 1,628 s |
| CLS | 0,00443 | 0,00382 | 0,00139 | 0,00139 |
| Resurse transferate | 20,43 MB | 1,28 MB | 18,22 MB | 1,58 MB |

Reducere aproximativă: 94% desktop, 91% mobil. Măsurătorile nu sunt Lighthouse și nu certifică INP sau atingerea pragurilor CWV în producție. Nu există date CrUX/Search Console accesibile în cont în această sesiune. PageSpeed API public a răspuns HTTP 429 pe ambele strategii; nu s-au folosit chei, servicii plătite sau încercări repetate de depășire a cotei.

Imaginile principale sunt prioritizate, cele neesențiale sunt lazy-loaded, iar dimensiunile imaginilor locale sunt declarate pentru stabilitate. Fonturile aveau deja `display=swap`. Materialele originale, infograficul mare disponibil pentru zoom și imaginea OG aprobată sunt păstrate.

## Verificări

- `node tests/seo.test.cjs` — trecut: 11 metadate/canonical/JSON-LD, toate linkurile și ancorele HTML interne, sitemap, robots, rute neindexabile, conținut prerandat și 66 de orașe.
- Browser Chromium: 22 verificări desktop/mobil pe cele 11 pagini, fără overflow de document, imagini inițiale lipsă sau excepții JavaScript; calculator, tab-uri și directorul orașelor funcționale. Capturi vizuale verificate.
- Teste de comportament: selectarea limbii și frecvența promptului, TikTok corect pe fiecare tab, playerul ascuns eliminat la schimbarea tab-ului — trecute.
- `node tests/earnings-preview.test.cjs` — trecut, inclusiv 0/40/168 ore și perioade săptămână/lună/an.
- `node tests/calendar-preview-model.test.cjs` — trecut, inclusiv 1461 zile, limite fiscale și plăți după încheierea perioadei.
- `node tests/public-header-logo.test.cjs` — trecut, 17 antete responsive; test adaptat pentru sursa Ci optimizată.
- `node tests/site-theme-default.test.cjs` — trecut; testul acceptă și fundalul WebP echivalent.
- `npm run typecheck`, `npm run build`, verificarea sintaxei scripturilor modificate și `git diff --check` — trecute. Proiectul nu definește o comandă lint separată.
- JSON-LD verificat local ca JSON și ca structură/conținut coerent; validarea manuală Google Rich Results / Schema.org nu este declarată executată automat.
- Verificare publică: 11 pagini HTTP 200 cu canonical și indexare corecte, robots/sitemap HTTP 200, patru user-agent-uri de căutare HTTP 200 cu HTML inițial complet, patru redirecturi 301 existente, 404 real, patru rute operaționale/preview noindex, favicon și imagine OG cu dimensiuni/Content-Type/SHA-256 corecte, CibeRO Manager și `/inscriere` HTTP 200.
- Un test mai vechi, `tests/privacy-contact.test.cjs`, eșuează deoarece așteaptă o adresă email într-o secțiune unde ea lipsea deja în `main` înaintea SEO-001. Confirmat cu `git show HEAD:confidentialitate/index.html` înainte de publicare. Nu a fost modificat textul juridic pentru a satisface o aserțiune veche și nu a fost ascunsă această diferență.

## Întreținere și fișiere

- Metadate, JSON-LD, footer și imagini: cele 11 HTML-uri din `scripts/seo-pages.json`.
- HTML inițial și inițializare: `index.html`, `homepage-test/courier-content.html`, `homepage-test/homepage-test.js`, `main-page.js`.
- Director local: `orase/index.html`, `orase/map-explorer.css`.
- Traduceri: `site-language.js`, `subflote/subflote.js`; referințe versionate pentru invalidarea cache-ului.
- Performanță: variante noi în `assets/`, `site-theme.css` și referințe în HTML-urile active. Niciun original șters.
- Duplicate/noindex: `public/campanii/index.html`, `public/orase/index.html`, `onboarding/index.html`, `public/onboarding/index.html`.
- Instrumente: `scripts/seo-pages.json`, `scripts/generate-sitemap.cjs`, `scripts/sync-home-content.cjs`, `scripts/check-public-seo.cjs`, `tests/seo.test.cjs`.
- Dovezi: acest raport, `docs/seo-001-lab-results.json`, rezultatul verificării publice după deploy.

După actualizarea sursei CURIER: `node scripts/sync-home-content.cjs`. Pentru rute noi eligibile: actualizează registrul SEO, apoi `node scripts/generate-sitemap.cjs` și `node tests/seo.test.cjs`. Scriptul refuză pagini lipsă, necanonice sau noindex în sitemap.

Previzualizarea SERP este exclusiv locală, în `.codex-tmp/seo-serp-preview.html` și `.codex-tmp/seo-serp-preview.png`, ignorate de Git și nepublicate ca pagini ale site-ului.

## Acțiuni manuale după publicare

1. **Google Search Console**: adaugă proprietatea Domain `cibero.delivery`. Dacă nu e deja verificată în contul administratorului, copiază în DNS doar valoarea TXT furnizată de Google, la numele `@`, apoi apasă Verify. Nu am găsit token-uri HTML versionate sau înregistrări DNS TXT publice Google/Bing; aceasta nu dovedește că nu există o altă metodă de verificare în cont. Nu a fost modificat DNS.
2. În **Sitemaps**, trimite `https://cibero.delivery/sitemap.xml`. În **URL Inspection**, testează URL-ul live și cere indexarea pentru `/`, `/subflote/`, `/taxe-si-venituri/`, `/orase/`, `/platforme/`. Verifică dacă Google vede canonical corect și conținutul inițial.
3. **Bing Webmaster Tools**: importă proprietatea verificată din Search Console sau urmează verificarea Bing. Trimite același sitemap. IndexNow a fost evaluat, dar nu introdus: sitemap-ul și configurarea proprietăților au prioritate pentru cele 11 pagini stabile; nu este necesară o integrare cu chei/API pentru această livrare.
4. Rulează manual [PageSpeed Insights](https://pagespeed.web.dev/) pe homepage și pagina de flote, desktop/mobil. În Search Console urmărește **Core Web Vitals** și **Page indexing**; datele reale și INP nu sunt înlocuite de testul local.
5. Testează homepage și cele patru destinații în [Rich Results Test](https://search.google.com/test/rich-results) și [Schema.org Validator](https://validator.schema.org/). WebSite pentru site name nu este un rich result distinct în Rich Results Test. [Ghidul Google pentru site name](https://developers.google.com/search/docs/appearance/site-names).
6. Monitorizează după recrawl: impresii/clickuri/interogări de brand, pagini indexate/excluse și canonical ales de Google. Nu există o perioadă fixă garantată pentru sitelinks sau modificarea snippet-ului.

## Recomandări ulterioare, în ordinea impactului

1. Verificarea proprietăților și trimiterea sitemap-ului; inspectarea celor cinci destinații principale.
2. Măsurarea CWV reale după publicare și prioritizarea oricăror probleme confirmate de utilizatori.
3. Monitorizarea canonical/duplicatelor și a interogărilor PFA/SRL/flote înainte de a decide alte pagini.
4. Dacă se dorește 301 strict pentru `index.html`, proiect separat de configurare hosting/proxy, cu aprobare explicită și fără migrare implicită la Vercel.
5. Versiuni lingvistice cu URL-uri separate și hreflang numai dacă există o cerere comercială susținută și traduceri complete; nu pagini duplicate superficiale.
