# OpenAI live: verificare înainte de activare

OpenAI live rămâne dezactivat. Această pagină descrie o configurație propusă pentru o eventuală primă generare controlată, nu autorizează activarea ei.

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
- **Blocaj de siguranță:** o rezervare cu `unknown_cost` păstrează estimarea, dar implementarea SQL existentă nu blochează toate rezervările viitoare. Când costul real depășește estimarea sau rămâne necunoscut, totalul real poate fi mai mare decât totalul din registru. Este necesară o corecție atomică, partajată între instanțe, care oprește cererile următoare și permite reconciliere controlată. O eventuală modificare remote necesită aprobare separată.
- Chiar și cu o astfel de protecție, o depășire deja facturată de furnizor nu poate fi anulată retroactiv de aplicație. [Ghidul OpenAI](https://developers.openai.com/cookbook/articles/per_run_spending_controller_responses_api) descrie blocarea la depășire și păstrarea rezervărilor cu cost necunoscut; limita aplicației nu garantează factura finală.

Până la rezolvarea și validarea blocajului, nu activa modul live și nu interpreta afișarea „live” ca aprobare pentru un apel plătit.
