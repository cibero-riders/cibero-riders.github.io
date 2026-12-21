# CibeRO Reach

Reach este zona internă pentru comunități, campanii, conținut, distribuție asistată și atribuire de lead-uri. Mesajul produsului este: **Tu dezvolți afacerea. Noi îți oferim infrastructura.**

## Arhitectură

- Rutele `app/reach/*` sunt protejate de layout-ul server-side: utilizatorul trebuie să aibă o sesiune Supabase validă, iar `admin_users` trebuie să conțină `role = 'admin'` și `is_active = true`.
- Operațiile din browser folosesc cheia publică Supabase. RLS repetă aceeași verificare prin `public.is_cibero_admin()`, deci simpla ocolire a interfeței nu permite accesul la date.
- Fișierele Reach sunt private în bucket-ul `reach-media`; nu se folosesc URL-uri publice pentru materiale interne.
- Nu sunt implementate publicări, scraping, mesaje nesolicitate sau automatizări de browser. `official_api` este doar un contract de extensie viitor.

## Migrare

Aplică în ordine migrările existente, apoi `supabase/migrations/026_cibero_reach.sql`, prin fluxul Supabase aprobat. Migrarea creează:

- `reach_communities`
- `reach_campaigns`
- `reach_content`
- `reach_distribution_jobs`
- `reach_tracking_events`
- `reach_audit_logs`

Aceasta este aditivă; nu modifică și nu șterge datele existente. Tabelele și storage-ul au RLS activat. `reach_tracking_events` nu admite PII: folosește un identificator extern pseudonimizat numai dacă este absolut necesar.

## Configurare

