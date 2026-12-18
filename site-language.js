(() => {
  const key = 'cibero-language';
  const controls = document.querySelectorAll('.public-language-switch [data-language]');
  if (!controls.length) return;
  const visitKey = 'cibero-language-visit-v1';
  const visitTimeout = 30 * 60 * 1000;
  let lastActivity = 0;
  let languageConfirmed = false;
  let languageDialog;
  function rememberVisit() {
    lastActivity = Date.now();
    try { localStorage.setItem(visitKey, String(lastActivity)); } catch {}
  }
  function finishLanguageChoice() {
    languageConfirmed = true;
    rememberVisit();
    if (languageDialog?.open) languageDialog.close();
    document.documentElement.dataset.languageReady = 'true';
    document.dispatchEvent(new CustomEvent('cibero:language-ready'));
  }
  const originalTitle = document.title;
  const originalDescription = document.querySelector('meta[name="description"]')?.getAttribute('content');
  const originalStructuredData = document.querySelector('script[data-localized-webpage]')?.textContent;
  const translations = {
    'Administrează': 'Manage',
    'Curieri': 'Couriers', 'Flote': 'Fleets',
    'Prezentare': 'Overview', 'Orașe': 'Cities', 'Campanii': 'Campaigns', 'Înregistrare': 'Sign up',
    'Bolt Food, Glovo sau Wolt?': 'Bolt Food, Glovo, or Wolt?', 'sau': 'or', 'Termeni și Condiții': 'Terms and Conditions',
    'Confidențialitate & GDPR': 'Privacy & GDPR', 'Politica de Cookie-uri': 'Cookie Policy', 'Contact': 'Contact', 'Contact (administrator)': 'Contact (administrator)',
    'Constanța, România': 'Constanța, Romania', 'Alege limba': 'Choose language', 'Deschide meniul': 'Open menu',
    'Alege platforma care ți se potrivește': 'Choose the platform that suits you',
    'Compară aplicația, taxele, cash-ul și flexibilitatea înainte să alegi. Informațiile pot diferi în funcție de oraș.': 'Compare the app, fees, cash handling and flexibility before choosing. Details can vary by city.',
    'Compară lucrurile care contează în activitatea de zi cu zi și alege platforma potrivită pentru felul în care vrei să livrezi.': 'Compare what matters in everyday work and choose the platform that fits how you want to deliver.',
    'Află diferențele dintre platformele de delivery.': 'Discover the differences between delivery platforms.',
    'Cine suntem': 'Who we are', 'Despre noi': 'About us', 'Fă primul pas': 'Take the first step',
    'CibeRO - flotă parteneră cu toate cele 3 platforme delivery din țară, Bolt Food, Glovo și Wolt. Colaborăm cu persoane care vor să facă curierat la oricare din platforme, cu posibilitatea de activare la toate 3 platformele. De asemenea, colaborăm cu flote deja existente sau în dezvoltare (și tu poți avea una).': 'CibeRO is a partner fleet working with all three delivery platforms in the country: Bolt Food, Glovo and Wolt. We work with people who want to deliver on any of the platforms, with the option to activate accounts on all three. We also work with existing fleets or ones in development (you can build one, too).',
    'Susținem ideea că, atunci când oamenii au libertate la a alege ei cum își gestionează viața, timpul, banii, și nu mai sunt condiționați de o rutină strictă și norme rigide, sunt mult mai predispuși să se dezvolte și să devină mai buni administratori a resurselor lor. Așa că, asta e ce oferim.': 'We believe that when people are free to choose how they manage their lives, time and money, without being tied to a strict routine and rigid rules, they are more likely to grow and become better stewards of their resources. That is what we offer.',
    'Tu ce alegi să faci din această oportunitate?': 'What will you do with this opportunity?',
    'Derulează lateral pentru comparația completă.': 'Scroll sideways for the full comparison.', 'Criteriu': 'Criterion',
    'Aplicație mobilă': 'Mobile app', 'Taxă la deschiderea unui cont nou': 'New account opening fee',
    'Criterii cu cash (banii numerar)': 'Cash handling', 'Plăți per comandă': 'Pay per order', 'Plată per comandă': 'Payment per order',
    'Program de muncă': 'Work schedule', 'Număr de comenzi disponibile': 'Available orders',
    'Nicio taxă.': 'No fee.', '50 lei': '50 RON', '50 lei, o singură dată la deschiderea contului.': '50 RON, paid once when opening the account.',
    'Bolt Courier este simplă, rapidă și bine optimizată. Are GPS integrat decent (poți livra fără Maps/Waze dacă îți cunoști orașul), suport direct în aplicația de curier, tips primite direct în aplicație și încasări actualizate în câteva secunde. Intri și ieși online când vrei.': 'Bolt Courier is simple, fast and well optimized. It has decent built-in GPS (you can deliver without Maps/Waze if you know your city), direct support in the courier app, tips paid directly in the app, and earnings that update within seconds. Go online or offline whenever you want.',
    'Glovo Rider este bine optimizată și rulează rapid. Are cel mai bun GPS integrat și cel mai bun sistem de rapoarte pentru statistici, însă asistența este mai greu de contactat.': 'Glovo Rider is well optimized and runs fast. It has the best built-in GPS and the best reporting system for statistics, though support is harder to reach.',
    'Wolt Partner rulează mai încet decât Bolt Courier și Glovo Rider. Statisticile se actualizează în 1–50 de minute după finalizarea comenzii; recomandăm GPS extern (Google Maps/Waze). Asistența este rapidă direct din aplicație.': 'Wolt Partner runs more slowly than Bolt Courier and Glovo Rider. Statistics update 1–50 minutes after an order is completed; we recommend external GPS (Google Maps/Waze). Support is quick directly in the app.',
    'Primești uneori comenzi cash, cu plată la preluare sau bani de primit de la client la predare. Depune integral balanța înainte de resetul Glovo de marți, până la ora 14:00. La o balanță negativă de 500 RON nu vei mai putea primi comenzi. Depunerea se face la orice stație SelfPay.': 'You may sometimes receive cash orders, where you pay at pickup or collect money from the customer at delivery. Deposit the full balance before Glovo’s Tuesday reset, by 14:00. At a negative balance of 500 RON, you will no longer be able to receive orders. Deposit at any SelfPay station.',
    'Se rulează uneori bani cash la preluarea și predarea comenzilor. Depunerea integrală a balanței este necesară în fiecare duminică, la 23:59. Nu recomandăm depășirea unei sume negative de 500 RON în balanță. Depunerea se face direct cu cardul, în aplicația de curier.': 'Cash may sometimes be used when collecting and delivering orders. The full balance must be deposited every Sunday by 23:59. We do not recommend exceeding a negative balance of 500 RON. Deposit directly by card in the courier app.',
    'Primești uneori cash atunci când clientul alege plata numerar și acest lucru apare în detaliile comenzii. Depunerea integrală a balanței este necesară în fiecare zi de reset specifică Wolt. La 500 RON în balanță nu vei mai putea intra online până nu acoperi integral suma. Depunerea se face prin Aircash.': 'You may receive cash when a customer chooses cash payment and this appears in the order details. The full balance must be deposited on every Wolt-specific reset day. At 500 RON in balance you cannot go online until the amount is fully covered. Deposit through Aircash.',
    'La liber: intri online și te pui offline când vrei, direct din aplicație.': 'Flexible: go online and offline whenever you want, directly in the app.',
    'Orele de muncă se rezervă dinainte, cu intrare și ieșire flexibilă atunci când cererea este ridicată în orașul tău.': 'Working hours are booked in advance, with flexible check-in and check-out when demand is high in your city.',
    '(diferă și în funcție de oraș)': '(also varies by city)', 'VIDEO GHID': 'VIDEO GUIDE',
    '← Glisează tabelul pentru a vedea toate detaliile →': '← Swipe the table to see all details →', 'Cash / bani numerar': 'Cash handling', 'Fără taxă.': 'No fee.',
    'Aplicație simplă, rapidă și bine optimizată, cu GPS integrat decent. O poți folosi fără Maps/Waze dacă îți cunoști orașul. Asistența se contactează direct din aplicația de curier, tips-urile intră direct în aplicație, iar comenzile finalizate se actualizează în câteva secunde la încasări.': 'A simple, fast and well-optimized app with decent built-in GPS. You can use it without Maps/Waze if you know your city. Contact support directly in the courier app, receive tips directly in the app, and see completed orders update in earnings within seconds.',
    'Aplicație bine optimizată și rapidă, cu cel mai bun GPS integrat. Are cel mai bun sistem de rapoarte și statistici, iar tips-urile intră direct în aplicație, dar asistența este mai greu de contactat.': 'A well-optimized, fast app with the best built-in GPS. It has the best reporting and statistics system, and tips arrive directly in the app, but support is harder to reach.',
    'Wolt Partner rulează mai lent decât Bolt Courier și Glovo Rider. Comenzile se actualizează în statistici la 1–50 de minute după finalizare; recomandăm GPS extern, Google Maps sau Waze. Asistența este rapidă direct din aplicație, iar tips-urile intră direct în aplicație.': 'Wolt Partner runs more slowly than Bolt Courier and Glovo Rider. Completed orders update in statistics 1–50 minutes later; we recommend external GPS, Google Maps or Waze. Support is quick directly in the app, and tips arrive directly in the app.',
    'plătiți o singură dată la deschiderea contului.': 'paid once when the account is opened.', ', plătiți o singură dată la deschiderea contului.': ', paid once when the account is opened.',
    'Primești uneori comenzi cash, cu bani de achitat la preluare sau de primit la predare. Balanța se depune integral până duminică, ora 23:59. Nu recomandăm depășirea unei balanțe negative de 500 RON. Depunerea se face direct cu cardul în Bolt Courier.': 'You may sometimes receive cash orders, where you pay at pickup or collect money at delivery. Deposit the full balance by Sunday, 23:59. We do not recommend exceeding a negative balance of 500 RON. Deposit directly by card in Bolt Courier.',
    'Video-ghid pentru depunerea balanței': 'Video guide: depositing your balance',
    'Ca la Bolt Food, poți avea comenzi cash cu bani de achitat la preluare sau de primit la predare. Depune integral balanța înainte de resetul Glovo de marți, până la ora 14:00; la 500 RON negativ nu mai poți primi comenzi. Depunerea se face la orice': 'As with Bolt Food, you may have cash orders where you pay at pickup or collect money at delivery. Deposit the full balance before Glovo’s Tuesday reset, by 14:00; at a negative balance of 500 RON you can no longer receive orders. Deposit at any',
    'stație SelfPay': 'SelfPay station',
    'Primești cash atunci când clientul alege plata numerar, lucru indicat în detaliile comenzii. Depunerea integrală este necesară în fiecare zi de reset specifică Wolt. La 500 RON în balanță nu mai poți intra online până nu o acoperi integral. Depunerea se face prin': 'You receive cash when the customer chooses cash payment, shown in the order details. Full deposit is required on every Wolt-specific reset day. At 500 RON in balance you cannot go online until it is fully covered. Deposit through',
    'Orele se rezervă dinainte, cu posibilitatea de intrare și ieșire flexibilă atunci când cererea este ridicată în orașul tău.': 'Hours are booked in advance, with flexible check-in and check-out when demand is high in your city.',
    'Disponibilitatea comenzilor poate varia și în funcție de oraș, interval și cerere.': 'Order availability may also vary by city, time slot and demand.'
  };
  Object.assign(translations, {
    "După ce parcurgi procesul de onboarding și ești înregistrat la flota noastră, durează între 0–48 de ore până când îți poți începe realmente activitatea.": "After completing onboarding and registering with our fleet, it takes 0–48 hours before you can actually start delivering.",
    "Rapoartele și autofacturile sunt trimise pe e-mail-ul înregistrat, cât și pe aplicația mobilă, înainte ca plățile să fie efectuate.": "Reports and self-invoices are sent to your registered email and the mobile app before payments are made.",
    "Primești raport săptămânal și plata direct pe IBAN; plată corectă până la ultimul cent, pentru munca ta 👌": "You receive a weekly report and payment directly to your IBAN; fair payment down to the last cent for your work 👌",
    "Primești raport săptămânal și plata până la ultimul cent, direct pe IBAN.": "You receive a weekly report and payment down to the last cent, directly to your IBAN.",
    "Poți vedea campaniile noastre active": "See our active campaigns",
    "Poți vedea câteva din beneficiile pe care le oferim,": "Explore some of the benefits we offer",
    ". Pe lângă ele, poți vedea câteva din beneficiile pe care le oferim,": ". You can also explore some of the benefits we offer",
    "AICI": "HERE",
    "Avem grupul flotei pe WhatsApp, unde oamenii se ajută între ei. De asemenea, avem și helperi care pot răspunde la întrebări și îndruma corect. Prin sistemul nostru de ticketing, puteți comunica ușor și rapid orice situație.": "Our fleet has a WhatsApp group where people help each other. We also have helpers who can answer questions and guide you. Our ticketing system makes it easy to report any situation quickly.",
    "CibeRO colaborează cu parteneri în 50 de orașe. Poți vedea orașele active": "CibeRO works with partners in 50 cities. See the active cities",
    "O comunitate numeroasă vă poate spune mai multe despre noi.": "A large community can tell you more about us.",
    "Avem grup dedicat flotei pentru discuții generale, întrebări, probleme, cât și anunțuri și update-uri. Acces imediat după înregistrare. ✌️": "We have a dedicated fleet group for general discussions, questions, issues, announcements and updates. Access is available immediately after registration. ✌️"
  });
  const originals = new WeakMap();
  Object.assign(translations, {
    'Aplicație simplă, rapidă și bine optimizată.': 'A simple, fast and well-optimized app.',
    'GPS integrat decent: o poți folosi fără Maps/Waze dacă îți cunoști orașul.': 'Decent built-in GPS: you can use it without Maps/Waze if you know your city.',
    'Asistență direct din aplicația de curier.': 'Support directly in the courier app.',
    'Tips-urile intră direct în aplicație.': 'Tips arrive directly in the app.',
    'Încasările se actualizează în câteva secunde după finalizarea comenzilor.': 'Earnings update within seconds of completing an order.',
    'Aplicație bine optimizată și rapidă.': 'A well-optimized, fast app.',
    'Cel mai bun GPS integrat.': 'The best built-in GPS.',
    'Cel mai bun sistem de rapoarte și statistici.': 'The best reporting and statistics system.',
    'Asistența este mai greu de contactat.': 'Support is harder to reach.',
    'Wolt Partner rulează mai lent decât Bolt Courier și Glovo Rider.': 'Wolt Partner runs more slowly than Bolt Courier and Glovo Rider.',
    'Comenzile se actualizează în statistici la 1–50 de minute după finalizare.': 'Completed orders update in statistics 1–50 minutes later.',
    'Recomandăm GPS extern: Google Maps sau Waze.': 'We recommend external GPS: Google Maps or Waze.',
    'Asistență rapidă direct din aplicație.': 'Quick support directly in the app.',
    'Uneori ai comenzi cash, cu bani de achitat la preluare sau de primit la predare.': 'Some cash orders require payment at pickup or collecting money at delivery.',
    'Balanța se depune integral până duminică, ora 23:59.': 'Deposit the full balance by Sunday, 23:59.',
    'Depune integral balanța înainte de resetul Glovo de marți, până la ora 14:00.': 'Deposit the full balance before Glovo’s Tuesday reset, by 14:00.',
    'Nu recomandăm depășirea unei balanțe negative de 500 RON.': 'We do not recommend exceeding a negative balance of 500 RON.',
    'Depunere direct cu cardul în Bolt Courier.': 'Deposit directly by card in Bolt Courier.',
    'Depunere direct cu cardul în': 'Deposit directly by card in',
    'La 500 RON negativ nu mai poți primi comenzi.': 'At a negative balance of 500 RON, you can no longer receive orders.',
    'Depunere la orice': 'Deposit at any',
    'Primești cash când clientul alege plata numerar; apare în detaliile comenzii.': 'You receive cash when a customer chooses cash payment; it appears in the order details.',
    'Depunere integrală în fiecare zi de reset specifică Wolt.': 'Deposit the full balance on every Wolt-specific reset day.',
    'La 500 RON în balanță nu mai poți intra online până nu o acoperi integral.': 'At 500 RON in balance, you cannot go online until it is fully covered.',
    'Depunere prin': 'Deposit through',
    'Orele se rezervă dinainte.': 'Hours are booked in advance.',
    'Poți intra și ieși flexibil atunci când cererea este ridicată în orașul tău.': 'Flexible check-in and check-out when demand is high in your city.',
    'Locul 1': '1st place', 'Locul 2': '2nd place', 'Locul 3': '3rd place',
    'Poate varia în funcție de oraș.': 'May vary by city.',
    'Rating-ul semnifică întreaga experiență cu criteriul, în funcție de platformă.': 'The rating reflects the full experience per criterion and platform.',
    '3 din 5': '3 out of 5', '5 din 5': '5 out of 5',
  });
  const attributeOriginals = new WeakMap();
  Object.assign(translations, {
    'CibeRO - Prezentare': 'CibeRO - Introduction', '- Prezentare': '- Introduction', 'Introducere': 'Intro', 'Curier - DEMO': 'Courier - DEMO', 'Flotă - DEMO': 'Fleet - DEMO', 'Cu noi ai parte de': 'What you get from us', 'Din atâtea flote, de ce noi?': 'Out of so many fleets, why us?', 'o treaptă în dezvoltare': 'One step in your development', 'Înregistrează-te': 'Sign up', 'Tot ce ai nevoie': 'Everything you need', 'ca să livrezi': 'to deliver',
    'Activare rapidă': 'Fast activation', 'Rapoarte și plăți săptămânale': 'Weekly reports and payments',
    'Campanii și beneficii exclusive': 'Exclusive campaigns and benefits', 'Suport dedicat': 'Dedicated support', '50+ orașe': '50+ cities',
    '800+ membri parteneri': '800+ partner members', 'O comunitate numeroasă care îți poate spune mai multe despre noi. Acces în grup imediat după înregistrare.': 'A large community that can tell you more about us. You can join the group right after registration.', 'Oportunități de dezvoltare': 'Growth opportunities', 'Dacă ai deja o flotă sau vrei să îți deschizi una prin CibeRO, noi îți oferim infrastructura și platformele noastre pentru o dezvoltare mult mai ușoară, cât și rapidă. 🚀': 'If you already have a fleet or want to start one through CibeRO, we provide our infrastructure and platforms to help you grow much more easily and quickly. 🚀', 'Grup pentru comunitate': 'Community group', 'Canal de anunțuri oficial': 'Official announcements channel',
    'Beneficii în detaliu': 'Benefits in detail', 'Ce primești de la noi': 'What we offer', 'Beneficiile flotei CibeRO': 'CibeRO fleet benefits',
    'Flexibilitate': 'Flexibility', 'Autonomie': 'Autonomy', 'Câștiguri competitive': 'Competitive earnings', 'Plăți săptămânale': 'Weekly payments', 'Siguranță': 'Security', 'Sistemul flotei': 'Fleet system',
    'Tu îți faci programul': 'You set your own schedule', 'Dar ține minte că productivitatea se realizează prin disciplină și consistență.': 'Remember that productivity comes through discipline and consistency.',
    'Ești propriul șef — tu decizi nivelul de muncă și cum o faci': 'You are your own boss — you decide how much and how you work',
    'Dar sperăm să ții cont de conduita de bun simț și cooperare a platformelor și flotei 🙏': 'We do ask that you follow the platforms’ and fleet’s standards of good conduct and cooperation. 🙏',
    '3.000–6.000 lei/lună venit net': '3,000–6,000 RON/month net income', 'Noi îți oferim sfaturi, bonusuri și campanii pentru a-ți maximiza profitul — tu decizi unde pui pragul 💪': 'We offer advice, bonuses and campaigns to help maximise your profit — you decide the target. 💪',
    'Plăți și rapoarte săptămânale stabile': 'Reliable weekly payments and reports', 'Încasările tale sunt în siguranță cu noi': 'Your earnings are safe with us',
    'Primești raport săptămânal și plata direct pe IBAN; plată corectă până la ultimul cent, pentru munca ta 👌': 'You receive a weekly report and payment directly to your IBAN; fair payment down to the last cent for your work. 👌',
    'Staff-ul și comunitatea îți sunt alături': 'The team and community are here for you', 'Oricând ai probleme, nu ești singur — comunitatea, staff-ul flotei, cât și asistența de la platforme îți sunt alături.': 'Whenever you have a problem, you are not alone — the community, fleet team and platform support are here for you.',
    'Un mediu sigur și stabil': 'A safe and stable environment', 'Datele și activitatea ta din cadrul flotei sunt în siguranță cu noi — adică, ești în siguranță cu noi ✌️': 'Your data and activity within the fleet are safe with us — in other words, you are safe with us. ✌️',
    'Platforme unice, tehnologie intuitivă': 'Unique platforms, intuitive technology', 'Avem aplicație mobilă, grup de comunitate, canal de anunțuri, sistem de ticketing și multe altele.': 'We have a mobile app, community group, announcements channel, ticketing system and much more.',
    'Video: Cum arată activitatea reală': 'Video: What real delivery work looks like', 'Video: Ghid de început și activitatea reală': 'Video: Getting started guide and real delivery work', 'Vezi activitatea reală': 'See real delivery work', 'Vezi prezentarea CibeRO pe YouTube': 'Watch the CibeRO introduction on YouTube', 'Vezi videoclipul pe YouTube': 'Watch the video on YouTube', 'Deschide videoclipul pe YouTube ↗': 'Open the video on YouTube ↗',
    'Informații utile': 'Useful information', 'Întrebări frecvente': 'Frequently asked questions', 'Ce îmi trebuie pentru a livra?': 'What do I need to deliver?',
    'Odată ce contul tău e activ, ai nevoie de un vehicul, telefon cu Android/iOS și de o geantă termoizolantă.': 'Once your account is active, you need a vehicle, an Android/iOS phone and an insulated delivery bag.',
    'Când primesc plățile?': 'When do I receive payments?', 'Rapoartele se trimit joi, iar plățile se efectuează vineri, până la 18:00, cu excepțiile operaționale aplicabile. Plata se face în contul IBAN înregistrat.': 'Reports are sent on Thursday and payments are made by 18:00 on Friday, subject to operational exceptions. Payment is made to your registered bank account.',
    'La ce platforme pot avea cont?': 'Which platforms can I have an account on?', 'Vei începe cu Bolt Food pentru a te acomoda cât mai ușor, după care poți cere activare și la Glovo sau/și Wolt, după câteva săptămâni de activitate.': 'You will start with Bolt Food to settle in more easily, then after a few weeks of activity you can also request activation on Glovo and/or Wolt.',
    'Cum are loc comunicarea?': 'How does communication work?', 'Comunicarea o desfășurăm pe grupul nostru de WhatsApp, unde avem și un canal de anunțuri pe care transmitem noutăți și informații. Primești accesul în grup imediat după înregistrare și aprobare.': 'Communication takes place in our WhatsApp group, where we also have an announcements channel for updates and information. You receive access to the group immediately after registration and approval.', 'Prin intermediul platformelor noastre poți face tickete.': 'You can submit tickets through our platforms.',
    'Ce comision se reține din veniturile mele?': 'What commission is deducted from my earnings?', 'Ca flotă, oferim comision variabil în funcție de tipul de colaborare. Dările la stat pot fi administrate independent, sau de către noi.': 'As a fleet, we offer a variable commission depending on the type of collaboration. Taxes can be managed independently or by us.',
    'După ce completezi înregistrarea, un membru al echipei te va contacta să-ți ofere mai multe detalii despre variantele de colaborare.': 'After you complete your registration, a team member will contact you with more details about the available collaboration options.',
    'Cum pot deveni flotă la CibeRO?': 'How can I become a CibeRO fleet?', 'Mergi la': 'Go to', 'și selectează S.R.L., apoi lasă o notă la cerere în care menționezi intenția. Echipa CibeRO te va contacta în curând.': 'and select a limited company, then leave a note on the request mentioning your intention. The CibeRO team will contact you soon.',
    'Avem activitate în orașul tău?': 'Do we operate in your city?', 'Cel mai probabil, da. Activăm în peste 50 de orașe și avem o rețea suficient de remote încât să putem gestiona și de la distanță. Dă click pe': 'Most likely, yes. We operate in more than 50 cities and have a sufficiently remote network to manage things from a distance. Click', 'pentru a verifica orașul tău.': 'to check your city.',
    'Acoperire națională': 'Nationwide coverage',
    'CibeRO — acoperire națională': 'CibeRO — nationwide coverage',
    'România — Acoperire Națională': 'Romania — Nationwide Coverage',
    'Activarea depinde de disponibilitatea platformei în localitatea ta.': 'Activation depends on platform availability in your area.',
    'CibeRO — Harta Rețelei': 'CibeRO — Network Map',
    'acoperire națională': 'nationwide coverage',
    'România': 'Romania',
    'CibeRO activează în întreaga Românie, pe Bolt Food, Glovo și Wolt. Activarea depinde de disponibilitatea platformei în localitatea ta.': 'CibeRO operates throughout Romania on Bolt Food, Glovo and Wolt. Activation depends on platform availability in your area.',
    'CibeRO activează în întreaga Românie, pe Bolt Food, Glovo și Wolt. Descoperă acoperirea națională': 'CibeRO operates throughout Romania on Bolt Food, Glovo and Wolt. Explore our nationwide coverage',
    'Da. CibeRO are acoperire națională pe Bolt Food, Glovo și Wolt. Activarea depinde de disponibilitatea platformei în localitatea ta. Dă click pe': 'Yes. CibeRO has nationwide coverage on Bolt Food, Glovo and Wolt. Activation depends on platform availability in your area. Click',
    'Rețeaua CibeRO are acoperire națională. Punctele marchează orașe din România.': 'The CibeRO network has nationwide coverage. Dots mark Romanian cities.',
    'Acoperire CibeRO': 'CibeRO coverage', 'Orașele în care flota este activă': 'Cities where the fleet is active', 'orașe active': 'active cities', 'Poți livra pentru Bolt Food, Glovo sau Wolt, în orașele următoare.': 'You can deliver for Bolt Food, Glovo or Wolt in the following cities.', 'Caută un oraș activ': 'Search for an active city',
    'CibeRO · INFORMAȚII JURIDICE': 'CibeRO · LEGAL INFORMATION', 'Ultima actualizare: 30 septembrie 2026': 'Last updated: 30 September 2026', 'Ultima actualizare: 3 noiembrie 2026': 'Last updated: 3 November 2026', 'Politica de Cookie-uri': 'Cookie Policy',
    'Ce sunt cookie-urile': 'What are cookies?', 'Cookie-urile și tehnologiile similare permit unui site să stocheze sau să acceseze anumite informații pe dispozitivul utilizatorului.': 'Cookies and similar technologies allow a website to store or access certain information on a user’s device.',
    'Utilizarea cookie-urilor de către CibeRO': 'How CibeRO uses cookies', 'La data actualizării acestei politici, CibeRO nu utilizează cookie-uri sau tehnologii similare pentru publicitate, marketing, profilare ori analiză comportamentală și nu utilizează pixeli de tracking pentru Meta, TikTok sau Google Ads.': 'As of this policy update, CibeRO does not use cookies or similar technologies for advertising, marketing, profiling or behavioural analysis, and does not use tracking pixels for Meta, TikTok or Google Ads.',
    'Eventualele mecanisme tehnice strict necesare funcționării site-ului sunt utilizate numai pentru furnizarea funcțiilor solicitate de utilizator.': 'Any technical mechanisms strictly necessary for the website to function are used solely to provide functions requested by the user.', 'Modificări viitoare': 'Future changes',
    'Dacă CibeRO va introduce Google Analytics, Google Ads, Meta Pixel, TikTok Pixel sau alte tehnologii neesențiale de tracking, această politică va fi actualizată și va fi implementat mecanismul de consimțământ necesar înainte de activarea lor.': 'If CibeRO introduces Google Analytics, Google Ads, Meta Pixel, TikTok Pixel or other non-essential tracking technologies, this policy will be updated and the necessary consent mechanism will be implemented before they are activated.', 'Pentru întrebări, scrie-ne la cibero.delivery@gmail.com.': 'For questions, write to us at cibero.delivery@gmail.com.',
    'CibeRO nu utilizează cookie-uri, stocare locală, pixeli publicitari sau tehnologii similare pentru marketing, profilare ori urmărirea utilizatorilor între zile.': 'CibeRO does not use cookies, local storage, advertising pixels or similar technologies for marketing, profiling or tracking users across days.',
    'Pentru statistici agregate, site-ul înregistrează numai pagina prin care o persoană intră direct sau dintr-un site extern. Navigarea ulterioară între paginile CibeRO nu este contorizată. Adresa IP și identificatorul tehnic al browserului sunt folosite temporar pe server pentru generarea unui cod anonim valabil exclusiv în ziua respectivă; acestea nu sunt salvate în clar.': 'For aggregate statistics, the website records only the page through which a person enters directly or from an external website. Subsequent navigation between CibeRO pages is not counted. The IP address and technical browser identifier are used temporarily on the server to generate an anonymous code valid only for that day; they are not stored in plain text.',
    'Scopul măsurării traficului': 'Purpose of traffic measurement', 'Datele agregate ne ajută să înțelegem câte persoane accesează site-ul și care sunt paginile de intrare utilizate cel mai des. Sistemul nu creează profiluri individuale și nu permite urmărirea aceleiași persoane de la o zi la alta.': 'Aggregate data helps us understand how many people access the website and which entry pages are used most often. The system does not create individual profiles and does not allow the same person to be tracked from one day to the next.',
    '1. Identificarea operatorului': '1. Operator identification', 'Site-ul cibero.delivery este operat de CibeRO S.R.L., CUI RO53182698, Nr. Registrul Comerțului J2026005444001, cu sediul în Strada Farului 31, Constanța, România. Ne poți contacta la cibero.delivery@gmail.com sau +40 736 364 334.': 'The cibero.delivery website is operated by CibeRO S.R.L., VAT ID RO53182698, Trade Register No. J2026005444001, registered at 31 Farului Street, Constanța, Romania. You can contact us at cibero.delivery@gmail.com or +40 736 364 334.',
    '2. Scopul site-ului și înscrierea': '2. Website purpose and registration', 'cibero.delivery este site-ul oficial de prezentare al CibeRO. Transmiterea formularului reprezintă o cerere inițială de colaborare, nu un contract și nu garantează activarea unui cont de curier.': 'cibero.delivery is CibeRO’s official presentation website. Sending the form is an initial collaboration request, not a contract, and does not guarantee activation of a courier account.',
    'Solicitantul trebuie să aibă minimum 18 ani și să furnizeze informații reale, actuale și complete. Datele false, identitatea altei persoane sau documentele neautentice pot duce la respingerea cererii, suspendare sau încetarea colaborării.': 'Applicants must be at least 18 years old and provide real, current and complete information. False data, another person’s identity or unauthentic documents may result in rejection, suspension or termination of the collaboration.',
    '3. Colaborare, comision și plăți': '3. Collaboration, commission and payments', 'CibeRO este o rețea națională pentru curieri independenți PFA/SRL și flote noi sau existente, parteneră Bolt Food, Glovo și Wolt. Forma colaborării și condițiile financiare sunt comunicate înainte de încheierea acesteia.': 'CibeRO is a nationwide network for independent PFA/SRL couriers and new or existing fleets, and a partner of Bolt Food, Glovo and Wolt. The collaboration form and financial conditions are communicated before it is concluded.',
    'Rapoartele pentru veniturile perioadei încheiate se trimit joi. Plățile se efectuează vineri, până la 18:00, în contul bancar comunicat de colaborator, cu excepțiile operaționale aplicabile.': 'Reports for the completed earnings period are sent on Thursday. Payments are made by 18:00 on Friday to the bank account provided by the collaborator, subject to operational exceptions.',
    '4. Conturi, obligații și încetare': '4. Accounts, obligations and termination', 'Datele necesare activării pot fi transmise platformelor solicitate. Aprobarea, verificarea documentelor și disponibilitatea într-un oraș depind inclusiv de procedurile acestora; CibeRO nu poate garanta aprobarea unui cont.': 'The data required for activation may be sent to the requested platforms. Approval, document verification and availability in a city also depend on their procedures; CibeRO cannot guarantee account approval.',
    'Colaboratorul trebuie să respecte contractul, regulamentele CibeRO și regulile platformelor. CibeRO poate suspenda accesul sau înceta colaborarea în situații justificate, inclusiv fraudă, datorii restante sau încălcări grave ori repetate ale regulilor.': 'The collaborator must comply with the contract, CibeRO regulations and platform rules. CibeRO may suspend access or terminate the collaboration in justified situations, including fraud, outstanding debts or serious or repeated rule breaches.',
    '5. Dispoziții finale': '5. Final provisions', 'CibeRO este independentă de platformele partenere. Informațiile de pe site nu înlocuiesc condițiile contractuale individuale. Acești termeni sunt guvernați de legislația română și pot fi actualizați periodic.': 'CibeRO is independent from its partner platforms. Information on this website does not replace individual contractual terms. These terms are governed by Romanian law and may be updated periodically.',
    '1. Operatorul datelor': '1. Data controller', 'CibeRO S.R.L., CUI RO53182698, Nr. Registrul Comerțului J2026005444001, Strada Farului 31, Constanța, România, prelucrează datele persoanelor care folosesc site-ul, solicită înscrierea în flotă sau colaborează cu CibeRO. Contact: cibero.delivery@gmail.com.': 'CibeRO S.R.L., VAT ID RO53182698, Trade Register No. J2026005444001, 31 Farului Street, Constanța, Romania, processes the data of people who use the website, apply to join the fleet or collaborate with CibeRO. Contact: cibero.delivery@gmail.com.',
    '2. Date și scopuri': '2. Data and purposes', 'La înscriere putem colecta date de identificare și contact, orașul, platformele dorite, forma de colaborare, naționalitatea, vehiculul și observații voluntare. Dacă procesul continuă, pot fi necesare date suplimentare, precum CNP, act de identitate și IBAN.': 'During registration, we may collect identification and contact data, city, desired platforms, collaboration form, nationality, vehicle and voluntary notes. If the process continues, additional data may be required, such as a personal identification number, identity document and IBAN.',
    'Datele sunt folosite pentru analizarea cererii, contactare, administrarea colaborării, activarea conturilor, plăți, prevenirea fraudei și respectarea obligațiilor legale.': 'Data is used to review the request, contact you, manage the collaboration, activate accounts, make payments, prevent fraud and comply with legal obligations.',
    'Pentru măsurarea traficului, prelucrăm temporar adresa IP și identificatorul tehnic al browserului exclusiv pentru a genera un cod anonim zilnic. Stocăm pagina de intrare, data, tipul intrării și codul anonim; nu stocăm IP-ul sau identificatorul browserului în clar și nu urmărim navigarea internă.': 'To measure traffic, we temporarily process the IP address and technical browser identifier solely to generate a daily anonymous code. We store the entry page, date, entry type and anonymous code; we do not store the IP address or browser identifier in plain text and we do not track internal navigation.',
    '3. Acces, stocare și păstrare': '3. Access, storage and retention', 'Accesul este limitat la personalul autorizat. Datele necesare activării pot fi transmise către Bolt Food, Glovo sau Wolt și către autorități atunci când legea o cere. Datele sunt păstrate în CibeRO Manager și protejate prin măsuri tehnice și organizatorice.': 'Access is limited to authorised staff. Data required for activation may be sent to Bolt Food, Glovo or Wolt and to authorities when the law requires it. Data is stored in CibeRO Manager and protected by technical and organisational measures.',
    'Cererile care nu devin colaborări sunt păstrate, în principiu, maximum 2 luni. Datele operaționale ale colaboratorilor sunt păstrate pe durata colaborării și, în principiu, încă 6 luni după încetare, cu excepțiile legale aplicabile.': 'Requests that do not become collaborations are generally retained for no more than two months. Operational data of collaborators is retained for the duration of the collaboration and, generally, for another six months after it ends, subject to applicable legal exceptions.',
    '4. Drepturile tale': '4. Your rights', 'Poți solicita acces, rectificare, ștergere, restricționare, portabilitate, opoziție și retragerea consimțământului, în condițiile GDPR. Cererile se transmit prin CibeRO Manager sau la cibero.delivery@gmail.com.': 'You may request access, rectification, erasure, restriction, portability, objection and withdrawal of consent, under the GDPR. Requests can be sent through CibeRO Manager or to cibero.delivery@gmail.com.',
    'Poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP). Politica poate fi actualizată periodic.': 'You may lodge a complaint with the National Supervisory Authority for Personal Data Processing (ANSPDCP). This policy may be updated periodically.',
    'CibeRO · beneficii pentru curieri': 'CibeRO · courier benefits', 'Beneficii pentru curierii CibeRO': 'Benefits for CibeRO couriers', 'Beneficiu financiar': 'Financial benefit', '5% Decontare': '5% reimbursement', '5% decontare': '5% reimbursement', 'Recompense': 'Rewards', 'Sprijin personal': 'Personal support', 'Pasul următor': 'Next step', 'Campanii cu premii': 'Prize campaigns', 'Consultanță financiară': 'Financial consultancy', 'PFA · comision redus': 'Sole trader (PFA) · lower commission', 'PFA · Comision redus': 'Sole trader (PFA) · lower commission',
    'CibeRO, pagina principală': 'CibeRO, home page', 'Navigație principală': 'Main navigation', 'Urmărește CibeRO': 'Follow CibeRO', 'CibeRO pe Facebook': 'CibeRO on Facebook', 'CibeRO pe Instagram': 'CibeRO on Instagram', 'CibeRO pe TikTok': 'CibeRO on TikTok', 'CibeRO pe YouTube': 'CibeRO on YouTube', 'Aspect pagină': 'Page appearance', 'Datele firmei CibeRO': 'CibeRO company details', 'CUI RO53182698': 'VAT ID RO53182698', 'Informații juridice': 'Legal information', 'Beneficiile CibeRO': 'CibeRO benefits', 'Alege un beneficiu': 'Choose a benefit', 'Cum funcționează decontarea': 'How reimbursement works', 'Scrie numele orașului…': 'Type the city name…', 'Șterge căutarea': 'Clear search',
    'Redă videoclipul de prezentare CibeRO': 'Play the CibeRO introduction video', 'Coperta videoclipului de prezentare CibeRO': 'CibeRO introduction video cover', 'Redă videoclipul: Cum arată activitatea reală în domeniul de livrări': 'Play the video: What real delivery work looks like', 'Coperta videoclipului despre activitatea reală în livrări': 'Video cover: real delivery work', 'Cum arată activitatea reală în domeniul de livrări — CibeRO': 'What real delivery work looks like — CibeRO', 'Redă videoclipul: Ghid de început și activitatea reală': 'Play the video: Getting started guide and real delivery work', 'Coperta videoclipului: ghid de început și activitatea reală': 'Video cover: getting started guide and real delivery work', 'Ghid de început și activitatea reală — CibeRO': 'Getting started guide and real delivery work — CibeRO', 'Tabel comparativ pentru Bolt Food, Glovo și Wolt': 'Comparison table for Bolt Food, Glovo and Wolt', '4 din 5': '4 out of 5', '4.5 din 5': '4.5 out of 5',
    'O parte din cheltuieli se întoarce la tine.': 'Part of your expenses comes back to you.', 'Curierii eligibili pot primi': 'Eligible couriers can receive', 'pentru servicii și achiziții aferente activității de livrare.': 'for services and purchases related to delivery work.', 'Faci achiziția': 'Make the purchase', 'Alegi serviciile sau produsele necesare activității tale de livrare.': 'Choose the services or products needed for your delivery activity.', 'Ceri bonul sau factura': 'Request the receipt or invoice', 'Documentul trebuie emis cu CUI-ul flotei.': 'The document must be issued with the fleet’s VAT ID.', 'Primești decontarea': 'Receive the reimbursement', 'După procesare, îți trimitem 5% din sumă la următoarele plăți.': 'After processing, we send 5% of the amount with your next payments.', 'Decontarea se aplică documentelor justificative aferente activității de livrare.': 'The reimbursement applies to supporting documents related to delivery work.',
    'Implicarea merită celebrată.': 'Commitment deserves to be celebrated.', 'Curierii înregistrați în flotă pot participa la campaniile CibeRO, create pentru a recompensa activitatea, consecvența și rezultatele bune.': 'Couriers registered with the fleet can take part in CibeRO campaigns, created to reward activity, consistency and strong results.', 'Campanie extinsă': 'Extended campaign', 'Premii pentru cei mai implicați curieri, pe termen lung.': 'Long-term prizes for the most committed couriers.', 'Campanie săptămânală': 'Weekly campaign', 'Tombolă': 'Raffle', 'Fiecare 500 lei înseamnă o șansă în plus la câștig.': 'Every 500 RON means one extra chance to win.', 'Premii, bonusuri și comision 0% — detaliile campaniilor active sunt actualizate pe pagina dedicată.': 'Prizes, bonuses and 0% commission — the details of active campaigns are updated on the dedicated page.', 'Vezi campaniile active': 'See active campaigns',
    'Claritate pentru fiecare plan al tău.': 'Clarity for every one of your plans.', 'Oferim tuturor curierilor acces complet gratuit la': 'We offer every courier completely free access to', 'consultanță financiară personalizată, 1 la 1.': 'personalised one-to-one financial consultancy.', 'Beneficiul este disponibil inclusiv pentru curierii care colaborează prin PFA sau SRL.': 'This benefit is also available to couriers working through a sole trader business or limited company.', 'Consultantul te poate ajuta cu:': 'Your consultant can help with:', 'Credite & rate': 'Loans & instalments', 'Credite și refinanțări': 'Loans and refinancing', 'Reducerea sau optimizarea ratei lunare': 'Reducing or optimising your monthly instalment', 'Rambursarea anticipată a creditelor': 'Early loan repayment', 'Casă & protecție': 'Home & protection', 'Finanțarea unei locuințe': 'Home financing', 'RCA și CASCO': 'Car insurance (RCA and CASCO)', 'Asigurarea locuinței, sănătății și familiei': 'Home, health and family insurance', 'Familie & viitor': 'Family & future', 'Economii și investiții pentru copii': 'Savings and investments for children', 'Economii pentru pensie și viitor': 'Savings for retirement and the future', 'Planul tău': 'Your plan', 'Organizarea veniturilor și cheltuielilor': 'Organising income and expenses', 'Un plan financiar potrivit obiectivelor tale': 'A financial plan suited to your goals', 'Serviciul este complet gratuit pentru curierii noștri.': 'The service is completely free for our couriers.',
    'Construiește ceva pe numele tău.': 'Build something in your own name.', 'Transformă activitatea de curier într-un job pe cont propriu: continui colaborarea cu noi în condiții mai avantajoase și îți duci activitatea la următorul nivel.': 'Turn courier work into self-employment: continue working with us on more favourable terms and take your activity to the next level.', 'Comision mai mic': 'Lower commission', 'Comisionul scade imediat după activarea colaborării pe PFA, astfel încât rămâi cu mai mulți bani din activitate.': 'Commission decreases immediately after activating your sole trader collaboration, so you keep more of your earnings.', 'Autofactura este emisă de noi': 'We issue the self-invoice', 'Nu trebuie să emiți facturi săptămânal. Noi ne ocupăm de autofactură, iar tu continui să livrezi fără această bătaie de cap.': 'You do not need to issue weekly invoices. We handle the self-invoice while you continue delivering without this hassle.', 'O lună SOLO din partea noastră': 'One month of SOLO on us', 'După prima lună completă de activitate cu noi pe PFA, îți achităm o lună de abonament SOLO.': 'After your first full month of activity with us as a sole trader, we pay for one month of SOLO subscription.', 'Istoric financiar propriu': 'Your own financial history', 'Veniturile se înregistrează pe PFA-ul tău: îți construiești rulaj și poți demonstra veniturile obținute.': 'Earnings are recorded on your sole trader business: you build turnover and can prove your income.', 'Mai multe opțiuni': 'More options', 'Poți aplica pentru leasing auto sau alte forme de finanțare, în funcție de eligibilitate.': 'You can apply for car leasing or other financing options, depending on eligibility.', 'Control & continuitate': 'Control & continuity', 'Îți gestionezi activitatea pe numele tău și beneficiezi în continuare de suport, rapoarte, plăți și acces la platforme.': 'You manage your activity in your own name and continue to benefit from support, reports, payments and access to platforms.', 'Cheltuieli ale activității': 'Business expenses', 'Poți înregistra cheltuieli justificate.': 'You can record eligible expenses.', 'În funcție de regulile fiscale și de documentele justificative.': 'Subject to tax rules and supporting documents.', 'Combustibil': 'Fuel', 'Reparații & întreținere': 'Repairs & maintenance', 'Telefon & internet': 'Phone & internet', 'Echipamente de livrare': 'Delivery equipment', 'Costuri pentru vehicul': 'Vehicle costs', 'Alte cheltuieli necesare': 'Other necessary expenses', 'Fă trecerea la PFA, plătește un comision mai mic și construiește ceva pe numele tău.': 'Move to a sole trader business, pay a lower commission and build something in your own name.', 'Vreau să deschid un PFA': 'I want to open a sole trader business',
  });
  Object.assign(translations, {
    'Deschide propria flotă': 'Build your own fleet',
    'Colaborare PFA & SRL': 'PFA & SRL collaboration',
    'Taxe și venituri': 'Fees and earnings',
    'Orașe active': 'Active cities',
    'Compară platformele': 'Compare platforms',
    'Explorează CibeRO': 'Explore CibeRO',
    'Orașe active în rețeaua CibeRO': 'Active cities in the CibeRO network',
    'Flotă de curieri cu acoperire națională în România, în localitățile în care sunt disponibile platformele de livrare.': 'A nationwide courier network in Romania, in locations served by the delivery platforms.',
    'Colaborare curieri PFA și SRL': 'PFA and SRL courier collaboration',
    'Deschide propria flotă de curieri': 'Build your own courier fleet',
    'CibeRO — Delivery Network pentru curieri independenți PFA/SRL și flote partenere, pe Bolt Food, Glovo și Wolt în România. Colaborăm cu persoane care vor să facă curierat la oricare din platforme, cu posibilitatea de activare la toate 3 platformele. De asemenea, colaborăm cu flote deja existente sau în dezvoltare (și tu poți avea una).': 'CibeRO — a Delivery Network for independent PFA/SRL couriers and partner fleets working with Bolt Food, Glovo and Wolt in Romania. We work with people who want to deliver on the platforms, with the option to activate accounts on all three. We also work with existing fleets or ones in development (you can build one, too).'
  });
  Object.assign(translations, {
  "© Powered by CibeRO – 2026 | Toate drepturile rezervate": "© Powered by CibeRO – 2026 | All rights reserved",
  "Site-ul cibero.delivery este operat de CibeRO S.R.L., CUI RO53182698, Nr. Registrul Comerțului J2026005444001, cu sediul în Strada Farului 31, Constanța, România.": "The cibero.delivery website is operated by CibeRO S.R.L., VAT ID RO53182698, Trade Register No. J2026005444001, registered at 31 Farului Street, Constanța, Romania.",
  "CibeRO S.R.L., CUI RO53182698, Nr. Registrul Comerțului J2026005444001, Strada Farului 31, Constanța, România, prelucrează datele persoanelor care folosesc site-ul, solicită înscrierea în flotă sau colaborează cu CibeRO.": "CibeRO S.R.L., VAT ID RO53182698, Trade Register No. J2026005444001, 31 Farului Street, Constanța, Romania, processes the personal data of people who use the website, apply to join the fleet or collaborate with CibeRO."
});
  Object.assign(translations, {
  "Rețeaua CibeRO": "The CibeRO network",
  "Prezentare video CIBERO pentru flote": "CIBERO video presentation for fleets",
  "Contactează administratorul CibeRO pe WhatsApp": "Contact the CibeRO administrator on WhatsApp",
  "Orașe active CibeRO": "Active CibeRO cities",
  "Hartă / Map": "Map",
  "Preferințe de afișare": "Display preferences",
  "CibeRO · PFA, SRL, Flote · Bolt Food, Glovo, Wolt": "CibeRO · PFA, SRL, Fleets · Bolt Food, Glovo, Wolt"
});
  Object.assign(translations, {
  "Pentru colaborarea directă cu CibeRO prin PFA sau SRL, comisionul de flotă este 10%. Acesta este comisionul integral perceput de flotă.": "For direct collaboration with CibeRO as a PFA or SRL, the fleet commission is 10%. This is the full commission charged by the fleet.",
  "Fără alte comisioane suplimentare sau taxe administrative ascunse ori necomunicate. Obligațiile fiscale legale sunt distincte de comisionul flotei.": "No additional fleet commissions or hidden or undisclosed administrative fees. Statutory tax obligations are separate from the fleet commission.",
  "Flotele partenere pot oferi alte forme de colaborare, cu condiții comerciale, comisioane și taxe personalizate pentru fiecare flotă parteneră. Condițiile specifice sunt comunicate înaintea începerii colaborării.": "Partner fleets may offer other collaboration options, with commercial terms, commissions and fees specific to each partner fleet. Specific terms are communicated before collaboration starts.",
  "Aplică prin site pentru a fi contactat de un partener.": "Apply through the website to be contacted by a partner.",
  "Comisionul de 10% include obligațiile fiscale?": "Does the 10% commission include tax obligations?",
  "Nu. Comisionul de 10% este comisionul integral al flotei pentru colaborarea directă PFA/SRL. Obligațiile fiscale legale sunt distincte. Simulatorul scade doar comisionul flotei din brutul estimat, fără a calcula venitul net fiscal.": "No. The 10% is the full fleet commission for direct PFA/SRL collaboration. Statutory tax obligations are separate. The simulator deducts only the fleet commission from estimated gross earnings and does not calculate after-tax income.",
  "Pot colabora dacă nu am PFA sau SRL?": "Can I collaborate without a PFA or SRL?",
  "Comisionul de 10% se aplică și administratorilor de flote?": "Does the 10% commission also apply to fleet administrators?",
  "Nu. Administratorii de flote au condiții comerciale personalizate, stabilite individual. Comisionul de 10% pentru curierii independenți PFA/SRL nu li se aplică automat.": "No. Fleet administrators have individually agreed commercial terms. The 10% commission for independent PFA/SRL couriers does not automatically apply to them.",
  "Detalii despre comisioane și colaborare": "Commission and collaboration details",
  "Condițiile comerciale pentru administratorii de flote se stabilesc individual. Comisionul de 10% pentru curierii independenți PFA/SRL nu se aplică automat administratorilor.": "Commercial terms for fleet administrators are agreed individually. The 10% commission for independent PFA/SRL couriers does not automatically apply to administrators.",
  "PFA · comision 10%": "PFA · 10% commission",
  "Comision de flotă 10%": "10% fleet commission",
  "Colaborarea directă cu CibeRO prin PFA sau SRL are un comision integral de flotă de 10%. Obligațiile fiscale legale sunt distincte.": "Direct collaboration with CibeRO as a PFA or SRL has a full fleet commission of 10%. Statutory tax obligations are separate.",
  "Fă trecerea la PFA și construiește ceva pe numele tău.": "Move to a PFA and build something in your own name.",
  "Continuă activitatea de curier pe cont propriu, prin colaborare directă cu CibeRO pe PFA sau SRL.": "Continue working independently as a courier through direct collaboration with CibeRO as a PFA or SRL.",
  "Comision integral de flotă de 10% pentru curierii independenți PFA/SRL care colaborează direct cu CibeRO. Fără alte comisioane suplimentare sau taxe administrative ascunse ori necomunicate. Obligațiile fiscale legale sunt distincte.": "A full fleet commission of 10% for independent PFA/SRL couriers collaborating directly with CibeRO. No additional fleet commissions or hidden or undisclosed administrative fees. Statutory tax obligations are separate.",
  "Comisioane și forme de colaborare": "Commissions and collaboration options",
  "Flotele partenere pot oferi alte forme de colaborare, cu condiții comerciale, comisioane și taxe personalizate pentru fiecare flotă parteneră. Condițiile specifice sunt comunicate înaintea începerii colaborării. Aplică prin site pentru a fi contactat de un partener.": "Partner fleets may offer other collaboration options, with commercial terms, commissions and fees specific to each partner fleet. Specific terms are communicated before collaboration starts. Apply through the website to be contacted by a partner.",
  "Pentru colaborarea directă cu CibeRO prin PFA sau SRL, comisionul de flotă este 10%. Acesta este comisionul integral perceput de flotă. Fără alte comisioane suplimentare sau taxe administrative ascunse ori necomunicate. Obligațiile fiscale legale sunt distincte de comisionul flotei.": "For direct collaboration with CibeRO as a PFA or SRL, the fleet commission is 10%. This is the full commission charged by the fleet. No additional fleet commissions or hidden or undisclosed administrative fees. Statutory tax obligations are separate from the fleet commission."
});
  translations["detalii despre comisioane și colaborare"] = 'commission and collaboration details';
  Object.assign(translations, {"Colaborare directă PFA/SRL:": "Direct PFA/SRL collaboration:", "comision integral de flotă. Obligațiile fiscale legale sunt distincte.": "full fleet commission. Statutory tax obligations are separate.", "Alte forme prin flote partenere, cu condiții personalizate comunicate înainte de colaborare.": "Other options through partner fleets, with individual terms communicated before collaboration starts."});
  function swap(value, lang) {
    const trimmed = value.trim(); const translated = translations[trimmed];
    return lang === 'en' && translated ? value.replace(trimmed, translated) : value;
  }
  function setLanguage(lang) {
    document.documentElement.lang = lang;
    const pageInfo = {
      "/": ["CibeRO – Bolt Food, Glovo and Wolt courier fleet | PFA, SRL","Nationwide PFA/SRL courier network: full fleet commission of 10% for direct collaboration. Partner fleets with individual terms. Bolt Food, Glovo, Wolt."],
      "/subflote/": ["Start your own courier fleet | CibeRO","Grow a courier fleet with CibeRO Manager, automation and dedicated support. Commercial terms for administrators are agreed individually."],
      "/taxe-si-venituri/": ["How much does a courier earn? Taxes, earnings and fees | CibeRO","Full fleet commission of 10% for PFA/SRL couriers collaborating directly with CibeRO. Estimate earnings and explore partner fleet terms."],
      "/orase/": ["Courier fleet in Romania – Active cities | CibeRO","Find the cities where you can work with CibeRO on Bolt Food, Glovo and Wolt. Nationwide coverage depends on platform availability."],
      "/platforme/": ["Bolt Food vs. Glovo vs. Wolt – Courier comparison | CibeRO","Compare Bolt Food, Glovo and Wolt from a courier’s perspective: flexibility, apps, payments and working terms."],
      "/beneficii/": ["Benefits for PFA and SRL couriers | CibeRO","Fast activation, weekly reports and payments, a courier community, dedicated support and benefits for eligible couriers."],
      "/network/": ["CibeRO Network – Independent couriers and partner fleets","Deliver independently as a PFA or SRL, or manage your own fleet. Explore the CibeRO network and the tools in CibeRO Manager."],
      '/termeni/': ['Terms and Conditions | CibeRO', ''], '/confidentialitate/': ['Privacy & GDPR | CibeRO', ''], '/cookie-uri/': ['Cookie Policy | CibeRO', '']
    };
    const configured = document.querySelector('script[data-seo-locales]');
    const locales = configured ? JSON.parse(configured.textContent) : null;
    const info = locales?.en ? [locales.en.title, locales.en.description] : pageInfo[location.pathname];
    const description = document.querySelector('meta[name="description"]');
    const [title, summary] = lang === 'en' && info ? info : [originalTitle, originalDescription];
    document.title = title;
    if (summary) description?.setAttribute('content', summary);
    const structuredData = document.querySelector('script[data-localized-webpage]');
    if (info?.[1] && structuredData) {
      document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(tag => tag.content = title);
      document.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]').forEach(tag => tag.content = summary);
      document.querySelector('meta[property="og:locale"]')?.setAttribute('content', lang === 'en' ? 'en_GB' : 'ro_RO');
      document.querySelector('meta[property="og:locale:alternate"]')?.setAttribute('content', lang === 'en' ? 'ro_RO' : 'en_GB');
      const data = JSON.parse(originalStructuredData);
      const webpage = data['@graph'].find(node => node['@type'] === 'WebPage');
      Object.assign(webpage, { name: title, description: summary, inLanguage: lang });
      data['@graph'].forEach(node => {
        if (node['@type'] === 'Service') node.description = swap(node.description, lang);
        if (node['@type'] === 'FAQPage') {
          node.inLanguage = lang;
          node.mainEntity.forEach(question => {
            question.name = swap(question.name, lang);
            question.acceptedAnswer.text = swap(question.acceptedAnswer.text, lang);
          });
        }
      });
      structuredData.textContent = JSON.stringify(data);
    }
    document.querySelectorAll('body *').forEach((element) => {
      // Page-specific dictionaries own these nodes, including their nested markup.
      if (['SCRIPT', 'STYLE'].includes(element.tagName) || element.closest('.public-language-switch, [data-i18n], [data-hub-i18n]') || element.hasAttribute('data-i18n-aria')) return;
      Array.from(element.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE).forEach((node) => {
        if (!originals.has(node)) originals.set(node, node.nodeValue);
        node.nodeValue = swap(originals.get(node), lang);
      });
      ['aria-label', 'placeholder', 'alt', 'title', 'data-video-title'].forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;
        let original = attributeOriginals.get(element);
        if (!original) { original = {}; attributeOriginals.set(element, original); }
        if (!(attribute in original)) original[attribute] = element.getAttribute(attribute);
        element.setAttribute(attribute, swap(original[attribute], lang));
      });
    });
    // Shared labels can also live inside shells whose visible copy is page-specific.
    document.querySelectorAll('[data-i18n] [aria-label], [data-i18n] [alt], [data-i18n][aria-label]').forEach(element => {
      ['aria-label', 'alt'].forEach(attribute => {
        const current = element.getAttribute(attribute);
        if (!current) return;
        let original = attributeOriginals.get(element) || {};
        const value = original[attribute] || current;
        if (!translations[value.trim()]) return;
        original[attribute] = value;
        attributeOriginals.set(element, original);
        element.setAttribute(attribute, swap(value, lang));
      });
    });
    controls.forEach((button) => { const active = button.dataset.language === lang; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
    document.querySelector('.public-language-switch')?.setAttribute('aria-label', lang === 'en' ? 'Choose language' : 'Alege limba');
    try { localStorage.setItem(key, lang); } catch {}
    document.dispatchEvent(new CustomEvent('cibero:language-change', { detail: { language: lang } }));
  }
  controls.forEach((button) => button.addEventListener('click', () => {
    setLanguage(button.dataset.language);
    if (document.documentElement.hasAttribute('data-language-prompt')) finishLanguageChoice();
  }));
  let savedLanguage;
  try { savedLanguage = localStorage.getItem(key) || localStorage.getItem('cibero-campaign-language'); } catch {}
  setLanguage(savedLanguage === 'en' ? 'en' : 'ro');
  if (!document.documentElement.hasAttribute('data-language-prompt')) return;
  let previousActivity = 0;
  try { previousActivity = Number(localStorage.getItem(visitKey)) || 0; } catch {}
  if (previousActivity && Date.now() - previousActivity < visitTimeout && ['ro', 'en'].includes(savedLanguage)) {
    finishLanguageChoice();
  } else {
    try { localStorage.removeItem('cibero-welcome-v1'); } catch {}
    languageDialog = document.createElement('dialog');
    languageDialog.className = 'language-welcome';
    languageDialog.setAttribute('aria-labelledby', 'language-welcome-title');
    languageDialog.innerHTML = '<div class="public-language-switch"><h2 id="language-welcome-title"><span lang="ro">Alege limba</span><span lang="en">Choose your language</span></h2><div class="language-welcome-options"><button type="button" data-choose-language="ro"><strong>RO</strong><span lang="ro">Română</span></button><button type="button" data-choose-language="en"><strong>EN</strong><span lang="en">English</span></button></div></div>';
    languageDialog.addEventListener('cancel', event => event.preventDefault());
    languageDialog.querySelectorAll('[data-choose-language]').forEach(button => button.addEventListener('click', () => {
      setLanguage(button.dataset.chooseLanguage);
      finishLanguageChoice();
    }));
    document.body.append(languageDialog);
    languageDialog.showModal();
  }
  function recordActivity() {
    if (languageConfirmed && Date.now() - lastActivity > 60000) rememberVisit();
  }
  window.addEventListener('pointerdown', recordActivity, { passive: true });
  window.addEventListener('keydown', recordActivity);
  window.addEventListener('scroll', recordActivity, { passive: true });
  window.addEventListener('pagehide', () => { if (languageConfirmed) rememberVisit(); });
  window.addEventListener('storage', event => {
    if (event.key !== visitKey || !event.newValue) return;
    let selection;
    try { selection = localStorage.getItem(key); } catch {}
    if (!['ro', 'en'].includes(selection)) return;
    setLanguage(selection);
    if (!languageConfirmed) finishLanguageChoice();
  });
})();
