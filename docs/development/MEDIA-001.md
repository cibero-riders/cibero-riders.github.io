# MEDIA-001 — progres parțial, nu este gata de activare

Pe baza documentației Runway consultate la 2026-12-09: `gpt_image_2_6_flare`, PNG 1K, folosește tarife în credite per imagine în funcție de calitate și format; fiecare referință adaugă un credit pentru fiecare rezultat. Exemplu: trei imagini 4:5 medium fără referințe = 18 credite; cu o referință = 21 credite. Surse: https://docs.dev.runwayml.com/guides/pricing/ și https://docs.dev.runwayml.com/assets/inputs/. Formatele 1088:1920 și 1920:1088 sunt apropiate de 9:16 și 16:9, dar necesită decupare explicită pentru raport exact.

Implementat izolat: validarea opțiunilor, calculul în credite, adaptorul Runway cu dependență fetch injectabilă (dezactivat implicit, fără rută conectată) și un contract de orchestrare cu test dubluri / rezervare eșuată / cost necunoscut simulat. Nicio cerere către furnizor nu a fost făcută. Plafonul de 200 este doar o constantă informativă, NU este încă aplicat într-un registru persistent și nu autorizează cheltuieli.

**Lipsesc și blochează livrarea:** implementarea efectivă a registrului financiar atomic în PostgreSQL și reconcilierea cu dovezi, integrarea endpointului autorizat, Storage privat cu verificarea conținutului și recuperarea sigură, galeria și exportul cu decupare, referințele și editarea, testele Supabase izolate și dovezile vizuale. Contractele simulate nu sunt validare end-to-end și nu constituie protecții de producție. Nu activați furnizorul și nu integrați această ramură ca soluție completă. Orice migrare și activare financiară necesită aprobare separată.

## Creative Intelligence v1.0 — implementare parțială

Au fost pregătite cinci preseturi versionate, recomandarea deterministă și planuri de prompturi pentru compoziții, concepte și stiluri; testele sunt izolate și nu trimit cereri externe. Modulul este un compilator pur și nu este conectat la endpoint sau interfață. Nu există încă salvare a presetului, promptului și configurației per job, previzualizare, estimare agregată ori confirmarea lotului.

Un apel Runway `text_to_image` cu `outputCount` are un singur prompt pentru întreg lotul. Planurile cu prompturi diferite necesită o implementare ulterioară care să păstreze confirmarea unică, să rezerve costul întreg, să prevină duplicarea fiecărei operațiuni și să trateze rezultatele parțiale. Nu trebuie prezentate ca disponibile până când nu sunt integrate și validate în circuitul financiar persistent. MEDIA-UI-001 urmează după MEDIA-001.

## Progres execuție autonomă — 2026-12-09

- MEDIA-001 în curs: migrarea locală 033 pregătește tabele multimedia separate, un plafon cumulativ de maximum 200 credite, rezervare serializată, idempotency, blocare la cost incert și funcții financiare numai pentru backend. Setarea pornește dezactivată. Nu este conectată la UI sau la furnizor și nu reprezintă un circuit complet.
- Validare: PostgreSQL 17 într-un container local fără rețea, exclusiv date fictive. Teste SQL trecute pentru acces/RLS, dezactivare implicită, deduplicare, plafon, reconciliere unică și blocare la cost necunoscut; test concurent real: una dintre două rezervări de 120 credite reușește. Testele au fost incluse în workflow-ul bazei izolate; rezultatul GitHub Actions este încă de verificat. 71 teste Node și typecheck au trecut. Adaptorul pregătit pentru RPC păstrează în metadate amprente ale referințelor, fără conținutul imaginilor; încă nu este conectat la endpoint.
- MEDIA-UI-001, MEDIA-QA-001 și validarea integrată rămân de executat, în această ordine, după MEDIA-001.
- Nu există blocaj care necesită aprobare pentru următorul pas de implementare. Următorul pas executabil: conectarea autorizată a registrului la un flux exclusiv simulat, cu Storage privat, persistența prompturilor/variantelor și idempotency, urmată de teste Supabase complete. Conectarea live rămâne blocată până la validare și aprobare separată.
- Commituri precedente: `8efcace` (adaptor și prețuri), `edb5e8f` (preseturi). Modificările curente vor fi publicate în același PR draft #19; identificarea commitului este disponibilă în istoricul Git.

