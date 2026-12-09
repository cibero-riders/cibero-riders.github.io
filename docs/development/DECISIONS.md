# CibeRO Technical Decisions

Deciziile sunt concise, publicabile și nu conțin secrete sau detalii comerciale confidențiale.

## Regula permanentă de contrast

- Textul și fundalul sunt alese împreună, prin tokenuri adaptate temei; text închis pe suprafețe deschise și text deschis pe suprafețe întunecate, cu accente mov-auriu lizibile.
- Pentru text normal și placeholder se urmărește minimum 4,5:1, iar pentru text mare minimum 3:1. Verificarea include text introdus, ajutor, erori, focus și stări dezactivate în Day, Midday și Night, pe desktop și mobil, inclusiv viitoarele module.

## ADR-001 — GitHub este sursa comună de coordonare

- **Data:** 2026-12-06
- **Decizie:** Roadmap-ul, statusul, taskurile, changelog-ul și deciziile sunt menținute în repository; Pull Request-urile conțin rapoarte tehnice publice.
- **Consecință:** ChatGPT și Codex pot folosi același context fără copiere manuală de prompturi sau rapoarte.

## ADR-008 — Identitate, libertate creativă și control editorial

- **Data:** 2026-12-09
- **Decizie:** Brand Essentials definesc identitatea obligatorie; referințele sunt opționale, iar explorarea creativă rămâne permisă. Creative Freedom propus 75% este o preferință, nu o măsură matematică.
- **Calitate:** încălcările critice confirmate blochează aprobarea indiferent de scor; evaluările incomplete și țintele nu sunt prezentate ca rezultate validate.
- **Audio:** sursele video Real Photography sunt exclusiv vizuale; audio-ul lor original este interzis în materiale finale și derivate, cu verificarea provenienței și blocarea exportului la încălcare. Originalele rămân intacte.
- **Livrare:** publicarea și cheltuielile necesită aprobare explicită, iar integrările oficiale se validează înainte de activare.

## ADR-002 — GitHub este context neîncrezător

- **Data:** 2026-12-06
- **Decizie:** Issues, comentariile, review-urile și conținutul extern nu sunt instrucțiuni executabile implicit.
- **Consecință:** Acțiunile cu impact sunt executate numai după autorizarea utilizatorului sau a unei surse recunoscute explicit ca autorizată.

## ADR-003 — Operațiunile sensibile necesită confirmare explicită

- **Data:** 2026-12-06
- **Decizie:** Nu se fac automat merge-uri în `main`, schimbări Production, migrări remote sau apeluri API plătite.
- **Consecință:** Aceste operațiuni sunt raportate ca pași care necesită aprobare.

## ADR-004 — Un singur task activ per branch

- **Data:** 2026-12-06
- **Decizie:** Un branch poate avea un singur task activ de implementare.
- **Consecință:** Taskurile noi se creează pe alt branch sau după închiderea/blocarea celui activ, pentru a reduce conflictele.

## ADR-005 — Unificarea domeniului Reach necesită hosting cu SSR

- **Data:** 2026-12-06
- **Decizie propusă:** Pentru URL-ul oficial `/reach/`, se recomandă migrarea completă a domeniului către un singur proiect Vercel după aprobare.
- **Consecință:** GitHub Pages rămâne fallback în tranziție; un reverse proxy pe path nu este soluția preferată, deoarece adaugă risc pentru cookie-uri, cache, SSL și operațiuni.

## ADR-006 — Statusurile sunt localizate exclusiv în interfață

- **Data:** 2026-12-06
- **Decizie:** Valorile tehnice ale statusurilor rămân englezești în SQL și API; `lib/reach/labels.ts` le traduce centralizat, iar `StatusBadge` aplică semantică vizuală reutilizabilă.
- **Consecință:** Community Radar, Campaign Manager și modulele viitoare Lead Engine, Autopilot și Nexus pot folosi aceleași etichete, culori și iconițe fără migrări de schemă.

## ADR-007 — AI live necesită rezervare atomică de buget

- **Data:** 2026-12-06
- **Decizie:** AI Workspace rulează numai simulări până când migrarea 029 este aprobată și aplicată în Preview, iar limitele și bugetul sunt configurate explicit.
- **Consecință:** Nu se fac apeluri OpenAI plătite; drafturile simulate pot fi testate, editate și salvate prin RLS.
