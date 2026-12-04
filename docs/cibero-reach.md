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
```

Nu expune chei service-role, token-uri de platformă, webhook secrets sau chei OpenAI prin `NEXT_PUBLIC_*`. Viitoarele conectori se izolează în endpoint-uri server-side, cu secrete distincte și rotație.

## Lead attribution / CIBERO Manager

CIBERO Manager rămâne sistem separat. Recomandarea este un endpoint HTTPS server-to-server semnat (HMAC cu timestamp și nonce), cu allowlist de IP/identitate de serviciu, care acceptă strict: `campaign_id`, `community_id`, `channel`, UTM-uri, tipul conversiei și un `external_lead_reference` pseudonimizat. Endpoint-ul validează schema, previne replay-ul, înregistrează audit și nu acceptă date personale fără acord și bază legală.

## Hosting important

GitHub Pages poate publica doar fișiere statice și nu poate aplica verificarea server-side/cookie refresh necesară pentru `/reach`. Pagina publică actuală rămâne pe GitHub Pages; Reach trebuie publicat într-un runtime Next.js cu SSR (de exemplu infrastructura CibeRO) pe un subdomeniu privat precum `reach.cibero.delivery`, cu redirect sau reverse proxy pentru `/reach` dacă este necesar. Nu faceți deploy înainte de configurarea acestuia.

## Roadmap

1. Aplică migrarea și configurează runtime-ul privat + autentificarea Supabase.
2. Completează CRUD pentru campanii, conținut și distribuții, cu audit la mutații.
3. Adaugă endpoint-ul semnat pentru atribuire CIBERO Manager și teste de integrare.
4. Integrează numai API-uri oficiale Telegram, Meta, TikTok și YouTube; aprobarea umană rămâne obligatorie.
5. Adaugă conectori OpenAI/căutare server-side cu limite, logging și politici de retenție.
