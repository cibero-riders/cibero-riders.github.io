# Website enhancement checkpoint — 13 December 2026

## Task 01 / OG-QUALITY-002
Published: /og-quality-002/ with isolated A/B/C page and image URLs. Official OG unchanged. Commits 75fde80, e70e05c. Six official crawler-user-agent checks and nine variant checks passed. Browser desktop/mobile gallery checked. Actual WhatsApp/Facebook/X card rendering remains manual. Evidence: og-quality-002/live-evidence.json; detailed report: og-quality-002/report.md.

## Task 02
Published commit 410ee10. Active references moved to ciberomanager.com, exact suffixes preserved. Old host remains only in explicitly inactive routes. Four destination URLs return 200 without redirects; registration, support with and without RLDE, and vehicle form checked in browser. Main, hub and subfleethub live links checked. Typecheck and build passed. No backend/auth changes.

## Task 03
Compact calendar and timeline infographic implemented only in calendar-concept and hub-calendar-preview. Pure payment-model.js extracted; original calculations compared over all 1,461 days in 2025–2028: identical. Published as adabeff; browser desktop/mobile: November/December/January navigation, December 11 Wolt 1–7 period, January 7 date-specific reset prompt, close/reopen and platform filter passed. Mobile cells 46px high. Added narrower surrounding mobile padding after visual review. Official hubs retain their existing calendar.

## Task 04
Implemented isolated /taxe-si-venituri-preview/; published 70f0040; browser desktop/mobile, RO/EN, three themes and numeric UI checks passed. Fixed the inherited range background in day/night mode during visual QA. Hours 0..168; gross 30..80 LEI/h, partnership x.815, PFA x.9, employment x.9 -450; preserve negative results; PFA negotiation strictly above 2500. No automatic negotiated rates or fiscal-net claims. Unit tests passed at 0/40/168h, fractional LEI, negative amounts, 2500 threshold and no rate change.

## Task 05
Completed proposal in docs/website-evolution-20261213.md: Quick Wins, High Impact Features and Long-Term Evolution with scope, audiences, visitor/business value, complexity and priority. No global redesign implemented.

## Preview validation notes
Calculator input 0/40/168h and slider ArrowLeft 168→167 verified in UI; at 31h no negotiation notice, at 32h upper-scenario-only notice. No horizontal overflow at 390px, including maximum amounts. New registration CTA points to the already verified /inscriere route. Unit tests in tests/earnings-preview.test.cjs and tests/calendar-preview-model.test.cjs passed.

## Final browser QA
Public deployment 3c1876f verified: day-theme slider retains gold progress gradient; responsive calendar final width 332px inside 390px viewport, no horizontal overflow, day cells 46px high. Mobile event modal closes via button and Escape. Calculator all three themes visually checked; RO/EN labels and amounts verified. No console errors captured for calculator.

## Remaining manual decision
WhatsApp/Facebook/X actual card appearance remains unverified in their clients. Test /og-quality-002/a/, /b/, /c/ in the same client and select a winner before any official OG switch. Calendar and earnings explorer are preview-only and require approval before promotion to official navigation or hub calendars. All requested code work and proposal complete; no backend systems modified.
