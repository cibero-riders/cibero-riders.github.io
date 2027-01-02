# CibeRO Development Changelog

- 2026-12-12: test de concurență Platform Controls, eliminarea deadlockului și protecție pentru metadatele de blocare; după dry-run, restaurare izolată și aprobare explicită, 036 și 037 aplicate atomic exclusiv în Preview. 033–035 nu au fost aplicate.

- 2026-12-09: Corectat contrastul placeholder-elor și al mesajelor de validare în Reach; documentată regula permanentă de contrast pentru toate temele.

- 2026-12-09: Pregătită validarea pe structuri pentru materialele Reach și afișarea separată a motivului creativ și a limitelor următoare.

- 2026-12-09: Pregătită compactarea grupurilor AI Workspace și uniformizarea controalelor de afișaj.

- 2026-12-09: Pregătit AI Workspace cu selecții directe și direcții vizuale în editor; verificare browser cu simulare izolată, fără schimbări financiare.

- 2026-12-09: Pregătită reconcilierea consumului valid pentru răspunsuri creative respinse și ajustate controalele Reach; comportamentul financiar rămâne conservator la date neverificate.

- 2026-12-09: Pregătite coduri de diagnostic sanitizate pentru etapele generării și reconcilierii AI; controlul financiar nu este relaxat.

- 2026-12-09: Pregătită o limită conservatoare de 0,02 USD pentru fiecare cerere live Reach, cu teste simulate la prag și peste prag; încă neintegrată sau activată.

- 2026-12-09: Pregătite corecții UI pentru memoria de conținut și preferințele compacte Reach; funcțiile existente de import, salvare și selecție a temei sunt păstrate.

Acesta este jurnalul tehnic public al lucrului de dezvoltare; nu este un jurnal de secrete sau date operaționale.

## 2026-12-09 — Reach MVP campanii

- Memorie pentru exemple publicate, separat de faptele aprobate, cu import text, editare și marcarea utilizării. Exemplele sunt tratate ca date neîncrezătoare.
- Direcții creative, selecție și postări individuale editabile pentru platforma aleasă, cu copiere și export text. Simulările sunt marcate ca nepublicabile.
- Lansarea live rămâne separată: verificați identitatea cheii și izolarea Preview, starea blocării financiare, prețurile/modelul și accesul deployment-urilor vechi; aprobați explicit configurarea și un test plătit limitat înainte de activare. Nu s-au modificat permisiuni, chei sau baze remote.

## 2026-12-09 — Reach mod ghidat

- Comutatorul „Mod ghidat” afișează opțional textele de orientare, cu preferința păstrată local în browser. Avertizările, erorile și informațiile necesare utilizării rămân vizibile.
- Selectorul de afișaj se află imediat sub „Mod ghidat”, indiferent de lungimea paginii.

## 2026-12-08 — Prima generare live controlată

- Utilizatorul a confirmat salvarea unui draft OpenAI; verificările read-only din Preview au confirmat draftul, rezervarea reconciliată, trasabilitatea cererii și contextul aprobat.
- Tokenii din cache nu au fost înregistrați, iar factura furnizorului nu a fost verificată independent.
- Rezervările financiare noi au fost suspendate după test. Starea aplicației și a cheilor trebuie reconfirmată înaintea oricărei activări ulterioare.

## 2026-12-08 - Reach UX simplification, phase 1

- Grouped the existing Reach routes into five navigation sections while preserving URLs.
- Refined AI Workspace brief entry, mode and blocked-state presentation, and separated saved drafts into readable cards with the existing open and save actions. Audience and editorial angle are included in the existing brief without changing the API.
- Preserved financial and security controls. Typecheck and build passed in an isolated clean copy; automated visual review was unavailable. No AI generations or configuration changes were performed.

## 2026-12-08 - Request traceability Preview deployment

- Suspended Preview financial reservations, created a private consistent backup with roles and ACL exports, restored it locally and compared aggregate counts.
- Applied only migration 032 and its history entry atomically in Preview after rolled-back local and Preview dry runs. RLS, RPC privileges and unchanged financial ledger were verified.
- Deferred the pre-existing migration 025 version/name/content mismatch as a separate task; its history and schema were not changed. No paid calls, Production, DNS or main changes.

## 2026-12-08 - OpenAI request traceability preparation

- Added a local-only versioned migration and backend-only trace for reservation-linked provider identifiers; no prompts or secrets are recorded. The reservation ID is sent as the client request ID only after trace initialization succeeds.
- Added isolated tests for timeout, failed trace storage, authorization and immutable IDs. Unknown outcomes remain blocked and evidence still requires independent operator verification. No remote migration or paid call was performed.

## 2026-12-08 - Financial circuit breaker in Preview

