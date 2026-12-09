# CibeRO Reach — specificație strategică aprobată

Referință pentru planificare, nu o confirmare că funcționalitățile sunt implementate. Execuția respectă prioritățile, aprobările și restricțiile din ROADMAP.md și MEDIA-001.md.

## Prioritate curentă — Progressive Creative Workflow v1.0

GEN-FIX-001 este integrat; Product Owner a confirmat o generare comercială reală, iar reconcilierea și existența draftului au fost verificate read-only. Redeschiderea manuală rămâne de confirmat. POST-READY-002 se validează în PR #20 înaintea integrării și Gate 2.

Ordinea ulterioară: CREATIVE-FLOW-001, VISUAL-FLOW-001, GRAPHIC-MVP-001, SCHEDULER-001, carousel narativ, MEDIA-001, Social Publisher, video. Pașii creativi sunt progresivi și opționali, reutilizează drafturile și controalele financiare, păstrează variantele și nu declanșează generări sau publicări automate. Varierea lungimii și vibe-ului necesită o acțiune explicită; limitele existente și aprobarea financiară rămân obligatorii.

Creative Studio rămâne unic, cu moduri Graphic, AI Creative și Authentic. Programarea internă este distinctă de publicarea automată, folosește Europe/Bucharest și urmează după stabilizarea fluxului creativ. Materialele existente se păstrează când textul se schimbă și se semnalează posibila incompatibilitate; nu se regenerează automat.

# 1. PRODUCT VISION

CibeRO Reach trebuie să evolueze într-un sistem integrat de inteligență editorială, marketing, producție multimedia, control al calității, distribuire și analiză.

Obiectivul operațional:

Discovery → Marketing Intelligence → AI Workspace → Creative Intelligence → Creative Studio → CQS → Human Approval → Social Publisher → Distribution → Analytics → Content Memory.

Automatizează cât mai multe procese repetitive, păstrând controlul uman asupra deciziilor importante, costurilor și publicării.

Evită fragmentarea în sisteme independente. Reutilizează infrastructura existentă.

---

# 2. BAL-001 — BRAND ASSET LIBRARY

Product Owner a pregătit o bibliotecă locală de materiale CibeRO, inclusiv logo-uri, imagini aprobate, referințe, filmări autentice, materiale video și logo-uri ale platformelor.

Structură:

- 01 – Official Logos
- 02 – Visual Identity
- 03 – Approved Designs
- 04 – Creative References
- 05 – Real Photography
- 06 – Video & Motion
- 07 – Platform Assets
- 08 – Rejected Designs
- 09 – Brand Guidelines

Biblioteca master are aproximativ 2,5 GB. O versiune Essentials a fost furnizată în ChatGPT.

Nu presupune că ai acces la arhiva din ChatGPT. Pregătește mecanismul de import și solicită calea locală numai când devine necesară.

Nu introduce automat biblioteca în GitHub.

## Principiu obligatoriu

Brand Asset Library reprezintă o sursă de identitate și inspirație, NU centrul sau limita creativității.

Separă:
- Brand Essentials: identitate oficială și reguli obligatorii.
- Creative References: referințe opționale.
- Creative Exploration: libertate artistică și direcții noi.

Introdu Creative Freedom ca preferință configurabilă, cu valoare implicită propusă 75%, fără a prezenta procentul drept măsură matematică garantată a creativității.

Păstrează cele cinci preseturi existente, Auto și Custom.

Referințele trebuie selectate în funcție de relevanță, nu atașate integral fiecărui prompt.

Reutilizează Storage privat și Memorie conținut unde este fezabil.

Pregătește import individual și în masă, clasificare, metadata, drepturi de utilizare, preview, deduplicare și dezactivare.

## CQS-AUDIO-001 — regulă permanentă

Toate videoclipurile din 05 – Real Photography sunt surse exclusiv vizuale.

Audio-ul original este INTERZIS în materialele finale.

- Elimină pista audio originală înainte de montaj.
- Păstrează originalele intacte.
- Aplică regula inclusiv materialelor derivate și secvențelor reutilizate.
- Permite muzică, voice-over și sound effects separate, cu drepturile necesare.
- Verifică proveniența pistelor audio, nu doar existența audio în exportul final.
- Blochează exportul dacă regula este încălcată.

Aceasta este o Hard Rule, independentă de Creative Freedom.

---

# 3. MEDIA-QA-001 — CREATIVE QUALITY STANDARDS (CQS v1.0)

Product Owner a aprobat principiul fundamental:

