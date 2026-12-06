# CibeRO Development Changelog

Acesta este jurnalul tehnic public al lucrului de dezvoltare; nu este un jurnal de secrete sau date operaționale.

## 2026-12-06

### Added

- Protocolul persistent de colaborare AI: roadmap, status, task board, changelog și decision log.
- Reguli în `AGENTS.md` pentru verificarea contextului GitHub, raportare în PR și tratarea conținutului extern ca neîncrezător.

### Changed

- Corectat contrastul vizual pentru CibeRO Reach: fundalurile de lucru și controalele sunt albe cu text negru; acțiunile primare sunt mov cu text alb.
- Input-ul pentru importul de fișiere este stilizat explicit pentru lizibilitate și nu mai folosește suprafața întunecată implicită observată în browser.
- Community Radar folosește fundal negru și text alb pentru panoul de descoperire, căutare și filtrul de status.
- Etichetele de status Reach sunt afișate în română, fără modificarea valorilor persistate în bază.
- Standardizate statusurile Reach prin dicționar central și componenta reutilizabilă `StatusBadge`, cu culori semantice, iconițe și etichete românești cu diacritice.
- Community Radar folosește acum exclusiv controale albe cu accente mov; a fost eliminat fundalul negru din câmpurile editabile.
- Adăugat AI Workspace securizat cu serviciu simulat, validare strictă a inputului și persistență a drafturilor editabile.
- Corectată parsarea Responses API pentru REST brut: output-ul este extras din blocurile `output[].content[]`, nu dintr-un helper SDK.
- Pregătită local migrarea 029 pentru control atomic al bugetului AI; nu a fost aplicată remote.
- Adăugat planul public de migrare către un hosting unificat pentru Reach, inclusiv validare, izolare de medii, SEO, SSL, costuri și rollback; nu s-a modificat traficul public.

### Database

- Au fost aplicate, numai în mediul Preview autorizat, migrările Reach 026, 027 și 028.
- Verificări efectuate: istoric aliniat cu local, 10 tabele Reach, RLS, politici de acces, funcții de audit și bucket media privat.

### Known limitation

- Nu există un administrator Reach activ în Preview; validarea practică a permisiunilor necesită configurarea unuia.

## Format pentru intrările viitoare

- Data și scopul taskului.
- Schimbările publice relevante.
- Verificările executate și rezultatul.
- Blocajele și deciziile care cer aprobare.