- Created a private consistent Preview backup and separate roles and ACL exports; the isolated restore and aggregate comparisons succeeded.
- Applied migration 031 and its history atomically only in Preview after local validation and a rolled-back Preview dry run. RLS, backend function access, limits and ledger were verified.
- Live OpenAI remained disabled; no paid calls, Production, DNS or main changes were made.

## 2026-12-07 — circuit breaker financiar local

- Pregătită migrarea 031, fără aplicare remote: o singură rezervare financiară în curs, blocare persistentă pentru cost necunoscut și aceeași blocare tranzacțională la rezervare, reconciliere și recuperare.
- Recuperarea este exclusiv service_role, cere o referință de dovadă și nu reduce contabilizarea sub estimare sau depășirea observată. Autenticitatea dovezii necesită verificare externă de către backend/operator.
- Panoul afișează motivul blocării; modul live refuză cererea dacă migrarea lipsește. Adăugate teste izolate pentru concurență, timeout, depășire, întrerupere și recuperare.
- Live rămâne dezactivat; nicio migrare remote, integrare în alt branch sau cerere OpenAI plătită nu a fost efectuată.

## 2026-12-07 — audit final al porții live

- Documentația OpenAI confirmă numărarea gratuită a tokenilor; endpointul actual este global, iar opțiunea regională este blocată până la verificarea rutei regionale pentru proiect.
- Panoul distinge modurile simulat, live și blocat; costurile potențiale sunt indicate explicit pentru live.
- Auditul SQL izolat a arătat că o nouă rezervare rămâne permisă după unknown_cost. Integrarea în branch-ul Reach rămâne blocată până la corectarea protecției financiare partajate. Nicio migrare remote sau apel plătit nu a fost efectuată.

## 2026-12-07 — integrare OpenAI pregătită, dezactivată

- Conectat modul live la orchestrator și registrul financiar, cu Structured Outputs și context aprobat; modul simulat rămâne separat.
- Numărare input înainte de rezervare, plafon de output, tarife verificate pentru modelul fixat și reconciliere pe baza utilizării raportate. Rezervările cu cost necunoscut nu sunt eliberate.
- Teste cu transport OpenAI simulat; fără apeluri plătite, modificări de configurare Preview sau migrări remote. Activarea live rămâne o decizie separată.

## 2026-12-06 — permisiuni adaptor financiar Preview

- Migrarea 030 acordă exclusiv service_role SELECT, INSERT și UPDATE pe reach_ai_generations; aplicată autorizat în Preview după validare izolată și dry-run anulat.
- Confirmate RLS activ, drepturi anon și authenticated neschimbate, limite financiare păstrate și registru gol. Testul CI reproduce lipsa inițială a drepturilor și validează accesul backend fără a păstra draftul de test.
- Nu a fost inițiată o generare; utilizatorul va testa manual următoarea generare simulată. Nu s-au efectuat apeluri plătite.

## 2026-12-06 — diagnostic adaptor financiar Preview

- Identificat un blocaj de permisiuni pentru service_role pe reach_ai_generations în Preview, absent în reconstrucția locală a schemei de test CI. INSERT a fost verificat prin EXPLAIN în tranzacție read-only; nu au fost modificate date sau permisiuni remote.
- Nu au fost găsite drafturi incomplete corespunzătoare sau rezervări. Este propusă o migrare separată pentru drepturile necesare rolului backend; logul original și cheia efectivă Preview rămân neverificate.

## 2026-12-06 — pregătire adaptor financiar simulat

- Testarea manuală AI Workspace după 029 a fost confirmată de utilizator pentru generare, editare, salvare și redeschidere.
- Activată setarea de rezervare din baza Preview, cu limitele existente păstrate; registrul era gol și consumul zero. Configurația adaptorului din aplicație necesită încă activare, iar OpenAI live rămâne dezactivat.

## 2026-12-06 — Preview migration 029

- Creat backup privat consistent cu snapshot PostgreSQL; datele Auth și istoricul migrărilor au fost verificate pe restaurarea locală izolată. Rolurile, proprietarii și permisiunile au fost exportate și verificate local.
- Dry-run local anulat, urmat de aplicarea autorizată a migrării 029 exclusiv în Preview, împreună cu înregistrarea în istoric.
- Verificări post-migrare: 12 tabele Reach cu RLS activ; RPC-urile financiare sunt accesibile doar rolului backend; plafon 5 USD, rezervări și consum inițial zero, setarea AI dezactivată.
- Configurația Preview cu OpenAI live și adaptorul financiar dezactivate a fost confirmată de utilizator. Nu s-au efectuat apeluri plătite.

## 2026-12-06 — istoric anterior

### Added