„Respectă identitatea. Nu limita imaginația. Prioritizează calitatea. Creează cu intenție. Evoluează cu fiecare material.”

## Evaluare creativă propusă

- Concept creativ: 15%
- Relevanță pentru audiență: 15%
- Compoziție vizuală: 12%
- Calitate artistică și tehnică: 12%
- Originalitate: 10%
- Identitate CibeRO: 8%
- Lizibilitate: 8%
- Impact emoțional: 8%
- Adaptare la platformă: 7%
- Eficiența mesajului: 5%

Praguri inițiale:
- 90–100: pregătit pentru aprobarea operatorului.
- 75–89: necesită evaluare/corecturi.
- Sub 75: necesită revizuire.

Aceste ponderi și praguri sunt configurabile și necesită calibrare reală.

Nu inventa scoruri pentru criterii neevaluate. Diferențiază verificările deterministe, evaluarea umană și evaluarea multimodală AI. Un scor parțial nu trebuie prezentat ca evaluare completă.

## Hard Rules

- Fără informații comerciale false.
- Fără logo-uri oficiale deformate.
- Fără texte finale incorecte.
- Fără materiale utilizate fără drepturile necesare.
- Fără audio original interzis.
- Fără fișiere corupte.
- Fără elemente esențiale tăiate.
- Fără expunerea datelor private.
- Fără operațiuni facturabile neautorizate.

Încălcările critice confirmate blochează aprobarea indiferent de scor.

## Soft Rules

Paletă, stil, atmosferă, compoziție, densitate text, ritm, storytelling, grad de branding și utilizarea referințelor.

Acestea nu trebuie să împiedice experimentarea artistică.

## Etapele CQS

1. Concept Review.
2. Prompt & Storyboard Review.
3. Generation Quality.
4. Post-Production Quality.
5. Publication Readiness.
6. Performance Learning.

## Hybrid Rendering

Separă elementele generate AI de:
- Logo-uri originale.
- Texte și headline-uri.
- CTA.
- Subtitrări.
- Elemente grafice.
- Branding.
- Crop/reframe și adaptări de format.

Corecturile locale nu trebuie să declanșeze regenerări plătite.

## Originality Engine

Verifică similaritatea cu materialele CibeRO anterioare:
- Concept.
- Compoziție.
- Stil.
- Hook.
- Mesaj.
- CTA.
- Structură narativă.

Reutilizează Memorie conținut, metadate, amprente și metode locale.

Asemănarea nu trebuie blocată automat atunci când continuitatea este intenționată într-o campanie.

Pregătește interfața pentru External Originality Check din COMP-002.

## Quality Metrics

Urmărește:
- First Batch Success.
- First-Pass Approval.
- Cost per Approved Asset.
- Generations per Approved Asset.
- Regeneration Rate.
- Manual Correction Rate.
- Time to Export.
- Rejection Reasons.
- Asset Reuse Rate.

Ținte propuse pentru calibrare:
- Minimum 80% dintre briefuri produc cel puțin un material utilizabil din primul lot.
- Peste 90% First-Pass Approval pe termen lung.
- Zero erori critice în materialele aprobate.
- Zero costuri neautorizate.

Nu declara țintele atinse pe baza mock-urilor.

---

# 4. MI-001 — MARKETING INTELLIGENCE

CibeRO trebuie să devină un brand urmărit și pentru valoarea editorială oferită industriei delivery, nu doar pentru promovare.

## Audiențe

- Curieri independenți PFA.
- Curieri independenți SRL.
- Parteneri sub-flote.
- Potențiali antreprenori și administratori.
- Comunitatea delivery în sens larg.

## Content Mix

Product Owner a aprobat:

- 30–50% conținut promoțional.
- Prioritate atragerii sub-flotelor în componenta promoțională.
- Proporție mai mică pentru atragerea curierilor.

Configurație implicită propusă:
- 40% promoțional.
- Din componenta promoțională: 70% sub-flote, 30% curieri.
- 60% conținut non-promoțional.

Ponderile sunt configurabile și evaluate pe o perioadă mobilă de 30 zile.

Categorii:
- Educațional.
- Informativ.
- Inspirațional.
- Documentar.
- Interactiv.
- Storytelling.
- News.
- Comunitate.
- Divertisment.
- Experimental.
- Comercial.

Tipul editorial și intenția promoțională trebuie să poată fi clasificate separat.

Nu obliga fiecare material să conțină CTA.

## Natural Content Strategy

