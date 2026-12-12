# CibeRO — evoluție și arhitectură informațională

Propuneri, nu funcționalități aprobate sau implementate. Analiză bazată pe proiectul existent, 13 decembrie 2026. Complexitate: mică / medie / mare; priorități: P1 înainte de extindere, P2 după validarea experienței, P3 evoluție ulterioară.

## Ce există și merită reutilizat

- Pagina principală are două trasee de rol, Curier și Sub-flotă, cu beneficii, introducere, FAQ și informații despre CibeRO. Navigația publică duce către Sub-flote, Orașe, comparația platformelor și înregistrare.
- `/subflote/` explică infrastructura și include deja un panou CibeRO Manager simulativ. `/network/` prezintă PFA, SRL și sub-flote, dar este un al doilea punct de prezentare care poate dubla mesajele principale.
- `/hub/` și `/subfleethub/` sunt instrumente operaționale, nu pagini de achiziție. Diferența dintre suportul CibeRO cu cod RLDE și suportul sub-flotelor trebuie păstrată. Campaniile rămân accesibile din hub, conform deciziei existente, fără reinserare în meniul public.
- `/orase/` este harta rețelei; `/platforme/` este comparația platformelor. `/onboarding/` și CibeRO Manager preiau următorii pași ai colaborării.
- Temele, limba, fontul DM Sans, paleta mov/auriu și asset-urile oficiale sunt deja reutilizabile. Calendarul are acum un model de evenimente fără DOM; calculatorul are un model aritmetic separat. Nu este necesar un framework nou pentru aceste instrumente.
- Proiectul conține atât HTML static publicat prin GitHub Pages, cât și `app/`, componente React/Next și copii în `public/`. Există diferențe reale de navigație, logo și footer între surse. Build-ul Next nu înseamnă că acele componente sunt antetul servit acum de GitHub Pages. Această diferență trebuie documentată înainte de orice consolidare.
- În sursa hub-ului există încă o destinație `campanii/#recomandare`, în timp ce pagina de campanii păstrează doar Veteran și Tombolă. Recomand un audit punctual al ancorelor înainte de alte extinderi; nu am modificat-o în acest task.

## Principiul de organizare

Rolul și forma juridică sunt două întrebări diferite. Un curier independent poate avea PFA sau SRL; un SRL nu trebuie prezentat automat ca sub-flotă. Recomand păstrarea celor două trasee actuale de rol, urmate de alegerea formei relevante. Condițiile comerciale pentru SRL independent se introduc numai după confirmarea lor; calculatorul actual nu inventează o rată SRL.

Parcurs propus: **aleg rolul → verific condițiile și disponibilitatea → compar costurile cunoscute → mă înscriu în Manager → folosesc hub-ul corespunzător**. URL-urile publice existente se păstrează.

## Quick Wins

| Propunere și scop | Public țintă | Valoare pentru vizitator | Valoare pentru CibeRO | Complexitate | Prioritate |
|---|---|---|---|---|---|
| Selector de colaborare în doi pași, în traseele existente: rol, apoi PFA/SRL | PFA, SRL, viitori administratori | Înțelege unde se încadrează fără a confunda firma cu o flotă | Solicitări mai relevante în formularul existent | Mică–medie | P1 |
| Adoptarea calculatorului și calendarului numai după aprobarea preview-urilor; legături contextuale, nu meniuri suplimentare peste tot | Curieri PFA/SRL și administratori | Răspuns imediat la „ce rămâne?” și „când se încheie perioada?” | Mai puține explicații repetitive, încredere înainte de înscriere | Mică, după validare | P1 |
| Căutare orientată pe acțiuni în hub: „cash”, „vehicul”, „plată”, cu rezultate către secțiunile existente | Curieri activi din ambele hub-uri | Ajunge direct la ghidul sau operațiunea potrivită | Reduce solicitările trimise pe canalul greșit | Mică | P1 |
| Audit automat de linkuri și ancore, plus inventar al surselor publicate | Toți | Navigație consecventă, fără destinații depășite | Reduce regresiile la actualizări de domeniu și conținut | Mică | P1 |

