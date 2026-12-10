

### CREATIVE-FLOW-001 — conținut editorial amplu

Lungimi inițiale: Micro 10–40, Scurt 40–100, Mediu 100–250, Lung 250–400, Long-form 400–800, Extended 800–1.500 de cuvinte și Custom. Rafinarea păstrează multiplicatorii 0,5×, 0,75×, 1×, 2×, 3×. Opțiunile avansate includ profunzime editorială și intensitate promoțională.

CR-002 — Libertate, responsabilitate și evoluție: metafore originale, reflecție, argumentare progresivă, conexiune umană, beneficii CibeRO integrate natural și închidere memorabilă, fără repetiții sau promovare agresivă. Referințele inspiră calitatea, nu copierea.

Masterul editorial este separat conceptual de adaptările individuale pe platforme; niciuna nu se generează automat. Starea actuală limitează conținutul cumulat la 6.000 caractere în editor, validare, API și salvare; 800–1.500 de cuvinte nu sunt garantate în acest spațiu. Înainte de cereri se verifică posibilitatea încadrării, tokenii și bugetul conservator; nu se trunchiază. Suportul complet necesită analizarea limitelor și compatibilității stocării și eventual migrare autorizată. Descrierile YouTube sunt limitate la 5.000 caractere: https://support.google.com/youtube/answer/12948449. Alte limite specifice trebuie verificate înainte de aplicare.

Checkpoint CREATIVE-FLOW: navigare Idee/Explorare, selecție de lungime și vibe, istoric existent și aprobare temporară pentru transfer; aprobarea nu este încă persistentă și nu creează draft editorial separat. Long-form și Custom sunt blocate până la extinderea sigură a stocării. Urmează persistența aprobării, masterul separat, rafinarea, adaptările și teste funcționale de interfață.

Checkpoint următor: aprobarea creează un snapshot distinct în reach_content, cu trasabilitate la generare; navigarea folosește istoricul local și rafinarea cere confirmare separată. Prima selecție produce numai text. Testele HTTP Supabase pentru autorizare și persistență sunt incluse în CI. Masterul separat, adaptările, suportul peste 6.000 caractere și validarea UI rămân nefinalizate; fără migrare remote.

Checkpoint master: stocare separată în reach_content (maximum 20.000 caractere), cu acces administrativ, editare și redeschidere, fără migrare; acesta este momentan introdus manual. Generarea Extended și adaptările încă necesită conectare la circuitul financiar și teste; limita de 6.000 a generărilor existente nu a fost schimbată.

Checkpoint sesiuni: variantele generate cu noul client primesc un identificator UUID al ideii salvat în rezultat; navigarea folosește doar variantele aceleiași sesiuni, iar istoricul vechi rămâne accesibil. Vibe personalizat este disponibil. Generarea masterului extins, rafinarea surselor ample și adaptările rămân neimplementate.

Checkpoint rafinare: sursa unei variante salvate este încărcată server-side după autorizare și verificarea sesiunii; nu mai ocupă limita brief-ului, este inclusă în numărarea exactă a tokenilor și rămâne date neîncrezătoare. Momentan sursa este o generare salvată, nu masterul editorial separat. Generarea Extended și adaptările rămân neimplementate.

Scope redus aprobat: plafonul cumulat de 6.000 caractere rămâne; generarea masterului separat, Extended, Custom și adaptările din master sunt amânate. Long-form este disponibil pentru o singură platformă, cu respingerea răspunsurilor care nu încap. Validare: CI dca6da7 a trecut toate cele patru joburi; randarea locală a fost inspectată, însă verificarea vizuală completă cu autentificare și salvare rămâne necesară înainte de integrare.
