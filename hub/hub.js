(() => {
  const isSubfleet=document.body.dataset.hubVariant==='subfleet';
  const translations = {
    currentPayment:'Current payment period',byFive:'by 17:00',paymentTimezone:'Fleet calendar · Romania time',
    heroKicker:'CIBERO · COURIER HUB',heroTitle:'Everything you need for courier work, in one place.',heroLead:'Clear information, quick access to support and fleet tools — ready when you need them.',ticketButton:'Open a ticket',exploreButton:'See essential information',liveInfo:'AUTOMATICALLY UPDATED',nextPayment:'Next payment',workPeriod:'Earnings period',paymentSelector:'Select platform',toolsKicker:'QUICK ACCESS',toolsTitle:'How can we help?',toolsIntro:'The most-used information and actions, without searching through old conversations.',supportTitle:'Support and requests',supportBody:'Payments, accounts, documents, reimbursements and other situations.',campaignsTitle:'Campaigns',campaignsBody:'See active campaigns and their conditions.',benefitsTitle:'Other benefits',benefitsBody:'Reimbursement, consultancy and sole trader collaboration.',platformsTitle:'Platform guide',platformsBody:'Compare Bolt Food, Glovo and Wolt.',onboardingTitle:'Onboarding',onboardingBody:'Everything you need before activation.',
    essentialKicker:'FROM THE CIBERO HUB',essentialTitle:'Essential Information.',essentialIntro:'Everything you used in the Telegram menu, reorganized into a clearer and easier-to-use library.',essentialNote:'Spend a few minutes now to get informed — you will save more time later.',calendarTitle:'Payment calendar',calendarSummary:'Choose the poster or the video explanation.',paymentCutoff:'Payments are made on Friday, by 17:00. The displayed periods update automatically after this time.',explainedCalendar:'Watch the explained calendar for all 3 platforms',videosTitle:'Video guides',videosSummary:'Practical steps for Bolt Food and Wolt.',boltPlaylist:'Bolt — complete guide playlist',boltDepositVideo:'Bolt — balance deposit',woltDepositVideo:'Wolt — balance deposit',woltIdVideo:'Wolt — how to find your courier ID',cashTitle:'Cash, balance, deposit and reset',cashSummary:'Essential rules, separated by platform.',platformSelector:'Select platform',boltTitle:'Balance and deposit',boltRule1:'The reset takes place on Sunday at 23:59. The fleet recommends keeping your balance at 0.',boltRule2:'Any remaining amount may be deducted from the next report and may temporarily affect order priority.',boltRule3:'Deposit directly by card in Bolt Courier; avoid bank transfers during the weekend.',glovoTitle:'Cash and balance',glovoRule1:'Glovo’s main reset takes place every Tuesday by 14:00. Deposit the full balance before the reset.',glovoRule2:'At RON 600 in cash balance, cash orders are blocked.',glovoRule3:'Deposit at SelfPay stations, with instant balance updates.',woltTitle:'Cash and reset day',woltRule1:'The reset takes place on the 7th, 15th, 22nd and last day of the month, at 23:59.',woltRule2:'At an outstanding balance of RON 500 or more, orders are blocked until it is fully covered.',woltRule3:'Deposit through Aircash; create the account using the details associated with your Wolt account.',woltRule4:'Do not deposit on the 1st, 8th, 16th or 23rd, to avoid a possible double deduction.',depositGuide:'See the deposit guide',selfpayLocations:'Find a SelfPay station',openAircash:'Open Aircash',faqTitle:'Official platform FAQ',faqSummary:'Answers published directly by Bolt, Glovo and Wolt.',faqCaveat:'Some official sections may not be fully up to date. For fleet procedures, use the updated information in this Hub.',gearTitle:'Official bags and gear',gearSummary:'The official stores of all three platforms.',
    communityKicker:'STAY CONNECTED',communityTitle:'The CibeRO community is on WhatsApp.',communityBody:'General discussions and help between couriers are in the community group. Important news is published separately in the announcements channel.',communityButton:'Community group',announcementsButton:'Announcements channel',nextKicker:'COMING TO THE HUB',nextTitle:'A personal account for every member.',nextIntro:'This area will be connected after we define authentication and migrate data from the Telegram system.',profileTitle:'Verified profile',profileBody:'Phone, city, platforms and seniority, protected by authentication.',requestsTitle:'Requests and status',requestsBody:'Data updates, approvals and history in one flow.',remindersTitle:'Personal reminders',remindersBody:'Preferences for payments, reset dates and WhatsApp notifications.',versionNote:'This is the first informational version of the Hub. It does not yet collect or display personal data.'
  };
  Object.assign(translations,{
    hubTitle:'CIBERO Hub',
    hubSubtitle:'Information and resources for CibeRO couriers.',
    hubKicker:'CIBERO · COURIER TOOLS',
    paymentDate:'Payment date',
    paymentPeriod:'Payment period',
    paymentsCategory:'Payment calendar',
    subfleetSupportTitle:'Support and requests',
    subfleetTicketTitle:'Open a ticket',
    subfleetTicketBody:'Send a request to the support team.',
    subfleetVehicleTitle:'Change vehicle',
    subfleetVehicleBody:'Update the vehicle you use for deliveries.',
    subfleetVehiclePrompt:'Choose the platform where you want to change your vehicle',
    appsCategory:'Official mobile apps',
    appsSelector:'Select the courier platform',
    downloadBoltIos:'Download Bolt Food from the App Store',
    downloadBoltAndroid:'Download Bolt Food from Google Play',
    downloadGlovoIos:'Download Glovo Rider from the App Store',
    downloadGlovoAndroid:'Download Glovo Rider from Google Play',
    downloadWoltIos:'Download Wolt Partner from the App Store',
    downloadWoltAndroid:'Download Wolt Partner from Google Play',
    downloadControlFleetAndroid:'Download ControlFleet from Google Play',
    guidesCategory:'Cash, balance, deposit and reset',
    videosCategory:'Video guides and tutorials',
    toolsCategory:'Tools, resources and support',
    whatsappCategory:'Announcements and Communication - WhatsApp',
    quickCalendar:'Calendar',quickVideos:'Video',quickReimbursement:'Reimbursement',
    nextPaymentSummary:'Payment date, covered period and next reset.',
    nextPaymentLabel:'Next payment:',
    paymentPeriodLabel:'For earnings collected during',
    paymentResetLabel:'RESET: Deposit the full balance by',
    paymentResetGlovoLabel:'RESET: Deposit the full balance by',
    calendarFormatSelector:'Choose the calendar format',
    posterOption:'Poster',
    openCalendarYoutube:'View payment calendar',
    calendarVideoTitle:'Payment calendar explained for Bolt Food, Glovo and Wolt',
    essentialTitle:'Tools and information for couriers',
    essentialIntro:'Calendars, guides and answers for your daily work. Choose the category you need.',
    fleetPlatform:'Fleet platform',
    paymentMenu:'Next payment',
    woltPaymentDelay:'Payment may be delayed by a few days while late reports are processed.',
    referralTitle:'Referral',
    supportCardBody:'Send a ticket for requests, changes and help.',
    campaignsCardBody:'Active CibeRO campaigns.',
    benefitsCardBody:'Your partnership benefits.',
    referralCardBody:'Refer a friend and both of you earn.',
    reimbursementTitle:'5% Reimbursement',
    reimbursementCardBody:'Get money back on your work expenses.',
    reimbursementSummary:'The full procedure, eligibility and receipt submission.',
    reimbursementIntro:'💰 The 5% reimbursement is available only to eligible couriers, for services and purchases related to delivery work.',
    reimbursementCui:'🧾 The company tax ID is: <strong><code>RO53182698</code></strong>',
    reimbursementPrompt:'✅ For accurate information, use the options below.',
    reimbursementHowTitle:'How reimbursement works',
    reimbursementHow1:'ℹ️ Whenever you purchase products or services related to delivery work, ask the merchant to add the company tax ID to the receipt/invoice.',
    reimbursementHow2:'🧾 The company tax ID is: <strong><code>RO53182698</code></strong>',
    reimbursementHow3:'ℹ️ The reimbursement cycle is monthly. From the beginning to the end of a month, collect all receipts. At the beginning of the following month, submit the receipts from the previous month.',
    reimbursementHow4:'👀 Example: collect receipts from the beginning of August through the end of August. The receipts are submitted at the beginning of September.',
    reimbursementHow5:'ℹ️ The procedure differs by city. You can find city-specific information in the “Procedure by city” section below.',
    reimbursementCityTitle:'Procedure by city',
    reimbursementCityPrompt:'For which city do you need reimbursement information?',
    reimbursementIasi1:'1️⃣ At the end of the month, place all eligible receipts in an envelope and write your full name on it.',
    reimbursementIasi2:'2️⃣ Go to <strong><a href="https://maps.app.goo.gl/YsLnCGx84XkjUiam8" target="_blank" rel="noopener noreferrer"><code>Strada Tudor Vladimirescu 2a, 700259 Iași</code></a></strong> and leave the envelope in the mailbox <strong><u>marked 2A.</u></strong>',
    reimbursementIasi3:'⚠️ The receipt envelope may be left earlier, but <strong><u>no later</u></strong> than the 2nd day of the following month.',
    reimbursementConstanta1:'1️⃣ At the end of the month, place all eligible receipts in an envelope and write your full name on it.',
    reimbursementConstanta2:'2️⃣ Deliver the envelope to the office at: <strong><a href="https://maps.app.goo.gl/JG4tLVszZ9cjBivE7" target="_blank" rel="noopener noreferrer"><code>Strada Farului 31, 900607, Constanța</code></a></strong>',
    reimbursementConstanta3:'⚠️ The receipt envelope may be submitted earlier, but <strong><u>no later</u></strong> than the 7th day of the month.',
    reimbursementRestTitle:'Rest of the country',
    reimbursementRest1:'1️⃣ Scan all receipts into a single PDF file. You can use the Genius Scan app for scanning.',
    reimbursementRest2:'2️⃣ Download the Genius app, scan all receipts, save everything as a single PDF and send it using <a href="https://eatsdelivery.bolt.host/modify" target="_blank" rel="noopener noreferrer">this form</a> - Reimbursements.',
    reimbursementPaymentTitle:'When do I receive the reimbursement money',
    reimbursementPayment1:'✅ If you followed all steps and submitted the receipts correctly, you will receive the money around the middle of the following month, on the fleet payment day (Friday).',
    reimbursementPayment2:'👀 Example: You submit the receipts collected in August at the beginning of September. You will receive the money for those receipts around the middle of September.',
    reimbursementCoveredTitle:'What the fleet reimburses',
    reimbursementCovered1:'👉 everything related to the vehicle used - repairs, spare parts, fuel, instalments, rental, <em>useful</em> accessories, etc.',
    reimbursementCovered2:'👉 everything related to official equipment (Bolt/Glovo/Wolt) used for delivery work - bag, jacket, accessories, protective equipment, etc.',
    consultingTitle:'Financial consultancy',
    consultingCardBody:'Talk to a consultant for free, one-to-one.',
    consultingBack:'Back to Hub',
    dialogBack:'Back to Hub',mobileHubHome:'Main site',
    consultingIntroTitle:'Talk directly with a consultant',
    consultingIntroBody:'You have free access to personalized financial consultancy, including if you work through a sole trader or company.',
    consultingHelpLabel:'The consultant can help you make clearer decisions about:',
    consultingCreditTitle:'Loans and monthly payments',
    consultingCreditBody:'Refinancing, monthly payment optimization and early repayment.',
    consultingProtectionTitle:'Home and protection',
    consultingProtectionBody:'Home financing, motor insurance and cover for your home, health or family.',
    consultingFutureTitle:'Savings and the future',
    consultingFutureBody:'Savings for children, retirement and long-term goals.',
    consultingPlanTitle:'Personal financial plan',
    consultingPlanBody:'Organizing income and expenses into a plan suited to your goals.',
    consultingCompensationTitle:'Compensation claims',
    consultingCompensationBody:'Guidance on claim files, required documents and requesting compensation from the insurer.',
    consultingFree:'<strong>The service is free for CibeRO couriers.</strong> When you contact the consultant, mention that you are a courier in our fleet.',
    consultingWhatsapp:'Contact the consultant',
    consultingWhatsappAria:'Contact the consultant on WhatsApp',
    platformsGroupTitle:'PLATFORMS',
    platformsGroupMeta:'BOLT FOOD | GLOVO | WOLT',
    paymentsGroupTitle:'PAYMENTS',
    benefitsGroupTitle:'BENEFITS',
    pfaTitle:'SOLE TRADER - LOWER FEE',
    pfaCardBody:'Work independently under more favorable conditions.',
    pfaIntroTitle:'Your work, under your own business',
    pfaIntroBody:'Continue working with us under more favorable conditions and build something in your own name.',
    pfaLowerFeeTitle:'Lower fleet fee',
    pfaLowerFeeBody:'The fee decreases after your sole trader collaboration becomes active, so you keep more of your earnings.',
    pfaInvoiceTitle:'We issue the self-billing invoice',
    pfaInvoiceBody:'We handle the weekly self-billing invoice, so you do not need to issue invoices yourself.',
    pfaSoloTitle:'One month of SOLO from us',
    pfaSoloBody:'After your first full month working through a sole trader, we pay for one month of your SOLO subscription.',
    pfaHistoryTitle:'Your own financial history',
    pfaHistoryBody:'Build turnover, prove your income and apply for financing, subject to eligibility.',
    pfaExpensesTitle:'Expenses you can record',
    pfaExpensesBody:'Depending on tax rules and supporting documents: fuel, repairs, phone and internet, delivery gear, vehicle costs and other business expenses.',
    pfaFooter:'<strong>The sole trader business is yours.</strong> Manage income and expenses in your own name while retaining support, reports, payments and platform access.',
    pfaCta:'Open your sole trader business',
    reimbursementNotCoveredTitle:'What the fleet does NOT reimburse',
    reimbursementNotCovered1:'👉 Any products/services purchased for personal use and not directly related to delivery work - regular clothes, meals, coffee, snacks, fines/personal taxes, phone, etc.',
    cashKnowTitle:'What you need to know ↓',
    cashDoTitle:'What you need to do ↓',
    resetRecommendationsTitle:'Reset and recommendations',
    resetDepositTitle:'Reset and deposit',
    boltCashIntro:'Always make sure you have the cash amount in your wallet when you go out for deliveries, so you can pay at pickup when needed without issues.',
    boltCashRule1:'Do not change the balance amount in the app. If necessary, first contact in-app support and ask them to make the change, to prevent difficulties or later issues caused by changing the balance yourself.',
    boltCashRule2:'On Bolt, depositing is not mandatory during the week, since you receive orders that require payment at pickup. You can restore your balance at this pace.',
    boltCashRule3:'If your balance goes beyond -250 lei, do not worry. Orders where you would receive cash from the customer will no longer be assigned until your balance drops below the threshold. You will easily restore the balance through the next orders where you pay at pickup.',
    boltCashRule4:'During the week, you can keep the money in circulation. Every <strong>Sunday</strong> at <strong>23:59</strong>, depositing the full balance is mandatory.',
    mandatoryDepositTitle:'Mandatory full balance deposit',
    boltCashRule5:'If you make plans and will not deliver for a few days, cover the full balance so that you do not leave an outstanding amount for an extended period. <strong>Platforms do not like this.</strong>',
    boltCashRule6:'<em>Cash tips received from customers stay in your pocket.</em>',
    glovoCashRule:'<strong>If your cash balance reaches RON 600, cash orders will be blocked.</strong> Deposit frequently to keep your balance at an optimal level.',
    glovoResetRule1:'Glovo’s main reset takes place every <strong>Tuesday by 14:00</strong>. Deposit the full balance before the reset.',
    glovoDepositRule:'Deposits can be made at any SelfPay station, and the balance updates instantly.',
    glovoSelfPayGuideTitle:'SelfPay deposit guide',
    glovoSelfPayGuide:'SelfPay stations are available in many supermarkets and shops (Profi, Kaufland etc.). To deposit, go to a SelfPay station, search for <strong>“Glovo”</strong> on the screen, enter your courier code (available in the Glovo courier app), then insert the banknotes. <strong>The balance updates instantly.</strong>',
    woltCashRule:'If you reach an outstanding amount of <strong>500 lei</strong> in the balance or more, orders will be blocked and you will not be able to go online until you cover the amount <strong>IN FULL</strong>.',
    woltResetRule1:'The fiscal periods are: <strong>01–07, 08–15, 16–22 and 23–the last day of the month</strong> (28/29/30/31).',
    woltResetAction:'Deposit the full balance on reset days — the <strong>7th, 15th, 22nd and last day of the month</strong> — by <strong>23:59</strong>.',
    woltNoNextDayDeposit:'Do not make deposits on the day after a reset — the 1st, 8th, 16th and 23rd — because the amount may be withheld twice.',
    woltAircashAccountSetup:'When creating your Aircash account, use the same email address and phone number associated with your Wolt courier account.',
    woltDepositRule2:'Do not use <strong>Abon</strong> for deposits. This method is no longer valid.',
    woltDepositInfo:'Depositing through Aircash updates your balance instantly. You can deposit by card directly in Aircash or with cash at PayPoint, Un-doi Centru de plăți, Kaseria, StartPay and Inmedio.',
    woltDepositGuide:'Watch the deposit video guide',
    aircashLocations:'See Aircash locations',
    appsDialogTitle:'Choose a platform and device',
    paymentsDialogTitle:'Payment calendar',
    cashDialogTitle:'Cash rules and deposit guide',
    reimbursementDialogTitle:'See how the 5% reimbursement works',
    faqDialogTitle:'Choose the platform whose FAQ you want to view',
    faqDialogCaveat:'Some information may not be up to date.',
    gearDialogTitle:'Choose an online equipment store',
    gearDialogNote:'Bags, helmets, gloves and other useful equipment and accessories.',
    whatsappDialogTitle:'Choose the WhatsApp channel you\u00a0want\u00a0to\u00a0open'
  });
  if(isSubfleet)Object.assign(translations,{
    hubTitle:'Courier Hub',
    hubSubtitle:'Information and resources for partner couriers.',
    subfleetReimbursementSummary:'General guidance; ask your fleet administrator for the details.',
    subfleetReimbursementIntro:'💰 The 5% reimbursement is available only to eligible couriers, for services and purchases related to delivery work.',
    subfleetReimbursementCui:'🧾 Ask your fleet administrator which company tax ID to use for reimbursement.',
    subfleetReimbursementHow1:'ℹ️ Whenever you purchase products or services related to delivery work, ask the merchant to add the company tax ID to the receipt/invoice.',
    subfleetReimbursementHow2:'🧾 Use only the company tax ID provided by your fleet administrator and keep the supporting documents.',
    subfleetReimbursementHow3:'📅 Your fleet sets the deadline, submission method and payment date.'
  });
  function createGroupHeadingArrow(){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.classList.add('hub-group-heading-arrow');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('fill','none');
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M12 3v17M5.5 13.5 12 20l6.5-6.5');
    svg.append(path);
    return svg;
  }
  function populateGroupHeading(heading,key,text,meta=''){
    const copy=document.createElement('span');
    copy.className='hub-group-heading-copy';
    const label=document.createElement('span');
    label.dataset.hubI18n=key;
    label.textContent=text;
    copy.append(label);
    if(meta){
      const detail=document.createElement('small');
      detail.dataset.hubI18n='platformsGroupMeta';
      detail.textContent=meta;
      copy.append(detail);
    }
    heading.replaceChildren(createGroupHeadingArrow(),copy,createGroupHeadingArrow());
    return heading;
  }
  function createGroupHeading(key,text,meta=''){
    const heading=document.createElement('h2');
    heading.className='hub-group-heading';
    populateGroupHeading(heading,key,text,meta);
    return heading;
  }
  function organizeHub(){
    const list=document.querySelector('.hub-essential-list');
    if(!list)return;
    const supportHeading=document.querySelector('.hub-subfleet-support h2');
    if(supportHeading){
      const key=supportHeading.dataset.hubI18n||'subfleetSupportTitle';
      const text=supportHeading.textContent.trim();
      delete supportHeading.dataset.hubI18n;
      supportHeading.classList.add('hub-group-heading','hub-group-heading-support');
      populateGroupHeading(supportHeading,key,text);
    }
    const byId=id=>document.getElementById(id);
    const platformNodes=['plati','aplicatii-mobile','faq-platforme','echipament-oficial','reguli-cash-si-reset'].map(byId).filter(Boolean);
    const reimbursement=byId('decontare');
    const whatsapp=byId('comunicare-whatsapp');
    const videos=byId('ghiduri-video');
    const videosInPlatforms=videos?.classList.contains('hub-category-accordion');
    if(videosInPlatforms)platformNodes.push(videos);
    const platformHeading=createGroupHeading('platformsGroupTitle','PLATFORME','BOLT FOOD | GLOVO | WOLT');
    const benefitsHeading=createGroupHeading('benefitsGroupTitle','BENEFICII');
    let benefitsList=list.querySelector('.hub-essential-actions');
    if(!benefitsList){
      benefitsList=document.createElement('div');
      benefitsList.className='hub-action-grid hub-essential-actions';
    }
    benefitsList.classList.add('hub-benefits-list');
    const orderedBenefits=isSubfleet
      ? [reimbursement]
      : ['campaigns','consulting','referral'].map(key=>document.querySelector(`[data-benefit-card="${key}"]`)).concat(reimbursement,document.querySelector('[data-benefit-card="pfa"]'));
    benefitsList.replaceChildren(...orderedBenefits.filter(Boolean));
    let divider=byId('instrumente-si-suport');
    if(!divider||divider===list){
      divider=document.createElement('div');
      divider.className='hub-tools-divider';
      divider.setAttribute('aria-hidden','true');
    }
    divider.classList.add('hub-final-divider');
    list.replaceChildren(
      platformHeading,...platformNodes,
      benefitsHeading,benefitsList,
      divider,...(whatsapp?[whatsapp]:[]),...(videos&&!videosInPlatforms?[videos]:[])
    );
  }
  organizeHub();
  const formatDialogHeading=value=>String(value||'').replace(/(\p{L})-(?=\p{L})/gu,'$1\u2011');
  const categoryDialogCopy={
    'aplicatii-mobile':{
      titleKey:'appsDialogTitle',
      title:'Alege platforma și dispozitivul'
    },
    plati:{
      titleKey:'paymentsDialogTitle',
      title:'Calendar de plăți'
    },
    'reguli-cash-si-reset':{
      titleKey:'cashDialogTitle',
      title:'Regulile Cash și Ghid de Depunere'
    },
    decontare:{
      titleKey:'reimbursementDialogTitle',
      title:'Află cum funcționează decontarea de 5%'
    },
    'faq-platforme':{
      titleKey:'faqDialogTitle',
      title:'Alege platforma pentru care vrei să vezi FAQ',
      caveatKey:'faqDialogCaveat',
      caveat:'Unele informații s-ar putea să nu fie de actualitate.'
    },
    'echipament-oficial':{
      titleKey:'gearDialogTitle',
      title:'Alege magazinul online de echipament',
      noteKey:'gearDialogNote',
      note:'Genți, căști, mănuși și alte echipamente sau accesorii utile.'
    },
    'comunicare-whatsapp':{
      titleKey:'whatsappDialogTitle',
      title:'Alege canalul WhatsApp pe care vrei\u00a0să\u2011l\u00a0deschizi'
    }
  };
  function prioritizeCashDeposit(content){
    const boltDeadline=content.querySelector('[data-rule-platform="bolt"] .hub-cash-deadline-guide');
    const glovoRule=content.querySelector('[data-rule-platform="glovo"]');
    const glovoDeadline=glovoRule?.querySelector('.hub-cash-fact-deadline');
    if(boltDeadline&&glovoDeadline){
      const description=glovoDeadline.innerHTML;
      const body=document.createElement('div');
      const title=boltDeadline.querySelector('[data-hub-i18n="mandatoryDepositTitle"]').cloneNode(true);
      const paragraph=document.createElement('p');
      paragraph.dataset.hubI18nHtml='glovoResetRule1';
      paragraph.innerHTML=description;
      body.append(title,paragraph);
      glovoDeadline.removeAttribute('data-hub-i18n-html');
      glovoDeadline.classList.add('hub-cash-deadline-guide');
      glovoDeadline.replaceChildren(boltDeadline.querySelector('.hub-cash-deadline-icon').cloneNode(true),body);
      glovoRule.querySelector('.hub-cash-facts').prepend(glovoDeadline);
    }
    content.querySelectorAll('[data-rule-platform]').forEach(rule=>{
      const deadline=rule.querySelector('.hub-cash-deadline-guide');
      const actions=rule.querySelector('.hub-cash-head .hub-rule-actions');
      const body=deadline?.querySelector(':scope > div');
      if(body&&actions)body.append(actions);
    });
  }
  const categoryDialogs=new Map();
  document.querySelectorAll('.hub-category-accordion').forEach(category=>{
    const summary=category.querySelector(':scope > summary');
    const content=category.querySelector(':scope > .hub-category-content');
    const sourceTitle=summary?.querySelector('.hub-category-title');
    if(!summary||!content||!sourceTitle||!category.id)return;
    category.open=false;
    summary.setAttribute('role','button');
    summary.setAttribute('aria-haspopup','dialog');
    summary.setAttribute('aria-controls',`${category.id}-dialog`);
    summary.querySelector(':scope > i')?.replaceChildren('→');
    const dialog=document.createElement('dialog');
    dialog.id=`${category.id}-dialog`;
    dialog.className=`hub-category-dialog ${[...category.classList].filter(name=>name!=='hub-category-accordion').join(' ')}`;
    dialog.setAttribute('aria-labelledby',`${category.id}-dialog-title`);
    const shell=document.createElement('div');
    shell.className='hub-category-dialog-shell';
    const back=document.createElement('button');
    back.className='hub-category-dialog-back';
    back.type='button';
    back.dataset.categoryDialogClose='';
    back.innerHTML='<span aria-hidden="true">←</span><span data-hub-i18n="dialogBack">Înapoi la Hub</span>';
    const copy=categoryDialogCopy[category.id]||{
      titleKey:sourceTitle.dataset.hubI18n,
      title:sourceTitle.textContent.trim()
    };
    const heading=document.createElement('div');
    heading.className='hub-category-dialog-intro';
    const title=document.createElement('h2');
    title.id=`${category.id}-dialog-title`;
    title.textContent=formatDialogHeading(copy.title);
    if(copy.titleKey)title.dataset.hubI18n=copy.titleKey;
    heading.append(title);
    if(copy.note){
      const note=document.createElement('p');
      note.textContent=copy.note;
      note.dataset.hubI18n=copy.noteKey;
      heading.append(note);
    }
    let caveat=null;
    if(copy.caveat){
      caveat=document.createElement('aside');
      caveat.className='hub-dialog-caveat';
      caveat.innerHTML='<span aria-hidden="true">i</span><p></p>';
      const caveatText=caveat.querySelector('p');
      caveatText.textContent=copy.caveat;
      caveatText.dataset.hubI18n=copy.caveatKey;
    }
    if(category.id==='reguli-cash-si-reset')prioritizeCashDeposit(content);
    content.classList.add('hub-category-dialog-content');
    const calendarTemplate=category.id==='plati'?content.querySelector('.hub-calendar-button'):null;
    if(calendarTemplate){
      content.querySelectorAll('.hub-pay-row').forEach((row,index)=>{
        const action=index===0?calendarTemplate:calendarTemplate.cloneNode(true);
        action.classList.add('hub-pay-card-calendar');
        row.querySelector('.hub-pay-brand')?.append(action);
        const brand=row.querySelector('.hub-pay-brand');
        const platformHeading=document.createElement('div');
        platformHeading.className='hub-pay-platform-heading';
        platformHeading.append(brand.querySelector('img'),brand.querySelector('h3'));
        const browser=document.createElement('div');
        browser.className='hub-pay-browser';
        browser.innerHTML='<div class="hub-pay-browser-controls"><button type="button" data-payment-step="-1"><span aria-hidden="true">←</span></button><button type="button" data-payment-current aria-live="polite"></button><button type="button" data-payment-step="1"><span aria-hidden="true">→</span></button></div>';
        brand.prepend(platformHeading,browser);
        const reminder=document.createElement('span');
        reminder.dataset.paymentReminder='';
        row.querySelector('.hub-pay-reset .hub-pay-sentence').append(reminder);
        const platform=row.dataset.paymentCard;
        const reset=row.querySelector('.hub-pay-reset');
        const resetLink=document.createElement('a');
        resetLink.className=reset.className;
        resetLink.href=platform==='glovo'?'https://cibero.delivery/hub/#reguli-cash-si-reset/glovo':document.querySelector(`[data-rule-platform="${platform}"] .hub-rule-actions .hub-youtube-button`).href;
        resetLink.target='_blank';
        resetLink.rel='noopener noreferrer';
        resetLink.append(...reset.childNodes);
        const guide=document.createElement('span');
        guide.className='hub-pay-reset-guide';
        resetLink.append(guide);
        reset.replaceWith(resetLink);
      });
    }
    shell.append(back,heading,...(caveat?[caveat]:[]),content);
    if (category.id==='plati' && content.querySelector('.preview-calendar')) {
      const themeSlot=document.createElement('div');
      themeSlot.className='hub-calendar-theme';
      themeSlot.dataset.themeSwitch='';
      heading.after(themeSlot);
    }
    dialog.append(shell);
    category.after(dialog);
    categoryDialogs.set(category.id,{section:category.id,category,summary,dialog,back,shell});
  });
  const nodes=[...document.querySelectorAll('[data-hub-i18n]')];
  const originals=new Map(nodes.map(node=>[node,node.textContent]));
  const htmlNodes=[...document.querySelectorAll('[data-hub-i18n-html]')];
  const htmlOriginals=new Map(htmlNodes.map(node=>[node,node.innerHTML]));
  const ariaNodes=[...document.querySelectorAll('[data-hub-i18n-aria]')];
  const ariaOriginals=new Map(ariaNodes.map(node=>[node,node.getAttribute('aria-label')]));
  const titleNodes=[...document.querySelectorAll('[data-hub-i18n-title]')];
  const titleOriginals=new Map(titleNodes.map(node=>[node,node.getAttribute('title')]));
  const description=document.querySelector('meta[name="description"]');
  const originalDescription=description?.content;
  let language=document.documentElement.lang==='en'?'en':'ro';
  const DAY=86400000;
  const dateFromParts=(year,month,day)=>new Date(Date.UTC(year,month-1,day,12));
  const addDays=(date,days)=>new Date(date.getTime()+days*DAY);
  const getParts=date=>({year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate()});
  const daysInMonth=(year,month)=>new Date(Date.UTC(year,month,0)).getUTCDate();
  const formatDate=date=>new Intl.DateTimeFormat(language==='en'?'en-GB':'ro-RO',{day:'numeric',month:'long',...(date.getUTCFullYear()!==bucharestNow().year?{year:'numeric'}:{}),timeZone:'UTC'}).format(date);
  const formatWeekdayDate=date=>new Intl.DateTimeFormat(language==='en'?'en-GB':'ro-RO',{weekday:'long',day:'numeric',month:'long',...(date.getUTCFullYear()!==bucharestNow().year?{year:'numeric'}:{}),timeZone:'UTC'}).format(date);
  function bucharestNow(){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bucharest',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const value=type=>parts.find(part=>part.type===type)?.value;const weekdays={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};return{year:Number(value('year')),month:Number(value('month')),day:Number(value('day')),hour:Number(value('hour')),minute:Number(value('minute')),weekday:weekdays[value('weekday')]};}
  function weeklyPaymentSchedule(now){
    const today=dateFromParts(now.year,now.month,now.day);
    const monday=addDays(today,-((now.weekday+6)%7));
    const sunday=addDays(monday,6);
    // Keep the payout period through Friday; its cash deadline follows the current week.
    const periodStart=now.weekday===0||now.weekday===6?monday:addDays(monday,-7);
    return{start:periodStart,end:addDays(periodStart,6),payment:addDays(periodStart,11),reset:sunday};
  }
  function woltFiscalPeriod(date){const{year,month,day}=getParts(date);if(day<=7)return{start:dateFromParts(year,month,1),end:dateFromParts(year,month,7)};if(day<=15)return{start:dateFromParts(year,month,8),end:dateFromParts(year,month,15)};if(day<=22)return{start:dateFromParts(year,month,16),end:dateFromParts(year,month,22)};return{start:dateFromParts(year,month,23),end:dateFromParts(year,month,daysInMonth(year,month))};}
  function paymentFridayForWolt(end){const weekday=end.getUTCDay();let days=(5-weekday+7)%7;if(days===0)days=7;return addDays(end,days);}
  function woltDisplayRollover(period){
    const weekday=period.end.getUTCDay();
    // Thursday/Friday resets stay visible through Monday so the delay warning is seen.
    if(weekday===4||weekday===5)return addDays(period.end,(2-weekday+7)%7);
    return addDays(paymentFridayForWolt(period.end),1);
  }
  function woltPaymentSchedule(now){
    const today=dateFromParts(now.year,now.month,now.day);
    const current=woltFiscalPeriod(today);
    const previous=woltFiscalPeriod(addDays(current.start,-1));
    const displayed=today<woltDisplayRollover(previous)?previous:current;
    const weekday=displayed.end.getUTCDay();
    return{...displayed,payment:paymentFridayForWolt(displayed.end),reset:displayed.end,delayed:weekday===4||weekday===5};
  }
  function glovoResetDate(now){const today=dateFromParts(now.year,now.month,now.day);let daysUntilTuesday=(2-now.weekday+7)%7;if(now.weekday===2&&now.hour===23&&now.minute>=59)daysUntilTuesday=7;return addDays(today,daysUntilTuesday);}
  function scheduleFor(platform,now=bucharestNow()){if(platform==='wolt')return woltPaymentSchedule(now);const weekly=weeklyPaymentSchedule(now);return platform==='glovo'?{...weekly,reset:glovoResetDate(now)}:weekly;}
  function scheduleForPeriod(platform,start){
    if(platform==='wolt'){
      const period=woltFiscalPeriod(start);
      const weekday=period.end.getUTCDay();
      return{...period,payment:paymentFridayForWolt(period.end),reset:period.end,delayed:weekday===4||weekday===5};
    }
    const end=addDays(start,6);
    return{start,end,payment:addDays(start,11),reset:platform==='glovo'?addDays(end,2):end};
  }
  function adjacentPaymentPeriod(platform,schedule,direction){
    const date=platform==='wolt'?(direction<0?addDays(schedule.start,-1):addDays(schedule.end,1)):addDays(schedule.start,direction*7);
    const adjacent=scheduleForPeriod(platform,date);
    return platform==='wolt'?adjacent:{...adjacent,reset:addDays(schedule.reset,direction*7)};
  }
  function relativePaymentSchedule(platform,offset,now=bucharestNow()){
    const current=scheduleFor(platform,now);
    if(offset!==-1&&offset!==1)return current;
    const adjacent=adjacentPaymentPeriod(platform,current,offset);
    return platform==='wolt'?{...adjacent,delayed:[5,6].includes(adjacent.end.getUTCDay())}:adjacent;
  }
  const paymentOffsets=new Map();
  function displayedSchedule(platform){return relativePaymentSchedule(platform,paymentOffsets.get(platform)||0);}
  const capitalizeDate=value=>value.replace(/\p{L}/u,letter=>letter.toUpperCase());
  function scheduleText(platform){const schedule=displayedSchedule(platform);const resetDate=capitalizeDate(formatWeekdayDate(schedule.reset));const sameMonth=schedule.start.getUTCFullYear()===schedule.end.getUTCFullYear()&&schedule.start.getUTCMonth()===schedule.end.getUTCMonth();const period=platform==='wolt'&&sameMonth?`${schedule.start.getUTCDate()}–${formatDate(schedule.end)}`:`${formatDate(schedule.start)} – ${formatDate(schedule.end)}`;const paymentPrefix=paymentOffsets.get(platform)?capitalizeDate(formatWeekdayDate(schedule.payment)):(schedule.delayed?(language==='en'?'Friday, ':'Vineri, '):(language==='en'?'no later than Friday, ':'cel târziu Vineri, '));const resetTime=platform==='glovo'?(language==='en'?', 14:00':', ora 14:00'):(language==='en'?', 23:59':', ora 23:59');return{payment:paymentPrefix+(paymentOffsets.get(platform)?'':formatDate(schedule.payment))+(language==='en'?', 17:00':', ora 17:00'),period,note:resetDate+resetTime,delayed:Boolean(schedule.delayed)};}
  function renderPaymentBrowser(platform,row){
    const en=language==='en';
    const offset=paymentOffsets.get(platform)||0;
    const previous=row.querySelector('[data-payment-step="-1"]');
    previous.disabled=offset===-1;
    previous.setAttribute('aria-label',en?'Previous period':'Perioada anterioară');
    const next=row.querySelector('[data-payment-step="1"]');
    next.disabled=offset===1;
    next.setAttribute('aria-label',en?'Next period':'Perioada următoare');
    const currentButton=row.querySelector('[data-payment-current]');
    currentButton.textContent=en?(offset<0?'Previous period':offset>0?'Next period':'Current period'):(offset<0?'Perioada anterioară':offset>0?'Perioada următoare':'Perioada curentă');
    currentButton.disabled=offset===0;
    currentButton.title=en?'Return to the current period':'Revino la perioada curentă';
    row.querySelector('.hub-pay-reset-guide').textContent=en?'View deposit guide ↗':'Vezi ghidul de depunere ↗';
    row.querySelector('.hub-pay-reset').title=en?'Open deposit guide in a new tab':'Deschide ghidul de depunere într-un tab nou';
    row.querySelector('.hub-pay-detail-payment [data-hub-i18n]').textContent=en?(offset<0?'Payment was:':offset>0?'Payment will be:':'Next payment:'):(offset<0?'Plata a fost:':offset>0?'Plata va fi:':'Următoarea plată:');
    row.querySelector('.hub-pay-reset [data-hub-i18n]').textContent=en?(offset<0?'Reset was:':offset>0?'Reset will be:':'RESET: Deposit the full balance by'):(offset<0?'Reset-ul a fost:':offset>0?'Reset-ul va fi:':'RESET: Depune integral balanța până');
    row.querySelector('[data-payment-reminder]').textContent=offset>0?(en?' Deposit the full balance on time.':' Depune integral balanța la timp.'):'';
  }
  function renderPayments(){if(!document.querySelector('[data-card-payment]'))return;['bolt','glovo','wolt'].forEach(platform=>{const data=scheduleText(platform);document.querySelector(`[data-card-payment="${platform}"]`).textContent=data.payment;document.querySelector(`[data-card-period="${platform}"]`).textContent=data.period;document.querySelector(`[data-card-reset="${platform}"]`).textContent=data.note;if(platform==='wolt')document.querySelector('[data-card-delay="wolt"]').hidden=!data.delayed;renderPaymentBrowser(platform,document.querySelector(`[data-payment-card="${platform}"]`));});}
  document.querySelectorAll('[data-payment-card]').forEach(row=>{
    const platform=row.dataset.paymentCard;
    row.querySelectorAll('[data-payment-step]').forEach(button=>button.addEventListener('click',()=>{
      const offset=(paymentOffsets.get(platform)||0)+Number(button.dataset.paymentStep);
      if(offset < -1 || offset > 1)return;
      paymentOffsets.set(platform,offset);
      renderPayments();
    }));
    row.querySelector('[data-payment-current]').addEventListener('click',()=>{paymentOffsets.delete(platform);renderPayments();});
  });
  function setLanguage(next){language=next==='en'?'en':'ro';nodes.forEach(node=>node.textContent=language==='en'?(translations[node.dataset.hubI18n]||originals.get(node)):(node.dataset.hubI18n==='reimbursementTitle'?'5% Decontare':originals.get(node)));document.querySelectorAll('.hub-category-dialog-intro h2').forEach(node=>node.textContent=formatDialogHeading(node.textContent));htmlNodes.forEach(node=>node.innerHTML=language==='en'?(translations[node.dataset.hubI18nHtml]||htmlOriginals.get(node)):htmlOriginals.get(node));ariaNodes.forEach(node=>node.setAttribute('aria-label',language==='en'?(translations[node.dataset.hubI18nAria]||ariaOriginals.get(node)):ariaOriginals.get(node)));titleNodes.forEach(node=>node.setAttribute('title',language==='en'?(translations[node.dataset.hubI18nTitle]||titleOriginals.get(node)):titleOriginals.get(node)));document.title=isSubfleet?'Courier Hub':'CIBERO Hub';if(description)description.content=language==='en'?(isSubfleet?'Courier Hub — general information and resources for partner couriers.':'CIBERO Hub — information and resources for CibeRO couriers.'):originalDescription;renderPayments();}
  document.addEventListener('cibero:language-change',event=>setLanguage(event.detail.language));
  const hoverQuery=window.matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.hub-pay-row').forEach(card=>{
    card.addEventListener('pointermove',event=>{
      if(!hoverQuery.matches)return;
      const rect=card.getBoundingClientRect();
      card.style.setProperty('--pay-x',`${((event.clientX-rect.left)/rect.width-.5)*6}deg`);
      card.style.setProperty('--pay-y',`${((event.clientY-rect.top)/rect.height-.5)*-6}deg`);
    });
    card.addEventListener('pointerleave',()=>{
      card.style.removeProperty('--pay-x');
      card.style.removeProperty('--pay-y');
    });
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPayments();});
  setInterval(renderPayments,30000);
  document.querySelectorAll('[data-payment-platform]').forEach(button=>button.addEventListener('click',()=>{const platform=button.dataset.paymentPlatform;document.querySelectorAll('[data-payment-platform]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-selected',String(active));});document.querySelectorAll('[data-payment-card]').forEach(card=>card.hidden=card.dataset.paymentCard!==platform);}));
  document.querySelectorAll('[data-app-platform]').forEach(button=>button.addEventListener('click',()=>{const platform=button.dataset.appPlatform;document.querySelectorAll('[data-app-platform]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-selected',String(active));});document.querySelectorAll('[data-app-panel]').forEach(panel=>panel.hidden=panel.dataset.appPanel!==platform);}));
  document.querySelectorAll('[data-cash-platform]').forEach(button=>button.addEventListener('click',()=>{const platform=button.dataset.cashPlatform;document.querySelectorAll('[data-cash-platform]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-selected',String(active));});document.querySelectorAll('[data-rule-platform]').forEach(card=>card.hidden=card.dataset.rulePlatform!==platform);}));
  const standaloneDialogs=new Map();
  function wireStandaloneDialog(section,dialogId,openSelector,closeSelector){
    const dialog=document.getElementById(dialogId);
    const trigger=document.querySelector(openSelector);
    if(!dialog||!trigger)return;
    let returnFocus=null;
    standaloneDialogs.set(section,{dialog,trigger,setReturnFocus:()=>{returnFocus=trigger;}});
    trigger.addEventListener('click',()=>showStandaloneDialog(section));
    dialog.querySelector(closeSelector)?.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    dialog.addEventListener('close',()=>{
      if(!applyingDeepLink&&currentRoute().split('/')[0]===section)setRoute('',true);
      returnFocus?.focus();
    });
  }
  wireStandaloneDialog('consultanta-financiara','consulting-dialog','[data-consulting-open]','[data-consulting-close]');
  wireStandaloneDialog('pfa-comision-redus','pfa-dialog','[data-pfa-open]','[data-pfa-close]');
  const hubSections=new Set(['informatii-esentiale','suport-si-solicitari','aplicatii-mobile','plati','urmatoarea-plata','ghiduri-video','reguli-cash-si-reset','decontare','faq-platforme','instrumente-si-suport','echipament-oficial','comunicare-whatsapp','consultanta-financiara','pfa-comision-redus']);
  const nonDisclosureSections=new Set(['informatii-esentiale','suport-si-solicitari','instrumente-si-suport']);
  const platformSlugs={bolt:'boltfood',glovo:'glovo',wolt:'wolt',controlfleet:'controlfleet'};
  const reimbursementSlugs=['cum-functioneaza','orase','cand-primesc-banii','ce-deconteaza','ce-nu-deconteaza'];
  const citySlugs=['iasi','constanta','restul-tarii'];
  const reimbursementItems=[...document.querySelectorAll('.hub-reimbursement-list > details')];
  const cityItems=[...document.querySelectorAll('.hub-city-list > details')];
  let applyingDeepLink=false;
  function currentRoute(){
    try{return decodeURIComponent(location.hash.slice(1)).replace(/\/#/g,'/').replace(/\/+$/,'');}
    catch{return '';}
  }
  function setRoute(route,replace=false){
    if(applyingDeepLink||currentRoute()===route)return;
    history[replace?'replaceState':'pushState'](null,'',`${location.pathname}${location.search}${route?`#${route}`:''}`);
  }
  function showCategoryDialog(section,updateRoute=true){
    const entry=categoryDialogs.get(section);
    if(!entry)return false;
    categoryDialogs.forEach(other=>{if(other!==entry&&other.dialog.open)other.dialog.close();});
    if(!entry.dialog.open)entry.dialog.showModal();
    if(updateRoute)setRoute(section);
    return true;
  }
  function showStandaloneDialog(section,updateRoute=true){
    const entry=standaloneDialogs.get(section);
    if(!entry)return false;
    categoryDialogs.forEach(other=>{if(other.dialog.open)other.dialog.close();});
    standaloneDialogs.forEach(other=>{if(other!==entry&&other.dialog.open)other.dialog.close();});
    entry.setReturnFocus();
    if(!entry.dialog.open)entry.dialog.showModal();
    if(updateRoute)setRoute(section);
    return true;
  }
  function selectPlatform(attribute,slug){
    const platform=slug==='boltfood'||slug==='bolt-food'?'bolt':slug;
    if(!Object.hasOwn(platformSlugs,platform))return false;
    const button=document.querySelector(`[${attribute}="${platform}"]`);
    if(!button)return false;
    button.click();
    return true;
  }
  function openDeepLink(){
    const parts=currentRoute().split('/').filter(Boolean);
    const section=parts[0];
    if(!section){
      standaloneDialogs.forEach(entry=>{if(entry.dialog.open)entry.dialog.close();});
      return;
    }
    if(!hubSections.has(section))return;
    applyingDeepLink=true;
    let target=document.getElementById(section);
    if(!target){applyingDeepLink=false;return;}
    const standaloneEntry=standaloneDialogs.get(section);
    if(standaloneEntry){
      showStandaloneDialog(section,false);
      applyingDeepLink=false;
      return;
    }
    let categoryEntry=categoryDialogs.get(section);
    if(!categoryEntry){
      const parentDialog=target.closest('.hub-category-dialog');
      if(parentDialog)categoryEntry=[...categoryDialogs.values()].find(entry=>entry.dialog===parentDialog);
    }
    if(categoryEntry){showCategoryDialog(categoryEntry.section,false);target=categoryEntry.shell;}
    if(section==='aplicatii-mobile'&&parts[1])selectPlatform('data-app-platform',parts[1]);
    if(!categoryEntry&&!nonDisclosureSections.has(section))target.open=true;
    if(section==='urmatoarea-plata'&&parts[1])selectPlatform('data-payment-platform',parts[1]);
    if(section==='reguli-cash-si-reset'&&parts[1])selectPlatform('data-cash-platform',parts[1]);
    if(section==='decontare'&&parts[1]){
      const item=reimbursementItems.find((candidate,index)=>(candidate.dataset.reimbursementSlug||reimbursementSlugs[index])===parts[1]);
      if(item){
        item.open=true;
        target=item;
        if(parts[1]==='orase'&&parts[2]){
          const cityIndex=citySlugs.indexOf(parts[2]);
          if(cityIndex!==-1){cityItems[cityIndex].open=true;target=cityItems[cityIndex];}
        }
      }
    }
    applyingDeepLink=false;
    if(!categoryEntry)requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
  }
  document.querySelectorAll('.hub-resource, .hub-reimbursement-item, .hub-city-list > details').forEach(item=>{
    item.querySelector(':scope > summary').addEventListener('click',()=>setTimeout(()=>{
      const route=item.classList.contains('hub-resource')?item.id:item.closest('.hub-city-list')?`decontare/orase/${citySlugs[cityItems.indexOf(item)]}`:`decontare/${item.dataset.reimbursementSlug||reimbursementSlugs[reimbursementItems.indexOf(item)]}`;
      if(item.open)setRoute(route);
      else if(currentRoute()===route||currentRoute().startsWith(`${route}/`))setRoute(item.classList.contains('hub-resource')?'informatii-esentiale':item.closest('.hub-city-list')?'decontare/orase':'decontare',true);
    },0));
  });
  categoryDialogs.forEach((entry,section)=>{
    entry.summary.addEventListener('click',event=>{event.preventDefault();showCategoryDialog(section);});
    entry.back.addEventListener('click',()=>entry.dialog.close());
    entry.dialog.addEventListener('click',event=>{if(event.target===entry.dialog)entry.dialog.close();});
    entry.dialog.addEventListener('close',()=>{
      const routeSection=currentRoute().split('/')[0];
      const routeTarget=document.getElementById(routeSection);
      if(!applyingDeepLink&&(routeSection===section||entry.dialog.contains(routeTarget)))setRoute('',true);
      entry.summary.focus();
    });
  });
  document.querySelectorAll('[data-app-platform]').forEach(button=>button.addEventListener('click',()=>setRoute(`aplicatii-mobile/${platformSlugs[button.dataset.appPlatform]}`)));
  document.querySelectorAll('[data-payment-platform]').forEach(button=>button.addEventListener('click',()=>setRoute(`urmatoarea-plata/${platformSlugs[button.dataset.paymentPlatform]}`)));
  document.querySelectorAll('[data-cash-platform]').forEach(button=>button.addEventListener('click',()=>setRoute(`reguli-cash-si-reset/${platformSlugs[button.dataset.cashPlatform]}`)));
  window.addEventListener('hashchange',openDeepLink);
  window.addEventListener('popstate',openDeepLink);
  if(location.hash){openDeepLink();window.addEventListener('load',openDeepLink,{once:true});}
  setLanguage(document.documentElement.lang);
})();