## High Impact Features

| Propunere și scop | Public țintă | Valoare pentru vizitator | Valoare pentru CibeRO | Complexitate | Prioritate |
|---|---|---|---|---|---|
| „Pregătit de activare?” — checklist interactiv cu pași relevanți pentru formă de colaborare, vehicul și platformă | PFA și SRL independenți | Listă clară de pregătire, fără trimiterea documentelor în site | Cereri mai complete și mai puține reveniri pentru informații lipsă | Medie | P1 |
| Tur ghidat al panoului Manager, extinzând demo-ul existent: curier → solicitare → raport | Sub-flote și viitori administratori | Încearcă fluxul înainte să discute parteneriatul | Demonstrează infrastructura concret, fără expunerea datelor reale | Medie | P1 |
| „Înțelege raportul” — raport fictiv interactiv cu perioadă, venituri și deduceri publice explicate la selecție | PFA/SRL și administratori | Înțelege diferența dintre producție, deduceri și suma afișată | Reduce neînțelegerile operaționale | Medie | P2 |

Checklist-ul nu decide automat eligibilitatea și nu promite activarea. Nu colectează acte sau date sensibile. Raportul demonstrativ folosește exclusiv date fictive și condiții publice aprobate, fără marje, formule interne sau condiții individuale.

## Long-Term Evolution

| Propunere și scop | Public țintă | Valoare pentru vizitator | Valoare pentru CibeRO | Complexitate | Prioritate |
|---|---|---|---|---|---|
| Centru de resurse cu filtre după rol, platformă și acțiune, construit peste ghidurile existente | Toate cele trei categorii | O singură căutare pentru ghiduri și reguli relevante | O singură sursă editorială, mai ușor de menținut | Medie–mare | P2 |
| Calendar personalizabil și export `.ics` din același model de evenimente | Curieri și administratori | Urmărește doar platformele/evenimentele dorite, în propriul calendar | Reutilizarea datelor deja calculate, fără dublarea logicii | Medie | P2 |
| Evoluție graduală a interfeței, pe componente validate, nu înlocuirea simultană a site-ului | Toți | Aceleași controale, aceeași claritate și accesibilitate între pagini | Cost mai mic de mentenanță și actualizare | Mare, etapizată | P3 |

Exportul de calendar ar reprezenta zile programate, nu confirmări ale plăților efectuate; fusul Europe/Bucharest și schimbarea orei trebuie testate. Nu presupune un nou sistem de notificări sau un backend suplimentar.

## Direcție vizuală și ordine recomandată

1. Validarea A/B/C în același client WhatsApp; alegerea OG rămâne o decizie separată de designul site-ului.
2. Feedback și aprobare pentru calendar și calculator. Până atunci rămân pe rutele de preview, fără linkuri în meniul principal.
3. Introducerea controalelor compacte: selectoare, carduri de interval, cronologii și dialoguri cu revenire clară. Movul și auriul rămân identitatea; verde/aqua sunt accente funcționale de platformă, nu efecte de glow.
4. Clarificarea sursei canonice pentru conținut, antet și traduceri în fluxul GitHub Pages. Consolidare numai acolo unde elimină efectiv duplicarea, fără migrare de hosting, autentificare sau bază de date.
5. Extinderea pe rând către sub-flote, resurse și traseul de înscriere. Validare la tastatură, mobil, RO/EN și cele trei teme pentru fiecare componentă.

Nu recomand încă adăugarea tuturor instrumentelor ca opțiuni separate în antet. Punctele comerciale principale trebuie să rămână puține, iar ghidurile operaționale să trăiască în hub-uri. `/network/` poate deveni ulterior o pagină de orientare/sinteză, fără duplicarea integrală a celor două prezentări existente.

## Limite

Acesta este un plan de produs bazat pe proiect, nu un studiu comparativ de piață și nu o promisiune de creștere a conversiei. Nu propune publicarea unor condiții comerciale neconfirmate. Nu s-au modificat Supabase, CibeRO Reach, configurările financiare de producție, autentificarea sau arhitectura globală.
