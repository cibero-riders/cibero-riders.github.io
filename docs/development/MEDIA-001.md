# MEDIA-001 — progres parțial, nu este gata de activare

Stare curentă: Creative Studio rulează exclusiv cu furnizor simulat într-un mediu CI Supabase local izolat. Sunt implementate registrul financiar separat, Storage privat, sesiuni și variante persistente, referințe, galerie, selecție, export și planuri Creative Intelligence. Reconcilierea live cu dovezi, integrarea completă a furnizorului real și verificarea vizuală finală rămân de făcut. Nicio cerere plătită sau migrare remote nu a fost executată; activarea necesită aprobare separată.

Checkpointul 848c59c include testele confirmate ale rulării https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48292264182. Corecția ulterioară 0f10dfd a trecut https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48293207907. Au trecut typecheck și 96 de teste locale; cele patru joburi pentru recuperarea fără fișiere și validarea imaginilor au trecut: https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48294234467. Redeschiderea configurației a fost verificată în browser cu un fixture local fictiv: conceptul, publicul, obiectivul și formatul se restaurează, iar planul trebuie previzualizat din nou. Aceasta nu înlocuiește verificarea vizuală completă a portalului în cele trei teme și pe mobil.

Următorul pas executabil: continuați conectarea și testarea recuperării și reconcilierii cu dovezi, fără a activa apeluri externe. Apoi finalizați MEDIA-001 înaintea MEDIA-UI-001, MEDIA-QA-001 și validării integrate. Rulările și configurația locală nu autorizează activarea în Preview sau Production.

Pe baza documentației Runway consultate la 2026-12-09: gpt_image_2_6_flare, PNG 1K, folosește tarife în credite per imagine în funcție de calitate și format; fiecare referință adaugă un credit pentru fiecare rezultat. Exemplu: trei imagini 4:5 medium fără referințe = 18 credite; cu o referință = 21 credite. Surse: https://docs.dev.runwayml.com/guides/pricing/ și https://docs.dev.runwayml.com/assets/inputs/. Formatele 1088:1920 și 1920:1088 sunt apropiate de 9:16 și 16:9, dar necesită decupare explicită pentru raport exact.

## Istoric de implementare

Înregistrările următoare sunt cronologice; starea și următorii pași actuali sunt cei din secțiunea de mai sus.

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

- În lucru: asocierea explicită a sesiunii simulate cu un draft autorizat și pregătirea planurilor Runway cu câte un prompt pentru fiecare variantă. Planurile nu efectuează apeluri; execuția lor necesită încă rezervarea întregului lot și deduplicare persistentă pentru fiecare cerere. Testele locale au trecut, iar verificarea completă a asocierii prin Auth/Storage este inclusă în CI și trebuie urmărită după publicare.

- Migrarea locală 035 pregătește identificarea și revendicarea atomică a variantelor, cu blocare pentru o cerere trimisă fără rezultat cunoscut și blocare globală la cost incert. Reconcilierea loturilor cu variante este dezactivată intenționat până la implementarea verificării facturării și stocării fiecărui rezultat. Testele PostgreSQL izolate au trecut; funcțiile nu sunt încă legate la Runway și migrările nu sunt aplicate remote. Următorul pas: teste CI complete, apoi conectare simulată pe variante și implementarea recuperării fără retrimitere; continuarea live rămâne neautorizată.

- În lucru: fluxul CI simulat folosește acum revendicări persistente pentru fiecare variantă și reconciliere la zero doar după înregistrarea lor; loturile live cu variante rămân blocate de trigger până la implementarea verificărilor necesare. Testele PostgreSQL locale cu date fictive au trecut; verificarea HTTP/Supabase a acestei ultime modificări urmează în GitHub Actions.

- Fluxul simulat utilizează orchestratorul pe variante cu dependențe injectabile: rezervare, plan persistent, revendicare, identificator simulat și reconciliere. Testele acoperă lipsa bugetului, redeschiderea și eroarea după revendicare. Adaptorul Runway poate construi/tramite o singură variantă numai dacă este apelat de un viitor backend autorizat; nu este conectat sau activat. Următorul pas executabil: verificarea CI completă și implementarea recuperării rezultatelor și a reconcilierii live pe baza dovezilor furnizorului, fără apeluri plătite.

