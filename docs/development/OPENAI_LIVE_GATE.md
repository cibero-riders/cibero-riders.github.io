# OpenAI live: verificare înainte de activare

## REACH-LIVE-001 — pregătire pentru o primă cerere comercială

Înainte de activare, verifică în mod privat configurația, proveniența credențialelor, bugetul și starea rezervărilor. Rezultatele verificărilor sunt instantanee și se pot schimba.

Schimbarea propusă limitează estimarea conservatoare a unei cereri live la 20.000 microdolari înainte de crearea draftului și rezervare. Numărarea tokenilor are loc înaintea acestei verificări și trimite context către OpenAI; ea nu a fost apelată în acest task. Limita este aplicată numai de noul cod și nu poate garanta că furnizorul nu facturează peste estimare sau că un deployment vechi o respectă. Prețurile trebuie verificate din nou la activare. Testele folosesc exclusiv furnizor simulat.

**Ordine propusă, numai după aprobări specifice:**

1. Integrează schimbarea revizuită pe portalul unic și verifică exact commitul deploymentului. Păstrează blocarea financiară și live oprite în timpul pregătirii.
2. Verifică și rotește credențialele conform procedurii private aprobate, cu permisiuni minime. Verifică dependențele înainte de revocare și controlează accesul la deploymenturile vechi. Simplul redeploy sau schimbarea variabilelor nu revocă secretele din deploymenturi vechi. Aceste acțiuni nu au fost executate.
3. Confirmă că URL-ul public și cheia publică aparțin proiectului Preview autorizat și că secretul backend este emis de același proiect. Verifică efectiv variabilele deploymentului canonic, modelul fixat, maxim 1.000 tokeni output, ruta globală acceptată și protecția împotriva deploymenturilor vechi. Nu afișa valorile cheilor.
4. Recontrolează soldul și registrul: fără rezervări `reserved`/`unknown_cost`, cel puțin 0,02 USD disponibili și limite zilnice suficiente. Pregătește oprirea de urgență și confirmă că nu există generări în curs. O eroare sau o stare incertă oprește procedura.
5. După o aprobare explicită consolidată care specifică schimbările de configurare, activarea temporară, un singur apel cu buget estimat maxim 0,02 USD și absența reîncercărilor, activează strict fereastra de test și trimite o singură cerere. Verifică manual rezultatul, rezervarea, reconcilierea, tokenii și identificatorii de trasabilitate în spații private. Nu publica identificatorii sau conținutul sensibil.
6. Suspendă din nou rezervările și live după test; o cerere deja pornită poate continua. La timeout, refuz sau cost incert nu repeta și nu elibera rezervarea: păstreaz-o blocată până la verificarea independentă a costului.

**Brief propus pentru prima cerere:** „Scrie o postare în română pentru Facebook, adresată curierilor activi interesați să afle cum pot discuta cu CibeRO despre organizarea activității. Ton clar și prietenos; explică un beneficiu numai dacă este susținut de memoria de brand aprobată. Include un îndemn de a cere informații, fără link neconfirmat, venituri garantate sau promisiuni inventate. Oferă două direcții vizuale distincte.” Acceptare: text coerent și editabil, public și platformă potrivite, fără afirmații inventate, 2–5 direcții distincte, draft salvat și cost reconciliat.

Validarea interactivă comercială a modului simulat în portalul canonic rămâne neconfirmată; controlul financiar dezactivat împiedică această generare și nu trebuie ocolit.

OpenAI live rămâne dezactivat. Această pagină descrie o configurație propusă pentru o eventuală primă generare controlată, nu autorizează activarea ei.

## Request traceability and operator recovery

Migration 032 was applied and verified only in Preview on 2026-12-08; application to any other environment requires separate approval. The billable request uses the durable reservation UUID as `X-Client-Request-Id`; a private backend-only trace stores valid provider request and response IDs if received. Trace initialization is required before dispatch; failure after dispatch leaves the reservation blocked. No prompts, keys or generated content are stored in the trace.

