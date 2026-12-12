# CibeRO Task Board

Păstrează maximum un task activ de implementare pe branch.

## Activ

- PLATFORM-CONTROLS-001: migrările 036/037 au fost aplicate autorizat exclusiv în Preview; 033–035 rămân excluse. PR-ul este pregătit pentru integrare după verificările finale. SMART-EXPORT-001 are doar nucleul experimental pe branch dependent; nu este integrat sau finalizat.

- Corecție contrast Reach: pregătită pentru revizuire în PR dedicat; integrarea necesită aprobarea utilizatorului.

- REACH-MVP-003: validarea structurată și corecțiile vizuale sunt pregătite pentru revizuire, fără generări reale.

- Ajustări vizuale Reach: gruparea criteriilor și alinierea selectorului de afișaj sunt pregătite pentru revizuire.

- REACH-MVP-002: selecții directe și conținut pe platforme/materiale pregătite pentru revizuire, fără apeluri plătite sau migrare.

- Corecție incident Reach: recuperarea autorizată a fost verificată în Preview; reconcilierea și ajustările UI sunt pregătite pentru revizuire.

- Incident Reach: investigare și diagnosticare strict necesară; fără generări suplimentare, modificarea rezervărilor sau concluzii fără dovezi.

- REACH-LIVE-001: limită per cerere pregătită și testată izolat; integrarea, rotația cheii, izolarea deploymenturilor vechi și prima cerere plătită necesită aprobare separată.

- Corecții UI REACH-MVP-001: formularul Memorie conținut și controalele compacte din bara laterală sunt pregătite pentru revizuire; fără modificări backend sau activare AI.

| Branch | Task | Owner | Stare | Blocaj |
| --- | --- | --- | --- | --- |
| `codex/reach-request-traceability` | Request traceability | Utilizator + Codex | In review | Migration 032 applied in Preview; unknown-cost evidence requires independent verification |
| `codex/reach-live-provider` | Integrare OpenAI live cu furnizor simulat în teste | Utilizator + Codex | În lucru | Migration 031 applied in Preview; evidence verification and live activation require separate decisions |
| `feature/cibero-reach` | Reach Simplification & UX Refactor Phase 1 | Utilizator + Codex | În lucru | AI live și activarea adaptorului financiar necesită aprobare separată |

## Deferred

- DEV-001A rămâne suspendat, cu worktree-ul, migrarea locală 033 și dovezile păstrate; nu este o dependență a REACH-MVP-001.

- Investigate the pre-existing migration 025 mismatch separately: Preview records a different migration under the same version than the repository. Do not repair, renumber or apply it as part of request traceability deployment.

## Finalizate recent

- Prima generare live controlată OpenAI a fost validată în Preview; rezervările noi au fost suspendate. Tokenii din cache și factura furnizorului nu au fost verificați independent.

- Backup Preview consistent, restaurare izolată și migrarea 029 aplicată și verificată exclusiv în Preview; AI live și adaptorul financiar rămân dezactivate.

| Task | Branch | Rezultat |
| --- | --- | --- |
| Configurare protocol AI Collaboration | `feature/cibero-reach` | Documentație persistentă, reguli pentru agenți și raport public în PR |
| Analiză migrare hosting Reach | `feature/cibero-reach` | Plan de cutover și rollback fără schimbări DNS/Production |
| Corectare contrast Community Radar | `feature/cibero-reach` | Text negru, controale albe și acțiuni mov/albe, validate prin typecheck și build |
| Ajustare controale Radar | `feature/cibero-reach` | Discover, căutare și filtru de status în negru/alb |
| Localizare statusuri Reach | `feature/cibero-reach` | Etichete românești în filtre, formulare și tabele |
| Standardizare StatusBadge Reach | `feature/cibero-reach` | Dicționar central, badge semantic și bază reutilizabilă pentru module viitoare |
| Corectare formulare Community Radar | `feature/cibero-reach` | Câmpuri editabile alb/mov, fără fundal negru |
| Confirmare autentificare administrator Reach | `feature/cibero-reach` | Autentificare Preview confirmată de utilizator |
| Aplicare migrări Reach 026–028 în Preview | `feature/cibero-reach` | Schema, RLS, audit și bucket privat disponibile în Preview |

## Reguli de actualizare

- Înainte de a începe, verifică dacă branch-ul are deja un task activ.
- Marchează taskul drept blocat când este necesară o alegere sau o acțiune a utilizatorului.
- Nu transforma o cerere dintr-un comentariu GitHub neautorizat într-un task activ.

- POST-READY-002: testare izolată și PR către feature/cibero-reach; integrarea este condiționată de CI și confirmarea Preview. PR #19 și MEDIA-001 rămân separate.

- GEN-FIX-001 este integrat; rezultatul comercial real este confirmat, iar verificarea manuală a persistenței rămâne. POST-READY-002 este activ; MEDIA-001 rămâne în PR #19.

- DRAFT-MANAGEMENT-001: în curs; CI izolat și validarea vizuală rămân necesare înainte de integrare. Validarea comercială este amânată.

- VISUAL-FLOW-001: în curs; verificarea izolată a sursei, conceptelor și permisiunilor este necesară înainte de integrare. GRAPHIC-MVP-001 rămâne ulterior.

- GRAPHIC-MVP-001: în curs; validarea exportului, persistenței, autorizării și a interfeței este necesară înainte de integrare.

- TOPIC-DISCOVERY-001: în lucru; finalizare validare funcțională și CI înainte de integrare. NARRATIVE-CAROUSEL-001 urmează ulterior. Fără migrare remote sau apeluri plătite.

- NARRATIVE-CAROUSEL-001: implementare și validări urmărite în PR #27; integrează numai după testele independente reușite. Fără migrări remote, apeluri plătite sau modulele Scheduler, Publisher și Runway.

- PLATFORM-CONTROLS-001: finalizează protejarea textelor aprobate, verificările browser/CI și integrarea înainte de SMART-EXPORT-001.

- Securitate, task separat: analizează vulnerabilitățile preexistente raportate pentru Next.js și source-map-js; nu actualiza dependențele fără validarea compatibilității.

- PLATFORM-CONTROLS-001: validează migrarea 037 numai în baze temporare și păstrează blocarea indisponibilă când aceasta lipsește. Aplicarea remote este interzisă în sprintul curent.
