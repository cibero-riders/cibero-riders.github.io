# CibeRO Roadmap

Acest document este planul public de lucru. Nu include secrete, date personale sau configurații sensibile.

## Finalizat

### CibeRO Reach — fundație

- Rută administrativă protejată și autentificare Supabase.
- Schema inițială Reach, politici RLS și bucket privat pentru media.

### CibeRO Reach — Community Discovery Engine

- Model de date pentru comunități, căutări, rezultate și audit.
- Arhitectură server-side extensibilă pentru furnizori de căutare.
- Controale de cost, limite și mod de testare fără apeluri plătite.

### CibeRO Reach — Intelligence & Content Engine

- Model de date pentru cunoștințe de brand și generații AI.
- Reguli pentru tratarea conținutului extern ca date neîncrezătoare.
- Rolul administratorului rămâne obligatoriu pentru orice acțiune sensibilă.

## În lucru

- Prima generare OpenAI live controlată a fost validată tehnic în Preview; rezervările financiare au fost suspendate după test.

- Validare funcțională end-to-end pentru un cont administrator Reach în Preview.
- Îmbunătățirea operațiunilor Community Radar pe baza feedbackului de produs.
- Planificarea unificării hostingului pentru `cibero.delivery/reach/`, fără schimbare de trafic până la aprobare.

## Următorii pași propuși

1. Creează și verifică un administrator Reach în mediul Preview.
2. Testează RLS ca anonim, utilizator autentificat fără rol și administrator activ.
3. Validează fluxurile Community Radar cu date de test, fără apeluri plătite.
4. Decide separat dacă și când integrarea AI sau căutarea externă pot fi activate.

## Principii de livrare

- Nicio publicare automată, scraping neautorizat, mesagerie nesolicitată sau automatizare a conturilor personale.
- Nicio migrare remote, schimbare Production sau consum plătit fără aprobare explicită.

## Prioritate temporară — Commercial Recovery Sprint 001

GEN-FIX-001 → Gate 1 → POST-READY-002 / Gate 2 → GRAPHIC-MVP-001 / Gate 3. Roadmap-ul strategic și MEDIA-001 rămân păstrate; nu se dezvoltă Runway sau alte module în paralel. Generările plătite necesită aprobare separată.

## Direcție aprobată — Progressive Creative Workflow v1.0

Ordine: verificări finale GEN-FIX, POST-READY-002, explorare textuală progresivă, concepte vizuale, grafică locală, scheduler și carousel; MEDIA-001, publicarea oficială și video urmează ulterior. Etapele reutilizează drafturile și controalele financiare, păstrează aprobarea umană și nu declanșează apeluri plătite sau publicare automat. Scheduler-ul intern este distinct de publicarea prin API și folosește Europe/Bucharest.

## Content Production Sprint 001

Topic Discovery → Creative Playground → Content Production → Platform Adaptation → Final Review → Scheduler → Social Publisher → Performance Intelligence.

Topic Discovery este integrat în branch-ul canonic. NARRATIVE-CAROUSEL-001 este urmărit în PR #27; verificările și starea integrării sunt raportate acolo. Scheduler și Publisher nu fac parte din sprint.