Variază:
- Lungimea.
- Tonul.
- Structura narativă.
- Stilul artistic.
- Ritmul.
- Gradul de branding.
- Formatul.
- Utilizarea CTA.
- Perspectivele editoriale.

Consistența brandului nu înseamnă uniformitatea conținutului.

## Storytelling

Pregătește structuri reutilizabile, dar nerigide:
- Transformation.
- What If.
- Day in the Life.
- Behind the Scenes.
- Myth vs Reality.
- Knowledge Drop.
- Human Story.
- Future Vision.
- Unexpected Perspective.
- Visual Metaphor.

Exemplu conceptual aprobat de Product Owner:

„Unele drumuri nu duc doar la destinație. Unele te învață să îți construiești propriul drum.

Astăzi livrezi. Mâine poți administra o afacere. Sau le poți face pe amândouă.

Pe traseu. La birou. Sau ambele.”

Acest exemplu reprezintă o direcție creativă apreciată, nu un șablon obligatoriu.

## Campaign Intelligence

Pregătește campanii multi-material și serii editoriale, precum:
- Delivery Pulse.
- Dincolo de livrări.
- Delivery Explained.
- Pe traseu.
- Din culisele flotei.
- De la zero.
- Tu ce ai face?
- Delivery Tomorrow.
- Mit sau realitate?

## Performance Intelligence

Învață din reach, retenție, salvări, distribuiri, interacțiuni, clickuri și aplicații relevante.

Nu optimiza exclusiv pentru vizualizări.

Reutilizează AI Workspace și Memorie conținut. Nu introduce apeluri AI separate pentru fiecare subcomponentă dacă același context poate fi reutilizat.

---

# 5. NEWS-001 — NEWS RADAR (PRIORITATE RIDICATĂ)

Funcționalitate solicitată explicit de Product Owner.

Introdu un tab dedicat News Radar, ruta propusă /reach/news.

Monitorizează:
- Știri și evenimente din delivery.
- Legislație și reglementări.
- Bolt Food, Glovo, Wolt.
- Condiții de colaborare și schimbări operaționale.
- Fiscalitate relevantă.
- Evoluția industriei.
- Mobilitate și tehnologie.
- Evenimente internaționale cu impact local.

Prioritate geografică: România, UE, internațional relevant.

Reutilizează Brave Search, RSS autorizat, caching, deduplicare și infrastructura Discovery.

## News Impact Score

Ponderi propuse:
- Relevanță: 25%.
- Actualitate și urgență: 20%.
- Impact asupra industriei: 20%.
- Potențial de interes: 15%.
- Credibilitatea sursei: 15%.
- Potențial creativ: 5%.

Notificări pentru impact ridicat, prag propus 85/100.

Nu prezenta scorurile drept predicții ale viralității.

## Funcționalități

- Identificarea sursei originale.
- Data publicării și data evenimentului.
- Verificarea credibilității.
- Identificarea articolelor duplicate despre același eveniment.
- Separarea faptelor de interpretări.
- Semnalarea informațiilor neconfirmate.
- Notificări în portal.
- Sumar periodic.
- Verificări configurabile în funcție de buget.
- Transformare în draft editorial.

Frecvență inițială propusă: la fiecare 4 ore, numai după validarea infrastructurii, costurilor și cotelor.

Nu activa automat monitorizarea facturabilă.

## News-to-Content

News Discovery → Fact Check → Impact Analysis → Editorial Angle → Content Package → Creative Studio → CQS → Human Approval.

Păstrează sursele și contextul factual asociate drafturilor.

Nu reproduce integral articole protejate și nu transforma știrile neverificate în afirmații factuale.

---

# 6. GRI-001 — GROWTH INTELLIGENCE

Pregătește un motor comun Opportunity Radar, fără proliferarea inutilă de module și tab-uri.

Componente:
- Trend Radar.
- Audience Listening.
- Search Demand Intelligence.
- Moment Marketing.
- Content Gap Intelligence.
- Community Amplification.
- Performance Amplification.
- Evergreen Engine.
- Content Multiplier.

Obiectiv: identificarea oportunităților de creștere organică și recomandarea acțiunilor editoriale.

Utilizează exclusiv date publice accesibile legal sau integrări autorizate.

## Content Multiplier

Dintr-un singur context editorial verificat, propune mai multe formate complementare:
- Breaking News.
- Reel explicativ.
- Carousel.
- Postare interactivă.
- Articol pentru website.
- Analiză aprofundată.

Reutilizează cercetarea, materialele și datele existente.

Nu declanșa generarea facturabilă a tuturor formatelor automat.

---