## Checkpoint următor — flux simulat și Storage privat

- Pregătite migrarea locală 034 (bucket privat nou, sesiuni și variante cu RLS), endpointul autentificat și interfața Creative Studio. Scrierile și accesul la simulare sunt blocate în afara CI local (`127.0.0.1:54321`, fără mod production), inclusiv Preview și Production. Imaginile sunt PNG-uri fictive marcate „SIMULARE”, nu imagini generate de Runway.
- Prevăzute plan, estimare orientativă, confirmare, selecție și redeschidere galerie, cu ID de cerere pentru deduplicare; imaginile sunt decodate și normalizate cu sharp. Testele locale ale procesării de imagini, typecheck și build au trecut. Verificată vizual componenta cu răspunsuri fictive în Day, Midday și Night; verificarea funcțională cu Auth/Storage este pregătită în GitHub Actions și rezultatul trebuie verificat.
- Nu este complet: integrarea reală Runway rămâne neconectată și dezactivată, circuitul simulat nu folosește încă registrul financiar, iar upload de referințe, editorul, legătura persistentă cu draftul/campania, recuperarea rezultatelor parțiale și testarea end-to-end a întregului flux lipsesc. MEDIA-UI-001 și MEDIA-QA-001 nu sunt finalizate.
- Următorul pas executabil: urmărește și remediază workflow-ul Supabase complet pentru 033/034 și endpointul media; apoi conectează registrul simulat și implementează referințe, editare, reluare fără duplicare și persistarea opțiunilor. Nu aplica migrări remote și nu activa apeluri plătite fără aprobare separată.

## Checkpoint curent — referințe și buget simulat

- Commit `3508779`: simularea a fost conectată la rezervarea multimedia, reconciliată la zero și verificată end-to-end în ambele configurații CI, inclusiv blocarea când bugetul este insuficient. Rularea reușită: https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48260977852.
- În lucru pe același branch: import PNG/JPEG/WebP cu decodare/normalizare, referințe private și reutilizarea unui material simulat pentru editare. Simularea locală aplică referința ca imagine de bază și o marchează; nu este o editare AI reală. Testele Node și typecheck au trecut; testele Auth/Storage pentru noul flux trebuie confirmate în GitHub Actions.
- Restricția CI locală rămâne obligatorie; fluxul Runway live, recuperarea sigură a rezultatelor furnizorului, editarea AI reală, mai multe calități și testarea end-to-end a activării rămân neimplementate. MEDIA-001 și etapele ulterioare nu sunt finalizate.

- Commit `cce2bdf`: importul privat și reutilizarea referințelor în simulare au fost validate prin Auth, Storage și PostgREST temporare; toate cele patru joburi au trecut: https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48261904480. Simularea nu constituie editare AI reală. Etapele rămase includ conectarea controlată a furnizorului Runway, recuperarea sigură a rezultatelor și testarea integrală a activării; nicio migrare remote sau apel plătit nu este autorizat implicit.

- Pregătite interogarea read-only a statusului Runway și recuperarea imaginilor printr-o listă restrictivă de gazde, verificare de tip/dimensiune, fără redirect și fără jurnalizarea URL-urilor semnate. Gazda permisă este doar cea exemplificată în documentația Runway; nu este dovedit că acoperă toate rezultatele reale. Componentele sunt testate cu fetch simulat, neconectate și nu justifică activarea live. Pentru reluare: verificați contractual gazdele efective și conectați stocarea/reconcilierea, păstrând eșecul sigur pentru gazde necunoscute.