Variabile necesare în runtime-ul Next (nu în client):

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=            # numai pentru operații server-side viitoare
BRAVE_SEARCH_API_KEY=           # numai runtime SSR; Brave Discovery rămâne dry-run fără ea
OPENAI_API_KEY=                 # numai runtime SSR; integrarea AI nu este apelată implicit
OPENAI_MODEL=                   # model explicit aprobat pentru clasificare ulterioară
```

Nu expune chei service-role, token-uri de platformă, webhook secrets sau chei OpenAI prin `NEXT_PUBLIC_*`. Viitoarele conectori se izolează în endpoint-uri server-side, cu secrete distincte și rotație.

## Lead attribution / CIBERO Manager

CIBERO Manager rămâne sistem separat. Recomandarea este un endpoint HTTPS server-to-server semnat (HMAC cu timestamp și nonce), cu allowlist de IP/identitate de serviciu, care acceptă strict: `campaign_id`, `community_id`, `channel`, UTM-uri, tipul conversiei și un `external_lead_reference` pseudonimizat. Endpoint-ul validează schema, previne replay-ul, înregistrează audit și nu acceptă date personale fără acord și bază legală.

## Hosting important

GitHub Pages poate publica doar fișiere statice și nu poate aplica verificarea server-side/cookie refresh necesară pentru `/reach`. Pagina publică actuală rămâne pe GitHub Pages; Reach trebuie publicat într-un runtime Next.js cu SSR (de exemplu infrastructura CibeRO) pe un subdomeniu privat precum `reach.cibero.delivery`, cu redirect sau reverse proxy pentru `/reach` dacă este necesar. Nu faceți deploy înainte de configurarea acestuia.

## Phase 2 — Community Discovery Engine

`/api/reach/discovery` este un Route Handler dinamic, protejat prin aceeași verificare server-side `admin_users.role = 'admin' AND is_active`. Acesta este singurul loc care poate citi `BRAVE_SEARCH_API_KEY`. Dacă lipsește cheia sau este selectat **Dry-run**, nu se transmite nicio cerere către Brave și interfața explică de ce nu există rezultate.

Conectorul transformă categorii, orașe din setul CibeRO existent (`assets/romania-map-data.js`), platforme și cuvinte-cheie într-o interogare Brave. Stochează exclusiv metadate ale rezultatelor publice (titlu, URL, descriere limitată, scor și proveniență); nu colectează date despre membri și nu accesează comunități private. Consultați și respectați termenii Brave privind păstrarea/caching-ul rezultatelor înainte de activarea în producție.

Limitele implicite sunt 5 căutări/oră per administrator și 20/zi pentru toată echipa. Căutările sunt oprite automat la limită, au timeout de 7 secunde și nu au retry automat pentru a evita dublarea consumului. `reach_discovery_searches` păstrează consumul, erorile, parametrizarea și dry-run; `reach_discovery_results` păstrează preview-urile. Ajustarea limitelor necesită revizuire de cost și schimbare de cod.

Scoring-ul este transparent: relevanță 40%, audiență 30%, activitate 30%. Necunoscutele nu sunt completate cu estimări; nivelul de încredere este proporția componentelor cunoscute. 75–100 este high, 50–74 medium și sub 50 low. Scorul nu acordă niciodată permisiunea de promovare: importurile automate sunt `discovered`, iar permisiunea este `NULL` până la confirmarea umană.

Integrarea OpenAI este pregătită ca un contract server-only cu validare strictă a categoriei, scorului și câmpurilor text. Nu există încă un apel automat către OpenAI și nicio clasificare AI nu poate schimba `promotion_permission` sau aproba distribuirea.

## Aplicare într-un mediu de test

1. Creează un proiect Supabase de test separat; nu folosi Production.
2. Aplică migrările `001`–`025`, apoi `026_cibero_reach.sql` și `027_reach_discovery_and_audit.sql`, în această ordine.
3. Creează utilizatori de test în Supabase Auth, apoi o singură apartenență activă pentru administrator:

```sql
insert into public.admin_users (user_id, display_name, role, is_active)
values ('<AUTH_USER_UUID>', 'Reach test admin', 'admin', true);
```

4. Configurează variabilele numai în runtime-ul SSR/Preview. Pentru testele funcționale, lasă `BRAVE_SEARCH_API_KEY` goală și utilizează Dry-run.
5. Verifică în SQL Editor că `reach-media` este privat (`select id, public from storage.buckets where id = 'reach-media';`) și că migrările au RLS activ.

## Matrice de test de acces

Efectuează testele de mai jos cu trei conturi diferite și consemnează rezultatul înainte de producție:

| Identitate | `/reach` | tabele Reach / `reach-media` |
| --- | --- | --- |
| Anonim | redirect la login / 401 pentru API | fără `select`, `insert`, URL semnat sau listare |
| Autentificat fără rol admin | redirect/403 | RLS blochează toate operațiile |
| Admin inactiv | redirect/403 | RLS blochează toate operațiile |
| Admin activ | acces | CRUD, discovery history și obiecte din bucket privat permise |

În SQL Editor sau test runner, folosește `set local role authenticated` împreună cu un JWT de test pentru fiecare utilizator; nu testa RLS folosind service-role, deoarece acesta ocolește politicile. Verifică auditul după un insert/update/delete:

```sql
select occurred_at, actor_id, action, entity_type, entity_id
from public.reach_audit_logs order by occurred_at desc limit 20;
```

## Vercel Preview / SSR

Vercel Preview este configurat pentru acest branch și deploymenturile Preview sunt raportate ca reușite. Nu schimbați conexiunea de DB fără a verifica în Vercel că `NEXT_PUBLIC_SUPABASE_URL` este referința proiectului `cibero-preview`, nu `cibero-application`. Nu conectați `cibero.delivery` și nu promovați în Production în această etapă.

## Phase 3 — Intelligence & Content Engine

Migrarea `028_reach_intelligence_controls.sql` adaugă Brand Knowledge aprobat și jurnalul minimal de generații AI. Este disponibilă în Preview. Serviciul central `lib/reach/ai.ts` validează strict inputul și extrage REST Responses API din blocurile `output[].content[]`; conținutul extern este tratat exclusiv ca date neîncrezătoare. AI Workspace funcționează implicit numai cu serviciul simulat, iar fiecare rezultat rămâne draft editabil pentru aprobare umană. Migrarea locală `029_reach_ai_budget_controls.sql` pregătește rezervarea atomică a bugetului și nu se aplică fără aprobare explicită.

În urma revizuirii termenilor Brave, rezultatele Search API nu pot fi stocate fără drepturi explicite de stocare. Prin urmare, Discovery real este blocat indiferent de prezența cheii, nu persistă rezultate brute și nu furnizează date către AI. Activați-l numai după confirmarea contractuală a storage rights; atunci revizuiți retention-ul și obțineți aprobarea separată. [Brave Terms](https://api-dashboard.search.brave.com/app/documentation/general/terms-of-service)

## Roadmap

1. Aplică migrarea și configurează runtime-ul privat + autentificarea Supabase.
2. Completează CRUD pentru campanii, conținut și distribuții, cu audit la mutații.
3. Adaugă endpoint-ul semnat pentru atribuire CIBERO Manager și teste de integrare.
4. Integrează numai API-uri oficiale Telegram, Meta, TikTok și YouTube; aprobarea umană rămâne obligatorie.
5. Adaugă conectori OpenAI/căutare server-side cu limite, logging și politici de retenție.