# 7. COMP-001 / COMP-002 — COMPETITIVE INTELLIGENCE

Product Owner dorește identificarea și analiza materialelor altor flote, în special conținutul promoțional, pentru diferențiere și autenticitate.

Principiu:

„Studiază piața pentru a înțelege unde se află. Nu pentru a ajunge în același loc.”

## COMP-001

Pregătește:
- Listă editabilă de flote monitorizate.
- Descoperirea competitorilor relevanți.
- Import manual de URL-uri.
- Analiza mesajelor comerciale.
- Analiza hook-urilor, sloganurilor și CTA.
- Identificarea tiparelor vizuale și narative.
- Analiza audiențelor și poziționării.
- Market Saturation Analyzer.
- White Space Intelligence.

Prioritizează flotele din România, fără a exclude inspirația internațională.

## COMP-002

Integrează External Originality Check în CQS.

Compară materialele CibeRO cu setul disponibil de referințe externe:
- Concept.
- Text.
- Hook și CTA.
- Compoziție.
- Stil.
- Structură narativă.

Raportează sursele comparate, acoperirea și limitele analizei.

Nu pretinde unicitate absolută față de întregul internet.

Nu copia materialele concurenților, nu utiliza scraping neautorizat și nu ocoli restricțiile platformelor.

Prioritizează analiza locală și rezervă analiza multimodală facturabilă pentru operațiuni autorizate.

---

# 8. COMMUNITY-002–004 — COMMUNITY INTELLIGENCE

Extinde Community Radar existent.

Prioritate maximă:
- Grupuri Facebook Bolt Food România.
- Grupuri Facebook Glovo România.
- Grupuri Facebook Wolt România.
- Grupuri generale de delivery.
- Grupuri locale de curieri.
- Comunități de administratori și sub-flote.
- Comunități PFA/SRL.
- Comunități relevante de antreprenoriat.

Surse secundare:
- Telegram.
- WhatsApp autorizat.
- Reddit.
- Forumuri.
- LinkedIn.
- Discord.

## Îmbunătățiri Discovery

- Căutări specializate per platformă și categorie.
- Facebook group-specific queries.
- Identificarea automată a platformei, unde este verificabilă.
- Seed Communities import.
- Deduplicare.
- Clasificare.
- Prioritizare națională și locală.
- Scoruri de relevanță și încredere.

Product Owner poate furniza ulterior o listă de grupuri Facebook confirmate.

## Permisiuni granulare

Diferențiază:
- News.
- Educațional.
- Storytelling.
- Recrutare.
- Publicitate.
- Link-uri comerciale.
- Distribuire manuală/asistată.
- Distribuire prin API autorizat.

Regulile necunoscute nu echivalează cu permisiunea.

Distinge comunitățile monitorizate de comunitățile aprobate pentru distribuire.

Pregătește Community Partnerships pentru colaborări cu administratorii.

---

# 9. DIST-001–003 — SMART DISTRIBUTION

Extinde secțiunea Distribuire.

Sistemul trebuie să recomande comunitățile potrivite pentru fiecare material aprobat.

Verifică:
- Relevanța.
- Regulile comunității.
- Permisiunea pentru tipul de conținut.
- Dublurile.
- Frecvența permisă.
- Istoricul respingerilor.
- Avertismentele conturilor.

Distribuirea asistată trebuie să pregătească materialul, descrierea și destinația, reducând operațiunile manuale.

Distribuirea automatizată este permisă numai prin mecanisme oficiale și autorizate.

Nu implementa automatizări de browser pentru ocolirea restricțiilor Facebook Groups, sisteme anti-detection, spam sau repostarea automată a materialelor respinse.

---

# 10. PUB-001–008 — CIBERO SOCIAL PUBLISHER

PRIORITATE RIDICATĂ, imediat după stabilizarea producției creative și CQS.

Product Owner dorește să elimine procesul manual de download, transfer Desktop–telefon, upload repetat și completare a descrierilor.

Obiectiv: publicare directă din cibero.delivery/reach pe conturile proprii CibeRO.

Platforme:
- Facebook.
- Instagram.
- TikTok.
- YouTube.

## Integrare propusă

- Facebook și Instagram: Meta API.
- YouTube: YouTube Data API.
- TikTok: investighează Buffer API ca intermediar eligibil sau altă integrare oficială compatibilă.

IMPORTANT:
Integrarea Buffer reprezintă o ipoteză tehnică, nu o compatibilitate confirmată.

Verifică documentația oficială actuală, permisiunile, eligibilitatea aplicațiilor interne, auditul platformelor, planurile, costurile și tipurile de conținut suportate înainte de implementarea live.

