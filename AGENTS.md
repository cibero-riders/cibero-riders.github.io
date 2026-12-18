<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# CibeRO Project Rules

- Site-ul public curent este GitHub Pages, publicat din `main`. Nu utiliza Vercel pentru preview, deploy sau validare decât dacă utilizatorul solicită explicit o migrare la Vercel.
- Înainte de orice schimbare, pornește din ultimul `main` disponibil.
- Fluxul standard este economic: grupează ajustările mici care țin de aceeași zonă, creează commit și fă push direct pe `main`. Nu crea Pull Request și nu cere confirmare manuală pentru publicarea unui task obișnuit.
- Folosește branch și Pull Request numai dacă utilizatorul le cere explicit sau dacă o schimbare cu risc ridicat are nevoie de izolare.
- Pentru modificări de CSS, HTML static sau conținut, fă verificări țintite și `git diff --check`; rulează `npm run typecheck` și `npm run build` doar dacă utilizatorul le cere sau modificarea afectează cod TypeScript/Next.js, configurația, dependențele, autentificarea ori baza de date.
- Pentru schimbări funcționale ample, verifică atât desktop cât și mobile.
- Nu expune environment variables secrete.
- `SUPABASE_SECRET_KEY` și cheile service-role sunt exclusiv server-side.
- Variabilele `NEXT_PUBLIC_*` pot ajunge în browser și nu trebuie să conțină secrete.
- Modificările bazei de date trebuie realizate prin migrations versionate, nu prin schimbări ad-hoc în Production.
- Nu modifica schema Production direct fără instrucțiune explicită.
- Preserve existing public URLs unless the task explicitly requires changing them.
- Preserve existing visual design unless redesign is explicitly requested.
- Nu șterge assets sau cod legacy până nu confirmi că nu mai sunt utilizate.
- Dacă există un branch sau PR activ pentru aceeași zonă, verifică mai întâi dacă modificările lui au ajuns deja în `main`.

## Route lifecycle

- Toate rutele enumerate în secțiunea „Rute inactive” din `ROUTE_STATUS.md` sunt inactive/legacy. Statutul include copiile lor din `public/` și fișierele dedicate exclusiv acestor rute.
- Exclude aceste rute din modificările generale de design, antet, footer, teme, traduceri și conținut, cu excepția cazului în care utilizatorul cere explicit lucrul la una dintre ele.
- Păstrează URL-urile și codul existent; statutul inactiv nu autorizează ștergerea lor.
- Consultă `ROUTE_STATUS.md` înaintea unei modificări generale care atinge mai multe pagini.
## SEO publishing standards

- Pentru pagini noi sau schimbări de metadate/publicare, urmează [standardul SEO unic](docs/seo-standards.md). Reutilizează registrul `scripts/seo-pages.json`, generatoarele existente, `scripts/seo.cjs`, sitemap-ul și IndexNow; nu construi sisteme paralele.
- Declară explicit starea și tipul fiecărei pagini. Păstrează stările existente; `/resurse/` rămâne PRE-LAUNCH până la aprobare explicită. `noindex` nu înlocuiește protecția accesului.
- Folosește metadatele aprobate și conținut HTML util fără interacțiune. Nu inventa date, traduceri, sedii, programe, prețuri sau recenzii. Nu genera pagini locale fără diferențe reale de conținut.
- Rulează `npm run seo:check` și `npm run seo:test`; pentru o schimbare autorizată a URL-urilor/indexabilității, regenerează sitemap-ul cu `npm run seo:sitemap`. Erorile critice opresc publicarea; raportează avertismentele fără a le transforma automat în modificări editoriale.
- Nu adăuga PRE-LAUNCH automat în navigație și nu trimite notificări IndexNow suplimentare. Nu declara gate-ul Production activ înainte de configurarea și verificarea fluxului GitHub Pages descris în standard.
