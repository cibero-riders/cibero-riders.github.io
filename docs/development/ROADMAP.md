# CibeRO Roadmap

Specificația strategică detaliată aprobată: [REACH-MASTER-ROADMAP.md](REACH-MASTER-ROADMAP.md).

Acest document este planul public de lucru. Nu include secrete, date personale sau configurații sensibile.

## Direcție aprobată — actualizare 2026-12-09

Fluxul țintă: Discovery → Marketing Intelligence → AI Workspace → Creative Intelligence → Creative Studio → controlul calității (CQS) → aprobare umană → Social Publisher → distribuire → Analytics → Memorie conținut. Refolosim componentele existente, fără sisteme independente inutile.

**P0, în ordine:** finalizarea MEDIA-001; MEDIA-UI-001; MEDIA-QA-001; integrarea Brand Asset Library (BAL-001) și CQS; validarea integrată. MEDIA-001 rămâne activ; vezi MEDIA-001.md pentru starea reală și următorul pas.

**P1:** Social Publisher prin integrări oficiale eligibile, Marketing Intelligence (MI-001), News Radar (NEWS-001) și News-to-Content, Competitive Intelligence (COMP-001/002), Content Multiplier și Creative Benchmark (CB-001). Compatibilitatea Buffer/TikTok, permisiunile și costurile sunt ipoteze de verificat, nu integrări confirmate. Publicarea cere aprobare explicită și recuperare fără duplicate.

**P2:** Growth Intelligence (GRI-001), Community Intelligence (COMMUNITY-002–004), Smart Distribution (DIST-001–003), Video Studio și Analytics progresiv. Ordinea tehnică poate fi ajustată pentru dependențe; nu se lucrează simultan la mai multe taskuri pe același branch.

**Brand și creație:** biblioteca separă identitatea obligatorie, referințele opționale și explorarea creativă; se pregătesc importul privat, drepturile, clasificarea și deduplicarea. Creative Freedom implicit propus 75% este o preferință, nu o măsură garantată. Preseturile existente se păstrează; referințele sunt selectate după relevanță.

**CQS:** criteriile și pragurile sunt configurabile și necesită calibrare; scorurile parțiale nu se prezintă drept evaluări complete. Reguli critice confirmate blochează aprobarea indiferent de scor: informații false, logo deformat, text final incorect, lipsa drepturilor, audio original interzis, fișiere corupte, elemente esențiale tăiate, date private expuse sau costuri neautorizate. Elementele generate, logo-ul, textele, CTA și adaptările locale rămân separate. Similaritatea nu blochează automat continuitatea intenționată; verificările externe declară sursele și acoperirea.

**CQS v1.0 propus:** concept 15%, audiență 15%, compoziție 12%, calitate 12%, originalitate 10%, identitate 8%, lizibilitate 8%, impact emoțional 8%, adaptare la platformă 7%, eficiența mesajului 5%. Praguri de calibrare: 90–100 pentru evaluarea operatorului, 75–89 pentru evaluare/corecturi, sub 75 pentru revizuire. Se disting verificările deterministe, umane și multimodale; nu se inventează scoruri lipsă. Etape: concept, prompt/storyboard, generare, post-producție, pregătirea publicării și învățare din performanță.

**NEWS-001:** scor propus relevanță 25%, actualitate 20%, impact 20%, interes 15%, credibilitate 15%, potențial creativ 5%; prag de notificare propus 85. Frecvența de patru ore rămâne neactivată până la validarea infrastructurii, costurilor și cotelor. Datele evenimentului și publicării, sursele și incertitudinea se păstrează; articolele protejate nu se reproduc integral.

**Regulă audio obligatorie:** materialele video din categoria Real Photography sunt surse exclusiv vizuale; audio-ul lor original nu poate apărea în materiale finale sau derivate. Originalele se păstrează, proveniența pistelor se verifică, iar exportul se blochează la încălcare. Alte piste sunt permise numai cu drepturile necesare.

**Editorial și distribuire:** mixul propus este 40% promoțional și 60% non-promoțional, calculat pe 30 de zile; în componenta promoțională se propun 70% sub-flote și 30% curieri. Ponderile sunt configurabile și CTA nu este obligatoriu. News Radar prioritizează România și UE, păstrează sursele, separă faptele de interpretări și nu activează monitorizare facturabilă automat. Regulile comunităților necunoscute nu reprezintă permisiune; distribuirea automată folosește exclusiv mecanisme oficiale autorizate.

Metricile și țintele de calitate sunt ipoteze de calibrare, nu rezultate demonstrate prin simulări. Nu se activează servicii plătite, apeluri live, migrări remote, publicare sau schimbări Production fără aprobările necesare.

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