Nu investi în integrări incompatibile cu politicile furnizorilor.

## Social Publisher UI

- Draft centralizat.
- Material multimedia principal.
- Selectarea platformelor.
- Previzualizare per platformă.
- Descrieri adaptate.
- Titluri, hashtag-uri și metadate.
- Setări de vizibilitate.
- Copertă, unde este suportată.
- Publică acum.
- Programează.
- Salvează draft.
- Calendar editorial.
- Aprobare explicită înainte de executarea planului.

Un singur click de confirmare trebuie să poată iniția publicarea pe toate destinațiile eligibile selectate.

Nu cere confirmări redundante pentru fiecare operațiune tehnică dintr-un plan deja aprobat, exceptând confirmările obligatorii ale platformelor.

## Automatic Platform Adaptation

Reutilizează materialul principal și efectuează adaptări locale:
- Aspect ratio.
- Crop/reframe.
- Dimensiuni.
- Durată, dacă este fezabil.
- Zone de siguranță.
- Descrieri.
- Titluri.
- Subtitrări.
- Copertă.

Nu genera patru materiale AI separate dacă unul poate fi adaptat.

## Siguranță

- OAuth server-side.
- Protejarea și rotația tokenurilor.
- Identificarea explicită a conturilor.
- Idempotency.
- Prevenirea publicărilor duplicate.
- Status separat per platformă.
- Gestionarea rezultatelor parțiale.
- Read-only status recovery.
- Istoric și linkuri către postări.
- Programare și anulare.
- Respectarea drepturilor muzicale.
- Respectarea cerințelor privind conținutul AI.

Dacă trei platforme reușesc și una eșuează, nu republica pe primele trei.

Publicarea fără o aprobare anterioară explicită rămâne interzisă.

Pregătește inițial adaptori, capability matrix și teste simulate. Activarea conturilor și publicarea reală necesită aprobare separată.

---

# 11. CB-001 — CREATIVE BENCHMARK

Pregătește infrastructura pentru evaluarea comparabilă a calității creative.

Scenarii viitoare:
- Storytelling cinematografic.
- Promovare sub-flote.
- Promovare PFA/SRL.
- Material educațional.
- News urgent.
- Mini-documentar.
- Material interactiv.
- Concept experimental.
- Adaptare multiplatformă.
- Originalitate externă.

Briefurile finale, setul de referințe și criteriile de evaluare comercială vor fi completate ulterior.

Nu trata mock-urile drept dovadă a calității artistice reale.

---

# 12. ARCHITECTURE & EXECUTION PRIORITIES

Menține maximum un task activ de implementare per branch.

Ordinea propusă:

P0:
1. Finalizare MEDIA-001.
2. MEDIA-UI-001.
3. MEDIA-QA-001.
4. Integrarea BAL și CQS în infrastructura existentă.
5. Validare integrată.

P1:
6. Social Publisher — infrastructură și integrări eligibile.
7. Marketing Intelligence.
8. News Radar și News-to-Content.
9. Competitive Intelligence și External Originality.
10. Content Multiplier.
11. Creative Benchmark.

P2:
12. Growth Intelligence.
13. Community Intelligence.
14. Smart Distribution.
15. Video Studio și Analytics progresiv.

Poți ajusta ordinea tehnică în funcție de dependențele reale, documentând motivul. Funcționalitățile video necesare Social Publisher pot preceda integrarea publicării video.

Nu trata această listă drept autorizare de a implementa toate modulele simultan sau de a consuma resurse externe.

---

# 13. PERMANENT CONSTRAINTS

- Zero Additional Costs pentru implementare.
- Fără servicii plătite noi fără aprobare.
- Fără apeluri API live neautorizate.
- Fără regenerări automate facturabile.
- Fără activări financiare neautorizate.
- Fără migrări remote fără procedura aprobată.
- Fără modificări distructive.
- Fără main/Production neautorizat.
- Fără expunerea secretelor.
- Fără publicare neautorizată.
- Fără colectarea neautorizată a datelor.
- Fără redesign inutil.

Păstrează delegarea existentă pentru integrarea PR-urilor de rutină în feature/cibero-reach, numai în limitele aprobate și după verificarea completă a implementării.

Păstrează Day, Midday, Night, compactarea aprobată și regula de contrast din AGENTS.md.

Reutilizează Discovery, Memorie conținut, Storage, AI Workspace, Creative Intelligence, mecanismele financiare și documentația existente.

---
