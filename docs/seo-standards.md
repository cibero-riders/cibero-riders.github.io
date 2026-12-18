# CibeRO SEO publishing standard

This is the maintained standard for new or changed static pages. Historical audit evidence remains in [SEO-001](seo-001-report.md), [IndexNow / SEO-002](seo-002.md) and [seasonal SEO-010](seo-010.md); do not copy those reports into future tasks.

## Existing infrastructure and ownership

| Concern | Existing source, extended by SEO-011 |
| --- | --- |
| Canonical public pages and approved RO metadata | `scripts/seo-pages.json` remains the single registry; now also declares lifecycle, page kind and languages. |
| Static metadata and JSON-LD | Existing HTML remains intact. `scripts/seo.cjs` exposes `metadata` / `applyMetadata` for generators, reusing the Organization and WebSite already defined on the homepage. |
| Sitemap | `scripts/generate-sitemap.cjs` reads the same registry through `seo.cjs`. No second sitemap or invented lastmod. |
| Editorial generation | `scripts/generate-resources.cjs` and `resurse/editorial.json`, now using shared metadata. Article routes derive from the catalog and inherit the section lifecycle; article editorial status cannot launch the section. |
| Seasonal generation | `scripts/generate-holiday-schedule.cjs`, with title/description from the registry; existing schedule data, script and SEO-010 tests retained. |
| RO/EN | Existing `site-language.js` dictionaries and events; generated approved translations use a `data-seo-locales` payload consumed by that same controller. Seasonal custom handling stays intact. No fabricated hreflang URLs. |
| Public read-only verification | `scripts/check-public-seo.cjs`, now selects eligible pages through the same policy. |
| Regression tests | `tests/seo.test.cjs` and `tests/holiday-seo.test.cjs` retained; new guard mutation/generator/locale tests complement them. |
| IndexNow | Existing workflow and `scripts/indexnow.cjs` are unchanged: deployed sitemap, dependency fingerprints, checkpoints and automatic retry. |

## Publication state is an explicit decision

| State | Robots | Sitemap / IndexNow | Navigation |
| --- | --- | --- | --- |
| PRE-LAUNCH | `noindex, follow` | Excluded | No automatic addition to public navigation |
| PUBLISHED, search enabled | Indexable, explicit robots, stable absolute canonical | Included once without query/fragment; existing IndexNow handles actual deployed changes | Contextual HTML links; orphan findings require review |
| PUBLISHED, `search:false` | `noindex` | Excluded | Only intentional links |
| PRIVATE / UTILITY | `noindex`; preserve existing follow/nofollow | Excluded | Preserve existing auth/access and legacy URLs |

SEO-011 records the current state of 62 HTML documents (12 PUBLISHED, 3 PRE-LAUNCH, 47 PRIVATE / UTILITY). It changes no page lifecycle or access protection. `noindex` is not authentication, authorization or confidentiality. Existing copies under `public/` retain their actual utility status. `/resurse/` is still PRE-LAUNCH.

A new HTML file fails the guard until registered (or derived from the editorial catalog). Set a state intentionally; the guard never promotes pages, edits robots or regenerates navigation. For a state transition, obtain explicit task authorization and change the registry, actual HTML and sitemap together. Never turn off a validation just to launch a page.

## Commands and severity

- `npm run seo:check` — read-only static guard, nonzero exit on critical errors. `node scripts/seo-guard.cjs --json` also writes `seo-report.json` (ignored locally, retained as a CI artifact).
- `npm run seo:test` — existing public SEO and seasonal checks plus negative fixtures, real RO/EN controller and isolated editorial generation.
- `npm run seo:sitemap` — regenerate the existing canonical sitemap after an authorized lifecycle/route change. Commit its result.
- `node scripts/check-public-seo.cjs` — optional read-only live checks after deployment. No search-engine submissions.
- `node scripts/indexnow.cjs --dry-run BASE HEAD` — inspect notification eligibility without sending. Do not send extra notifications or manually dispatch production for ordinary publishing.

Critical findings include unregistered files, lifecycle/robots conflicts, search-crawler blocks, invalid canonical, sitemap disagreement, missing/duplicate title or description, absent/multiple H1, empty main HTML, broken local links/fragments, missing ALT, missing/inconsistent OG/Twitter, missing/corrupt local OG image, incorrect PNG dimensions, malformed JSON-LD or inconsistent CibeRO identity and approved locale payloads. These block the whole atomic static deployment. Other pages are not silently removed to make it pass.

