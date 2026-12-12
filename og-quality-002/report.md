# OG-QUALITY-002 — comparație izolată

## Ce este și ce nu este demonstrat

Nu declarăm problema WhatsApp rezolvată. Redimensionările locale arată diferența dintre variante; un test în același client WhatsApp este necesar pentru a confirma rezultatul real. Cererile HTTP cu User-Agent de crawler nu sunt echivalente cu o captură din WhatsApp/Facebook/X.

## Variante publice

| Variantă | Dimensiuni | PNG fără pierderi | Schimbare controlată |
|---|---|---|---|
| [A](https://cibero.delivery/og-quality-002/a/) | 1200 × 630 | 299.213 bytes | Copie identică, inclusiv hash, cu OG-ul oficial |
| [B](https://cibero.delivery/og-quality-002/b/) | 600 × 600 | 268.725 bytes | Decupaj central x=300, y=15; fără redimensionare sau filtre |
| [C](https://cibero.delivery/og-quality-002/c/) | 600 × 600 | 395.172 bytes | Emblema oficială Ci din sursa 1448 × 1448; redimensionată în jos, într-un cadru de maximum 540 × 540; fără text mic și logo-uri secundare |

A este controlul. A→B testează geometria cadrului, fără modificarea elementelor originale. B→C testează separat simplificarea și ocuparea cadrului; nu atribuim orice îmbunătățire din C doar formatului pătrat. Zona centrală 550 × 550 a lui B este identică pixel cu pixel cu aceeași zonă din A. În C, emblema încape în zona centrală de 550 × 550.

Toate variantele folosesc PNG RGB/sRGB, fără compresie cu pierderi, fără mărire artificială și fără sharpening. C folosește exact emblema oficială, fără redesenare. Nu s-a modificat imaginea OG oficială sau alt element existent al site-ului.

## Observații la 90 × 90 px

- A: logo-ul și cele trei platforme se recunosc, dar elementele mici și textura aurie se contopesc. Textele laterale dispar într-un decupaj pătrat central.
- B: câștig mic de dimensiune față de A; textura densă și logo-urile mici rămân. Raportul pătrat singur nu demonstrează eliminarea blurului.
- C: emblema ocupă mai mult din cadru; conturul exterior, literele Ci și geanta sunt mai ușor de distins. Dispar elementele secundare prea mici. Textura internă rămâne fină, nu este convertită într-un simbol plat.

Concluzie vizuală locală: C este candidatul mai lizibil; B este controlul esențial pentru ipoteza cadrului pătrat. Nu există un scor numeric de „claritate” sau o garanție de rezultat WhatsApp.

Galeria prezintă trei redimensionări separate: Lanczos3 la 90 px, Cubic la 90 px și 180 px afișat la 90 CSS px pentru densitate dublă. Ele nu reproduc algoritmul proprietar WhatsApp. Nu folosim măriri nearest-neighbour pentru a face o variantă să pară mai bună sau mai rea.

## Livrare, alternative și cache

Investigația inițială a răspunsului public al paginii principale a găsit o singură imagine OG, metadate corecte 1200 × 630 / image/png, Twitter image identică și fără redirect al imaginii. Fișierul primit este identic cu PNG-ul din repository. CDN-ul este GitHub Pages/Varnish, cu `Cache-Control: max-age=600` și `Vary: Accept-Encoding`; nu am găsit o variantă de imagine micșorată pe server.

Linkul de test din OG-QUALITY-001 avea parametru distinct, dar `og:url` și canonical indicau tot pagina principală. Acest lucru nu demonstrează un cache vechi, însă nu asigura izolarea identității paginii.

Acum A/B/C au căi de pagină distincte, propriul canonical și `og:url`, plus URL-uri de imagine distincte și versionate. Fiecare declară o singură imagine, cu `secure_url`, `type`, dimensiuni, Twitter image și `image_src` concordante. Titlul OG și descrierea sunt identice între variante. Paginile sunt `noindex, nofollow`, fără legături din navigația publică. Nu există redirect JS sau imagini alternative care să suprascrie varianta.

## Control TikTok

Pagina principală TikTok, solicitată cu User-Agent WhatsApp, declară `poster-square.png` ca imagine OG și Twitter. Aceasta este o verificare de structură și livrare, nu o comparație în client cu linkul TikTok văzut de utilizator. Nu generalizăm rezultatul la toate linkurile video TikTok. Datele exacte ale răspunsului de control sunt salvate de verificarea live.

## Verificare reproductibilă

- `node og-quality-002/build.mjs` reconstruiește variantele și paginile fără modificarea OG-ului oficial.
- După publicare, `node og-quality-002/inspect-live.mjs` verifică pagina oficială cu șase User-Agent-uri și fiecare test cu WhatsApp Web, Facebook și X. Salvează statusuri, lanțuri de redirect, metadate din HTML-ul inițial, Content-Type, dimensiuni, bytes și SHA-256 în `live-evidence.json`.
- `manifest.json` conține hash-urile și dimensiunile așteptate. `live-evidence.json` conține rezultatele publice, nu doar valori locale.

## Test manual necesar

Lipește separat linkurile A/B/C în aceeași conversație WhatsApp, cu același zoom și același client. Așteaptă preview-ul fiecăruia; nu este necesară trimiterea mesajului pentru generarea preview-ului. Compară conturul, recunoașterea emblemei, lizibilitatea detaliilor și dimensiunea cardului. Păstrează capturi cu toate trei. Repetă separat în Facebook/X dacă sunt disponibile.

Varianta oficială se schimbă numai după alegerea utilizatorului.

Referință: [Meta — WhatsApp link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/) recomandă imagine sub 600 KB, cel puțin 300 px lățime și raport cel mult 4:1; nu garantează formatul final al cardului.

## Rezultatul verificării live — 13 decembrie 2026

Au trecut 6 verificări ale paginii oficiale și 9 verificări ale variantelor (WhatsApp/Facebook/X): HTTP 200, fără redirectări pentru paginile A/B/C sau imagini, Content-Type corect și SHA-256 identic cu fișierele publicate. Inclusiv cererile care acceptă AVIF/WebP primesc PNG-ul original. Metadatele provin din HTML-ul inițial. HTTP simplu al site-ului redirecționează 301 la HTTPS, comportament normal.

Controlul TikTok declară o imagine PNG pătrată de 928 × 928 px, 7.303 bytes. Este un exemplu de resursă mult mai simplă/mai mică, nu dovada că propriul său pipeline este identic cu al nostru.

Galeria a fost verificată vizual în browser la desktop și 390 px: miniaturi de exact 90 × 90 CSS px, imagini încărcate, fără overflow orizontal. Testarea efectivă a cardurilor în aplicațiile WhatsApp/Facebook/X rămâne manuală.
