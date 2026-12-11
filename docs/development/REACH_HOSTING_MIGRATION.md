# Plan de migrare hosting — CibeRO Reach

**Stare:** analiză și planificare. Nu s-au schimbat DNS, Production, `main`, GitHub Pages sau hostingul public.

## Obiectiv

Adresa oficială a panoului este `https://cibero.delivery/reach/`, iar toate subrutele Reach trebuie să rămână pe același domeniu. Site-ul public existent și rutele legacy trebuie să rămână accesibile la URL-urile actuale.

## Constatări verificate

- Domeniul public este configurat în repository pentru GitHub Pages.
- Aplicația este Next.js cu `trailingSlash: true`; astfel `/reach/` este forma canonică dorită.
- Reach are rute dinamice protejate server-side și un Route Handler. Acestea nu pot fi servite de GitHub Pages ca aplicație statică.
- `public/` are în prezent 142 resurse, inclusiv pagini legacy. Configurația Next păstrează rutele de directoare legacy prin rewrites.
- Preview Vercel pentru branch-ul Reach există deja.
- Reach folosește Supabase SSR cu cookie-uri și marcarea dinamică a layoutului protejat.
- Nu există administrator Reach activ în Preview; validarea practică a autentificării și a RLS este încă blocată.

## Decizie recomandată

Migrare completă a întregului domeniu `cibero.delivery` într-un **singur proiect Vercel**, cu aplicația Next existentă ca origine unică pentru:

- pagina publică și paginile juridice;
- toate resursele și URL-urile legacy din `public/`;
- `/reach/`, subrutele Reach și `/api/reach/*`.

Aceasta este singura variantă care păstrează aceeași origine pentru site și autentificare, evită proxy-uri suplimentare și permite SSR pentru Reach.

## Alternative evaluate

| Variantă | Fezabilitate | Avantaj | Risc / limitare | Verdict |
| --- | --- | --- | --- | --- |
| Migrare completă către Vercel | Da | Un singur domeniu, SSR/API, Preview-uri și rollback de deployment | Necesită plan Vercel comercial și cutover DNS controlat | Recomandată |
| Reverse proxy pe `/reach/*` către Vercel, cu publicul rămas în GitHub Pages | Da, numai cu un serviciu extern (de exemplu Worker sau gateway) | Nu mută imediat publicul | DNS nu face routing pe path; trebuie proxy pentru cookie-uri, cache, SSL și erori | Nerecomandată |
| Redirect din GitHub Pages spre alt host | Da | Simplu | URL-ul nu mai este `cibero.delivery/reach/` | Nu îndeplinește obiectivul |
| Proiect Vercel separat doar pentru Reach, atașat la path | Nu direct | Separare logică | Vercel asociază domenii proiectelor, nu un path din domeniu; ar necesita tot proxy | Nerecomandată |

## Compatibilitate care trebuie păstrată

### Public și legacy

1. Păstrează `trailingSlash: true`, rewrites pentru directoarele legacy și toate fișierele din `public/`.
2. Testează pagina principală, paginile juridice, URL-urile active și fiecare rută din `ROUTE_STATUS.md` după deployul Vercel.
3. Nu șterge și nu muta resurse legacy în cadrul migrării de hosting.
4. Verifică asseturile relative, formularele de upload și linkurile externe atât pe mobil, cât și desktop.

### Formulare și integrări

- Linkurile publice către sistemul extern de înscriere nu depind de GitHub Pages și trebuie verificate ca linkuri.
- Unele formulare legacy statice comunică direct cu integrarea curentă de producție. Din această cauză, un Preview Vercel nu le izolează automat doar prin variabile de mediu.
- Înainte de testarea prin trimitere, decide una dintre opțiuni: păstrezi explicit comportamentul existent numai pentru Production sau refactorizezi formularele către endpoint-uri Next configurate pe medii. Nu trimite date reale în test.

### Supabase Auth și Reach

- Reach trebuie să rămână dinamic; nu activa caching/ISR pentru rutele autentificate.
- Înainte de Production, adaugă mecanismul Next 16 recomandat de Supabase pentru refresh-ul cookie-urilor de sesiune (`proxy.ts`) și testează expirarea/reîmprospătarea sesiunii.
- Pentru fluxuri viitoare OAuth, magic link sau resetare parolă, adaugă explicit URL-ul Production și URL-urile Preview autorizate în allow-listul Supabase Auth. Fluxul actual cu parolă trebuie totuși testat după cutover.
- Preview folosește exclusiv datele de test; Production folosește exclusiv proiectul și credențialele Production. Nu copia chei între medii și nu folosi chei privilegiate în browser.

## SEO, cookie-uri și certificate

- Menține URL-urile și slash-ul final. Evită redirecturile de pagină în timpul cutoverului; folosește doar un redirect permanent între apex și `www` după alegerea hostului canonic.
- Alege `https://cibero.delivery` drept host canonic și configurează `www` ca redirect către acesta, dacă `www` este păstrat.
- Verifică canonical, robots, sitemap, Open Graph, statusurile HTTP și absența mixed content înainte de tăierea DNS.
- Vercel emite certificatul SSL după verificarea DNS; verifică emiterea înainte de declararea migrării ca finalizată.
- Cookie-urile Supabase trebuie validate pe hostul final, cu `Secure`, `SameSite` și Path compatibile. Nu pune cookie-uri de sesiune în cache-ul unui proxy/CDN.

