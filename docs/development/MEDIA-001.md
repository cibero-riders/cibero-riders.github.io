# MEDIA-001 — progres parțial, nu este gata de activare

Pe baza documentației Runway consultate la 2026-12-09: `gpt_image_2_6_flare`, PNG 1K, folosește tarife în credite per imagine în funcție de calitate și format; fiecare referință adaugă un credit pentru fiecare rezultat. Exemplu: trei imagini 4:5 medium fără referințe = 18 credite; cu o referință = 21 credite. Surse: https://docs.dev.runwayml.com/guides/pricing/ și https://docs.dev.runwayml.com/assets/inputs/. Formatele 1088:1920 și 1920:1088 sunt apropiate de 9:16 și 16:9, dar necesită decupare explicită pentru raport exact.

Implementat izolat: validarea opțiunilor, calculul în credite, adaptorul Runway cu dependență fetch injectabilă (dezactivat implicit, fără rută conectată) și un contract de orchestrare cu test dubluri / rezervare eșuată / cost necunoscut simulat. Nicio cerere către furnizor nu a fost făcută. Plafonul de 200 este doar o constantă informativă, NU este încă aplicat într-un registru persistent și nu autorizează cheltuieli.

**Lipsesc și blochează livrarea:** implementarea efectivă a registrului financiar atomic în PostgreSQL și reconcilierea cu dovezi, integrarea endpointului autorizat, Storage privat cu verificarea conținutului și recuperarea sigură, galeria și exportul cu decupare, referințele și editarea, testele Supabase izolate și dovezile vizuale. Contractele simulate nu sunt validare end-to-end și nu constituie protecții de producție. Nu activați furnizorul și nu integrați această ramură ca soluție completă. Orice migrare și activare financiară necesită aprobare separată.

## Creative Intelligence v1.0 — implementare parțială

Au fost pregătite cinci preseturi versionate, recomandarea deterministă și planuri de prompturi pentru compoziții, concepte și stiluri; testele sunt izolate și nu trimit cereri externe. Modulul este un compilator pur și nu este conectat la endpoint sau interfață. Nu există încă salvare a presetului, promptului și configurației per job, previzualizare, estimare agregată ori confirmarea lotului.

Un apel Runway `text_to_image` cu `outputCount` are un singur prompt pentru întreg lotul. Planurile cu prompturi diferite necesită o implementare ulterioară care să păstreze confirmarea unică, să rezerve costul întreg, să prevină duplicarea fiecărei operațiuni și să trateze rezultatele parțiale. Nu trebuie prezentate ca disponibile până când nu sunt integrate și validate în circuitul financiar persistent. MEDIA-UI-001 urmează după MEDIA-001.