- În lucru: recuperare explicită, numai pentru o sesiune simulată parțială cu registru reconciliat la zero; o revendicare atomică previne recuperările simultane și sunt refăcute doar fișierele lipsă, fără apel extern sau rezervare suplimentară. Testele locale și typecheck au trecut; testul Auth/Storage care simulează pierderea unui fișier este pregătit pentru CI. Nu constituie încă recuperare a unui rezultat Runway real.

- În lucru: previzualizarea referințelor folosește URL-uri private cu expirare și păstrează proporțiile imaginii. Modificările sunt testate local; validarea HTTP în Supabase temporar urmează în CI. Rezultatele și next steps trebuie actualizate după rulare.

- În lucru: selecția calității (economică, medie, ridicată) este inclusă în estimarea server-side și în configurația sesiunii; testele locale au trecut, iar CI va verifica valorile pentru două niveluri. Calitatea nu schimbă aspectul imaginilor fictive. În continuare nu există generare live sau autorizare de cheltuieli.

- Verificare vizuală punctuală în browser pentru selecția referințelor simulate: checkbox 16×16 px, fără overflow la viewport 390 px. Este o verificare parțială; MEDIA-UI-001 complet se execută după MEDIA-001.

- În lucru: adaptorul comun leagă orchestratorul pe variante la RPC-urile financiare și la un furnizor injectabil; endpointul CI folosește un furnizor fictiv. Au trecut testele locale pentru ordinea apelurilor, refuzul bugetului și claim invalid. Activarea Runway real rămâne neconectată și interzisă; sunt necesare recuperarea și reconcilierea cu dovezi, plus verificarea gazdelor și a mediului.

- În lucru: mecanismul read-only de recuperare pe variantă distinge rezultat stocat, eșec de stocare, eșec de furnizor și status necunoscut. Pentru un lot live, costul rămâne necunoscut și blocat; salvarea fișierului nu eliberează bugetul. Testele PostgreSQL izolate și cele cu răspunsuri simulate au trecut. Fluxul live complet și reconcilierea cu dovezi nu sunt încă activate sau validate end-to-end.

- În lucru: recuperarea fișierelor simulate parțiale folosește acum același orchestrator read-only pe variantă, cu identificatorul persistent și verificarea că fișierul există înainte de marcarea ca stocat. Nu se creează o nouă cerere către furnizor. Verificarea locală a trecut; CI va verifica scenariul complet cu Storage temporar.

- În lucru: sesiunea simulată poate fi asociată opțional cu un draft și o campanie Reach vizibile administratorului; referințele sunt validate înaintea salvării. Testele locale au trecut, iar scenariul Auth/Storage/Campaign este inclus în CI. Următorul pas rămâne validarea completă a circuitului live dezactivat, fără apeluri plătite și fără migrări remote.

- În lucru: verificări HTTP suplimentare pentru administrator inactiv și conflict de idempotency; testele locale au trecut, iar verificarea cu JWT-uri reale este inclusă în CI.

- În lucru: selecția unui material simulat este salvată printr-o funcție backend care verifică apartenența la sesiune, fără modificarea datelor financiare; interfața restaurează selecția după reîncărcare. Testele locale au trecut, iar verificarea cu JWT-uri reale și reîncărcare urmează în CI. Testele pentru administrator inactiv și conflictul de idempotency au trecut în rularea https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48288263494.

