# Website Experience & Visual Refinement — 13 decembrie 2026

## Livrare

| Task | Rezultat | Publicare |
| --- | --- | --- |
| 01 | Homepage: Colaborează + handshake SVG, destinație Manager păstrată; CTA Sub-flote auriu | Oficial |
| 02 | Ghid prima vizită, 3 opțiuni, închidere liberă, localStorage, RO/EN | Oficial, doar homepage |
| 03 | Player TikTok oficial, încărcare la interacțiune, autoplay dezactivat, link extern de rezervă | Doar /tiktok-video-preview/ |
| 04 | Pe scurt / În detaliu, In brief / In detail în componentele active | Oficial + calendar preview |
| 05 | Fundal Midday predominant mov-albăstrui; vișiniu complementar în suprafețe | Oficial |
| 06 | Ghid comun pentru ambele hub-uri, al treilea criteriu de contact, confirmare inițială și limită zilnică | Oficial + preview |
| 07 | Calendar 2.1: densitate, infografic, filtre sub grilă, luni centrate, stări distincte, înălțime corectă | Doar preview |
| 08 | Antet compact pe mobil/tabletă, controale vizibile, fără status pe mobil, Ci în hub | Oficial |
| 09 | 5% Decontare: auriu cu text închis în Midday; Day/Night neatinse | Ambele hub-uri |
| 10 | Verificare vizuală, funcțională, teste și CI | Efectuat |

Ajustarea anterioară întreruptă este finalizată: dialogul Taxe și Venituri nu mai are titlu, iar paragraful handwriting este centrat. Butonul păstrează fontul normal.

## URL-uri

- https://cibero.delivery/
- https://cibero.delivery/tiktok-video-preview/
- https://cibero.delivery/hub-calendar-preview/#plati
- https://cibero.delivery/hub/
- https://cibero.delivery/subfleethub/
- https://cibero.delivery/taxe-si-venituri/

## Persistență

- Homepage: cheia `cibero-welcome-v1` salvează selecția sau închiderea; nu reapare la refresh sau la vizite ulterioare. Linkurile directe către un tab nu sunt interceptate.
- Hub-uri: `cibero-hub-guide-v1` memorează ziua și confirmarea în localStorage, comun ambelor hub-uri. `cibero-hub-guide-session-v1` împiedică reapariția într-un tab deja vizitat, inclusiv după miezul nopții și refresh. Ziua se calculează în Europe/Bucharest. Nu există polling sau cereri backend.
- Un tab restaurat/duplicat de browser poate păstra sessionStorage, fiind tratat ca aceeași sesiune. O sesiune nouă într-o zi ulterioară poate afișa varianta fără checkbox.

## Validare

- Browser public: homepage/hub principal la 320, 360, 390, 430, 768 și 1440 px; controale fără overflow orizontal. Verificare vizuală suplimentară la 768 px după corectarea navigației compacte.
- Subfleet Hub: verificare mobilă 390 px, fără ghid repetat după confirmarea în celălalt hub; controalele rămân pe pozițiile anterioare.
- RO/EN: CTA, ghid, pagină de venituri și calendar. Day/Midday/Night: schimbare funcțională și stiluri decontare verificate.
- Ghid homepage: alegerea Curier activează tab-ul fără dialog intermediar; refresh-ul nu repetă ghidul.
- Ghid hub: checkbox și buton dezactivat la prima afișare; confirmare; navigarea la celălalt hub nu repetă mesajul.
- Calendar: desktop 1280×900, mobil 320 px; deschidere/închidere dialog zi; Pe scurt/În detaliu; expandare ciclu; filtrare Wolt; trecere decembrie–ianuarie. Wolt 11 decembrie: perioadă 1–7 decembrie verificată în UI.
- Înălțimea iframe-ului se măsoară din conținutul main, nu din viewport-ul care ar putea întreține spațiul gol. Documentul iframe este și el versionat pentru invalidarea cache-ului.
- TikTok: niciun iframe înainte de apăsare; player oficial cu autoplay=0; proporții verticale și fallback accesibil pe mobil. TikTok afișează propria solicitare de cookie-uri, care poate ocupa mult spațiu. Homepage-ul oficial păstrează YouTube.
- Teste trecute: `calendar-preview-model.test.cjs` (1461 zile și limite perioade), `earnings-preview.test.cjs` (0/40/168h, valori negative, prag PFA), `hub-guide-frequency.test.cjs` (limită comună zilnică, miezul nopții, ora de vară/iarnă București).
- `node --check` pentru JS modificat și `git diff --check`: trecute. CI GitHub execută typecheck și build; execuțiile pentru modificările vizuale au trecut. Nu există script lint în proiect.

## Commit-uri

- b35ccf2 — CTA-uri și dialog venituri
- fbc1c0b — ghid homepage, TikTok preview, terminologie, paletă
- 8839db6 — calendar 2.1, ghid comun hub, antete și contrast
- 85834bf, 7711661, 37e17f3 — corecții responsive și cache din verificarea vizuală
- fd7d1a2 — versionare document iframe

Calendarul și alternativa TikTok nu au devenit funcționalități oficiale; rămân disponibile pentru evaluare.

Referință integrare TikTok: https://developers.tiktok.com/docs/en/embed-player