## Costuri și condiții

- Vercel Hobby este destinat numai utilizării personale/necomerciale. CibeRO este activitate comercială, deci necesită plan Vercel Pro sau Enterprise.
- Planul ales trebuie monitorizat pentru transfer, funcții, optimizare imagini și orice cost suplimentar. Stabilește limite de cheltuieli înainte de Production.
- GitHub Pages poate rămâne fallback static în perioada de tranziție, dar nu poate găzdui SSR/API pentru Reach.

Surse oficiale: [Vercel domains](https://vercel.com/docs/domains/set-up-custom-domain), [Vercel environments](https://vercel.com/docs/environment-variables), [Vercel terms](https://vercel.com/legal/terms), [GitHub Pages domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), [Supabase SSR](https://supabase.com/docs/guides/auth/server-side).

## Plan de execuție propus

### Faza 0 — aprobări și inventar

1. Aprobă folosirea planului comercial Vercel și numește proprietarii pentru DNS, Vercel și Supabase.
2. Exportă zona DNS actuală și salvează, în afara repository-ului public, toate recordurile, TTL-urile și configurarea GitHub Pages.
3. Inventariază URL-urile active, rutele legacy, formularele și comportamentul lor curent. Marchează separat testele care pot scrie date.
4. Creează o fereastră de schimbare, un responsabil de rollback și un canal de incident.

### Faza 1 — pregătire Vercel fără trafic public

1. Folosește proiectul Vercel existent, conectat la repository.
2. Confirmă că ramura Production este `main`; toate celelalte branch-uri rămân Preview.
3. În **Settings → Environment Variables**, configurează separat valorile pentru Preview și Production. Nu publica valori sau exporturi ale acestora.
4. Preview trebuie să indice doar către Supabase Preview; Production doar către Supabase Production.
5. Pentru orice credențial server-side, setează variabila ca sensibilă și nu o prefixa cu `NEXT_PUBLIC_`.
6. În **Settings → Domains**, adaugă domeniul ca verificare, dar nu schimba încă recordurile care trimit trafic. Dacă Vercel cere un TXT de verificare, tratează-l ca schimbare DNS separată, aprobată explicit.

### Faza 2 — validare pre-cutover

1. Creează un deployment candidate al commitului aprobat pentru `main`, fără a-l asocia domeniului public.
2. Rulează `npm run typecheck`, `npm run build` și verificări HTTP pe rutele active, Reach și rutele legacy.
3. Testează explicit: pagină publică, juridic, assets, formulare read-only, linkuri externe, `/reach/login/`, acces anonim, utilizator fără rol și administrator activ.
4. Confirmă că rutele autentificate nu sunt cache-uite și că logout/login/refresh de sesiune funcționează.
5. Reconfirmă că Preview nu a accesat baza Production și că formularele legacy nu au scris date de test în Production.

### Faza 3 — cutover DNS aprobat

1. Reduce TTL-ul recordurilor relevante înainte de fereastra de schimbare, conform politicii registrarului.
2. În Vercel, verifică recordurile exacte prin `vercel domains inspect cibero.delivery`; nu presupune valori din documentație.
3. La providerul DNS, înlocuiește numai recordul apex indicat de Vercel și configurează `www` exact cum cere Vercel. Nu modifica MX, TXT, CAA sau alte recorduri nelegate de web.
4. Așteaptă verificarea domeniului, apoi confirmă certificatul prin `vercel certs ls` sau dashboard.
5. Testează HTTP/HTTPS, apex, `www`, `/reach/`, subrutele Reach, formularele și rutele legacy de pe rețele diferite.
6. Numai după validare stabilă, oprește publicarea GitHub Pages pentru domeniu; păstrează ultimul deployment și configurația drept fallback.

### Faza 4 — rollback

- **Defect de aplicație:** folosește rollback/promotion Vercel către ultimul deployment sănătos.
- **Defect de domeniu sau platformă:** restaurează recordurile DNS salvate pentru GitHub Pages și așteaptă propagarea TTL-ului.
- Nu modifica schema Supabase ca parte din rollback-ul de hosting.
- După incident, oprește auto-asocierea domeniului până la analiza cauzei.

## Comenzi de verificare pentru ziua migrării

Rulează numai după aprobare și după autentificare Vercel; nu includ secrete:

```powershell
npx.cmd vercel domains inspect cibero.delivery
npx.cmd vercel certs ls
npx.cmd vercel curl /
npx.cmd vercel curl /reach/
npx.cmd vercel logs --environment production --since 30m
```

Pentru rollback, execută numai cu aprobare explicită:

```powershell
npx.cmd vercel rollback
npx.cmd vercel rollback status
```

## Decizii care necesită aprobarea utilizatorului

1. Alegerea planului Vercel comercial și bugetul maxim.
2. Momentul cutoverului DNS și responsabilul de rollback.
3. Păstrarea formularelor legacy cu integrarea curentă sau refactorizarea lor pentru izolare Preview/Production.
4. Activarea mecanismului Supabase de refresh al sesiunii înainte de Production.