- Conform documentației Runway privind etichetele de cerere (https://docs.dev.runwayml.com/usage/request-tags/), raportarea consumului se actualizează periodic și poate întârzia. Adaptorul pregătit atribuie fiecărei variante o etichetă tehnică derivată din ID-ul lotului, fără date personale. Etichetele nu sunt dovadă că lipsa unui cost înseamnă zero; reconcilierea live automată rămâne blocată. Testele folosesc doar fetch injectat.

- Identificat în CI: selecția persistentă a introdus două relații între sesiune și asset, făcând ambiguă interogarea PostgREST a galeriei. A fost precizată cheia externă folosită; rularea ulterioară trebuie verificată. Etichetele tehnice Runway sunt pregătite pentru atribuire, dar raportarea poate întârzia, iar absența unui rezultat nu dovedește cost zero.

- Limitarea persistentă a verificărilor la minimum cinci secunde este acum folosită de recuperarea simulată; cererile prea dese nu ajung la furnizor. Verificată local în PostgreSQL și cu teste simulate. Reconcilierea live continuă să rămână blocată.

- În lucru: importul unei referințe cere confirmarea operatorului privind drepturile de folosire; proveniența este înregistrată în metadatele private. Referințele provenite dintr-un asset al simulării sunt identificate separat. Verificarea HTTP pentru refuzul importului neconfirmat este inclusă în CI; nu se fac cereri externe.

- În lucru: endpointul CI folosește serializerul real Runway cu transport injectat exclusiv local, care verifică modelul, câte o imagine per cerere și eticheta tehnică. Nu citește cheia reală și nu permite ieșire în rețea. Testele locale au trecut; CI trebuie să valideze integrarea completă a acestei modificări.

- În lucru: planul media folosește exclusiv contextul de brand `core` aprobat (nume și regulă comercială), iar hash-ul configurației leagă confirmarea de planul, calitatea, referințele și asocierile previzualizate. O modificare după previzualizare este respinsă; nu se fac apeluri AI suplimentare. Testele locale au trecut, iar CI va verifica scenariul cu JWT-uri reale.

- În lucru: exportul PNG al simulărilor folosește o decupare centrală deterministă la raport exact, fără întindere și fără modificarea originalului; accesul este verificat server-side și rămâne limitat la CI local. Testele locale acoperă 9:16, 16:9 și 4:5, iar verificarea cu JWT și Storage este în CI. Planul confirmat cu context aprobat a trecut rularea https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48290393294.

- În lucru: panoul simulării afișează bugetul calculat server-side, costurile confirmate, sumele rezervate și starea incertă. Testele PostgreSQL izolate au verificat plafonul de 200, costul confirmat 100 și rezervarea necunoscută 100; testele HTTP urmează în CI. Exportul a trecut rularea https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48290806513. Activarea live rămâne blocată.

- În lucru: Creative Studio încarcă automat istoricul privat, referințele, campaniile și starea bugetului la deschiderea componentei; cererea este anulată la demontare. Typecheck și cele 92 de teste locale au trecut. Rularea CI pentru buget: https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48291495366 (în curs la acest checkpoint).

- În lucru: configurația unei sesiuni simulate poate fi redeschisă și editată, cu avertizare pentru referințele indisponibile; este necesară o nouă previzualizare și confirmare. Typecheck și 92 teste locale trecute; interacțiunea vizuală și CI pentru acest checkpoint rămân de verificat. Toate cele patru joburi pentru buget au trecut: https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48291495366.

- Testul HTTP cu Supabase temporar verifică suplimentar că setările, referințele, versiunea presetului și prompturile salvate sunt disponibile la redeschidere; rezultatul pentru acest test trebuie confirmat în CI.

- În lucru: recuperarea simulată repară starea variantelor deja înregistrate numai după verificarea fișierului privat; testul HTTP acoperă încărcarea reușită urmată de lipsa metadatelor, fără task nou și fără modificarea fișierului. Typecheck și 93 teste locale au trecut; testul Supabase trebuie confirmat în CI. Nu este recuperare Runway live.

- Recuperarea izolată utilizează acum și parserul real de stare Runway, alimentat exclusiv de un transport fictiv care acceptă numai ID-ul salvat; nu trimite cereri externe și nu citește chei. Typecheck și 96 teste locale trecute; circuitul complet rămâne de verificat în CI.

- Recuperarea verifică decodarea și dimensiunile imaginilor deja salvate înainte de marcarea lor ca stocate; un fișier corupt păstrează sesiunea parțială. Scenariul cu corupere și reparare este inclus în testul HTTP izolat, în așteptarea CI. Typecheck a trecut.

- CI pentru f67bf3f: toate cele patru joburi au trecut, inclusiv recuperarea cu fișier corupt și zero fișiere: https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48294234467. Parserul real de stare este exercitat cu transport simulat; nu se fac cereri externe.

- POST-READY-001: implementare în curs pentru o postare manuală prin reach_content și bucketul privat reach-media existente: brief, caption, imagine furnizată de operator și export 4:5. Acesta nu activează Runway sau migrarea 034 și nu reprezintă o imagine generată live. Testele CI și verificarea în browser sunt în curs.

- POST-READY-001 implementat pentru imagine furnizată manual: salvare și redeschidere în reach_content / reach-media, caption, previzualizare și export PNG 4:5. Typecheck, build și 96 teste locale au trecut; patru joburi Supabase/CI au trecut la https://github.com/cibero-riders/cibero-riders.github.io/actions/runs/48297635769. Formularul și salvarea simulată au fost inspectate în browser local. Integrarea în portal este încă în așteptare; generarea Runway reală necesită încă finalizarea circuitului și aprobările aferente.