For `reserved` or `unknown_cost`, stop additional attempts and keep the breaker blocked. An authorized operator can inspect the reservation and trace through a restricted administrative database session. Correlate the reservation UUID, timestamps, model, provider request ID or response ID with authoritative OpenAI records or support, including the client request ID for a timeout. Independently verify the attributable usage and cost before using the existing service-only recovery RPC with a permitted evidence reference. Record the evidence privately, without putting identifiers or account information in public reports. The RPC retains at least the original hold or previously observed overrun and cannot authenticate the evidence itself.

An identifier alone does not prove receipt, usage, zero cost or a successful response. The application uses `store:false`; a timed-out request may have no provider response ID and a response may not be retrievable. OpenAI support may be needed and a reliable attributable amount may not be available. In that case do not fabricate evidence or recover the reservation: keep it blocked and escalate. See [OpenAI request IDs](https://developers.openai.com/api/reference/overview#debugging-requests).

## Configurație propusă, numai după închiderea blocajelor

| Variabilă | Valoare sau condiție |
| --- | --- |
| `REACH_AI_FINANCIAL_BACKEND` | `enabled` în Preview |
| `REACH_AI_LIVE_ENABLED` | `false` până la aprobare explicită separată |
| `OPENAI_MODEL` | `gpt-5.4-mini-2026-03-17`; alte modele sunt respinse până la verificarea tarifelor și modificarea codului |
| `OPENAI_MAX_OUTPUT_TOKENS` | `1000` pentru o primă încercare propusă; un răspuns incomplet rămâne posibil |
| `OPENAI_REGIONAL_PROCESSING` | `false` numai dacă procesarea globală este acceptabilă și configurația proiectului o confirmă; `true` este blocat |
| `OPENAI_API_KEY` | Cheie server-side validă; niciodată în repository sau în browser |

Proiectul Supabase trebuie să fie Preview-ul autorizat, cu migrațiile necesare aplicate separat, RLS activ, adaptorul financiar configurat și limitele verificate. Limita actuală este 5 USD cumulativ. Nu modifica variabilele sau nu efectua generări în cadrul acestei verificări.

## Tarife, regiune și plafon

- [OpenAI confirmă](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens) că endpointul `POST /v1/responses/input_tokens` este gratuit și nu consumă cota normală de inferență. El primește însă contextul cererii și este apelat înainte de rezervarea financiară.
- [Tarifele modelului](https://developers.openai.com/api/docs/models/gpt-5.4-mini) trebuie reverificate înainte de activare. Rezervarea estimează inputul la tariful fără cache, outputul maxim și o marjă regională de 10%.
- Integrarea actuală trimite ambele cereri către hostname-ul global `api.openai.com`. Variabila `OPENAI_REGIONAL_PROCESSING` nu selectează o regiune; valoarea `true` este blocată. Pentru cerințe de rezidență sau procesare regională sunt necesare un endpoint regional confirmat pentru proiect și verificarea suportului pentru ambele operații. [OpenAI descrie selecția regională prin hostname](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform).
- **Poartă înainte de activare:** migrarea locală 031 pregătește o corecție atomică, partajată între instanțe, care blochează noi rezervări cât timp există una în curs sau cu cost necunoscut. Migration 031 was applied and verified only in Preview on 2026-12-08; live mode refuses requests if the status function is missing.
- Recuperarea este exclusiv prin RPC backend `service_role`, necesită o referință de consum verificabil și păstrează un audit. Baza de date **nu verifică autenticitatea** referinței sau a costului la OpenAI: backend-ul și operatorul autorizat trebuie să verifice independent dovada înainte de apel. Nu există un endpoint public de recuperare. Contabilizarea recuperării nu coboară sub rezervarea inițială sau o depășire deja observată.
- Chiar și cu o astfel de protecție, o depășire deja facturată de furnizor nu poate fi anulată retroactiv de aplicație. [Ghidul OpenAI](https://developers.openai.com/cookbook/articles/per_run_spending_controller_responses_api) descrie blocarea la depășire și păstrarea rezervărilor cu cost necunoscut; limita aplicației nu garantează factura finală.

Until the evidence verification procedure and separate live approval are complete, do not enable live mode și nu interpreta afișarea „live” ca aprobare pentru un apel plătit.