- Protocolul persistent de colaborare AI: roadmap, status, task board, changelog și decision log.
- Reguli în `AGENTS.md` pentru verificarea contextului GitHub, raportare în PR și tratarea conținutului extern ca neîncrezător.

### Changed

- Modurile Reach au fost diferențiate: Day are navigație luminoasă, iar Midday folosește suprafețe mov CibeRO; Night rămâne negru.
- În Reach, modul de noapte folosește un fundal negru continuu, cu o delimitare discretă a navigației; meniul este aliniat cu marca, iar sloganul a fost eliminat din bara laterală.
- Validare Reach cu Supabase temporar în GitHub Actions: Auth, PostgREST, endpoint HTTP, mod implicit și adaptor financiar cu furnizor simulat; rularea pentru `aa5986c` a trecut.
- Conectat opțional orchestratorul simulat la RPC-urile financiare prin client server-side cu verificarea proiectului Preview; testele funcționale ale adaptorului și typecheck au trecut. Migrarea 029 nu a fost aplicată.
- Reach are acum selector persistent pentru Day mode, Midday mode și Night mode, aliniat cu preferința temei site-ului public.
- Corectat contrastul vizual pentru CibeRO Reach: fundalurile de lucru și controalele sunt albe cu text negru; acțiunile primare sunt mov cu text alb.
- Input-ul pentru importul de fișiere este stilizat explicit pentru lizibilitate și nu mai folosește suprafața întunecată implicită observată în browser.
- Community Radar folosește fundal negru și text alb pentru panoul de descoperire, căutare și filtrul de status.
- Etichetele de status Reach sunt afișate în română, fără modificarea valorilor persistate în bază.
- Standardizate statusurile Reach prin dicționar central și componenta reutilizabilă `StatusBadge`, cu culori semantice, iconițe și etichete românești cu diacritice.
- Community Radar folosește acum exclusiv controale albe cu accente mov; a fost eliminat fundalul negru din câmpurile editabile.
- Adăugat AI Workspace securizat cu serviciu simulat, validare strictă a inputului și persistență a drafturilor editabile.
- Corectată parsarea Responses API pentru REST brut: output-ul este extras din blocurile `output[].content[]`, nu dintr-un helper SDK.
- Pregătită local migrarea 029 pentru control atomic al bugetului AI; nu a fost aplicată remote.
- Corectată migrarea 029: plafon cumulativ, rezervări nereversibile până la reconciliere explicită, validare strictă și acces financiar restricționat.
- Phase 3.1 Final Gate: funcțiile de rezervare și reconciliere sunt exclusiv `service_role`; integritatea stărilor rezervărilor verifică valorile `NULL`, iar apelul Responses API este pregătit dar dezactivat implicit.
- Adăugat runner Node pentru verificări automate ale porții AI, accesului backend-only, plafonului cumulativ, limitei zilnice și integrității reconcilierii.
- Adăugat istoric de drafturi AI cu redeschidere și salvare server-side.
- Rezultatul verificărilor Phase 3.1: typecheck reușit; build blocat local de permisiunea Windows (`EPERM`) în etapa Next.js de generare a paginii `/_not-found`.
- Adăugat planul public de migrare către un hosting unificat pentru Reach, inclusiv validare, izolare de medii, SEO, SSL, costuri și rollback; nu s-a modificat traficul public.

### Database

- Au fost aplicate, numai în mediul Preview autorizat, migrările Reach 026, 027 și 028.
- Verificări efectuate: istoric aliniat cu local, 10 tabele Reach, RLS, politici de acces, funcții de audit și bucket media privat.

### Known limitation

- Administratorul Reach este confirmat de utilizator în Preview; verificarea automată completă a RLS/rpc și a scenariilor concurente necesită aplicarea aprobată a migrării locale 029 într-un mediu de test.

## Format pentru intrările viitoare

- Data și scopul taskului.
- Schimbările publice relevante.
- Verificările executate și rezultatul.
- Blocajele și deciziile care cer aprobare.

- 2026-12-10 — TOPIC-DISCOVERY-001: început selectorul de teme și persistența separată, cu teste pentru validare și acces în CI. Implementarea este în curs de validare.

- TOPIC-DISCOVERY-001: test browser cu acces anonim blocat, sesiune administrator izolată, generare simulată, salvare, redeschidere și transfer în Creative Playground; testele live rămân dezactivate.

- NARRATIVE-CAROUSEL-001: editor de carousel cu slide-uri editabile și blocabile, randare grafică partajată și export ZIP local; rezultatele testelor și integrarea sunt urmărite în PR #27.

- PLATFORM-CONTROLS-001: implementare în curs a preferințelor și regenerării individuale; funcția nu este încă validată sau integrată.