Warnings include heading-level jumps, orphans, empty ALT requiring decorative-context review, incomplete existing EN metadata, non-PNG/remote image dimension review and incomplete PRE-LAUNCH metadata. Incomplete draft content is not a reason to block unrelated published pages. Draft lifecycle leaks and sitemap inclusion are still critical. Findings are listed with route, code and severity; there is no blanket baseline suppressing critical errors.

## Standard for a new page

1. Reuse an existing appropriate generator. Add the approved canonical path, file, `state`, `kind`, `languages`, RO `title` and `description` to `seo-pages.json`. Register utility/legacy documents explicitly without rewriting them. For an editorial article, use the existing catalog instead of duplicating its route/metadata in the registry.
2. Generate head fields with `metadata(page, extraGraph)` or apply them to an HTML shell with `applyMetadata(html,page)`. Both preserve stable URLs, use actual lifecycle and reuse CibeRO identity. Pass an approved `translation:{title,description}` for EN; this creates the payload used by the existing language controller. Include existing language controls and actual RO/EN content. Do not create translations by guessing.
3. Provide a single meaningful H1, logical H2/H3, useful initial `<main>` HTML, image ALT and contextual links. The main answer must not require a click, login or browser fetch for a public search page. Browser-only enhancements need a useful HTML fallback.
4. Add only structured data supported by visible real content. No fabricated ratings, reviews, dates, offices, prices or operating hours. The helper supplies WebPage / Organization / WebSite; preserve meaningful existing Article/BreadcrumbList/Service nodes. Extra types remain subject to human semantic review.
5. For eligible publication, regenerate sitemap, run guard/tests and inspect relevant warnings. Evaluate layout on desktop/mobile when behavior or layout changes; the static guard cannot prove rendering quality.

| Kind | Additional content/validation standard |
| --- | --- |
| commercial | Preserve approved terms; Service only when supported by real service copy. Contextual conversion links, no guessed offers. |
| editorial | Existing catalog/generator, Article, actual author and sources; publish/update dates only when known and visible. Section approval remains separate. |
| informational | Direct answer and clear scope; WebPage and meaningful links. No schema type chosen solely to chase rich results. |
| seasonal | Explicit year/dates, source and uncertainty, editorial update distinguished from operational confirmation; reusable URL, same data in HTML and controls. |
| geographic | Confirmed local evidence and coverage, substantial differences before separate city pages; no mass near-duplicates or invented local offices. |
| product | Describe the actual CibeRO system and owner; SoftwareApplication/WebApplication only if justified; no fabricated pricing/ratings, preserve external product identity. |

## CI and effective deployment gating

`CibeRO CI` retains Next.js typecheck/build as a separate compatibility job. The SEO job checks the static GitHub Pages site, runs regression tests, then stages tracked static files with `prepare-pages.cjs`. PRs validate the artifact inventory without deployment. On main, the validated Pages artifact uploads only after SEO succeeds; deploy depends on both SEO and quality jobs. The Next.js output is not substituted for the current static site. Legacy routes, Hub, SubfleetHub and PRE-LAUNCH files remain in the artifact.

**Activation prerequisite:** repository Pages currently uses legacy `main:/` branch publishing. That automatic publisher does not wait for CI. After review/approval of this infrastructure change, set Pages Source to **GitHub Actions** (`build_type: workflow`) and integrate the prepared branch, then verify the first guarded deployment and IndexNow. Do not claim a production gate is active while the legacy publisher remains configured. This changes neither hosting provider nor domain. [GitHub publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Before activation, record Pages settings and a last good deployment. For rollback, restore the reviewed previous workflow/artifact or revert the infrastructure commit; reverting the publishing source to legacy removes the SEO gate and requires an explicit operational decision. Never use a broken new artifact as the rollback target.

IndexNow continues to run only after successful production deployment and submits only fingerprint changes among sitemap URLs. Changes limited to infrastructure/docs produce no URL notifications. A shared client dependency change (such as the locale controller) legitimately changes the fingerprints of all dependent pages and may notify those eligible URLs once. Acceptance is not evidence of indexing and is not a Google submission.

## Human review still required

The dependency-free guard tokenizes static HTML; it is not a full browser, Schema.org validator, accessibility audit or translation reviewer. It checks JSON syntax, selected entity identities/relationships, local files/PNG dimensions and approved metadata consistency, not truthfulness or search-engine eligibility for rich results. It cannot verify restaurant/platform schedules, commercial accuracy, legal language, whether ALT should be empty, CSS visibility, external HTTP targets, actual Google-selected canonicals, rankings or AI citations. External/non-PNG images and incomplete translations are reported for review. Authentication/security tests remain separate and unchanged.
