# Visual Identity Preview

Branch: preview/visual-identity. No main merge or official deployment.

Two geometric SVG identities: Route (open C and direction) and Parcel (isometric package), with dedicated compact mobile marks. New files only; original branding assets remain untouched.

The preview stylesheet is loaded last on the 12 existing public pages. It adds a matte, desaturated visual layer while retaining original scripts, content, translations, canonical URLs, structured data and navigation. The homepage explores an explicit nationwide-network hero using existing approved positioning. Before/After controls restore original header/poster markup and disable the visual layer. Comparison: /visual-identity/comparison.html.

Browser QA: 1440×1000 and 390×844, Day/Midday/Night: preview active, expected palette variables, no document horizontal overflow in all six combinations. Logo B and courier tab activated successfully; RO/EN hero visibility checked. Existing SEO and seasonal regressions pass. Header uses native responsive source selection compatible with site-theme.js.

Hosting: separate owner-private Sites snapshot, noindex/nofollow and robots Disallow. Original published images load from their existing cibero.delivery asset URLs to avoid copying 146 MB of originals; scripts and new SVG assets are included locally. No CNAME, production credentials, backend or database configuration is copied. The source branch keeps original SEO metadata; noindex is confined to the hosted test snapshot.

This is a feedback prototype, not an official identity replacement. Subpages retain their existing content and behavior; final typography/icon details and fine component-level contrast should be reviewed before any official implementation. No infrastructure or security migration is included.

## Typography / Ci iteration

Manrope replaces the preview body and headings; uppercase section headings use 0.075em tracking and weight 600. Browser verified font loaded, 2.55px desktop / 1.725px mobile tracking, and no horizontal overflow at 1440px and 390px in all three themes. Default logo A is a custom integrated Ci monogram, with wordmark and compact icon; previous experimental assets remain available in Git. Production remains unchanged.
