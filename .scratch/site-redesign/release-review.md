# Directory release review · 19 December 2026

**Ready for Steve’s review. Hold publication until Steve approves.** The clean build of main at `8848122` passed all 157 tests and all 1,003 Legacy Links. No known release blocker remains beyond approval. No push, workflow dispatch or deployment took place.

Steve, please review the dated work and institutional invitation, the research and support links, and the readability of the Brief and tools on both screen sizes. The local review packet in `work/release-16/review.html` contains offline screenshots at 360, 768 and 1280 px. Choose a page and a width to compare the three approved designs or the three live tools. The packet and test logs stay outside the public build.

## Two routes through the site

I followed both routes by keyboard in Chromium at 360, 768 and 1280 px on a plain static server.

- **Institutional review.** The home invitation jumps to the stewardship section. Its heading opens Institutional Stewardship. From there I opened the Executive Brief, jumped to “The continuity gap” and reloaded the section. Presentation opened cover 0. Next opened slide 1, which kept its position on reload. Primary work returned to the Brief. The Stewardship / Funder path listed five works. Contact reached the email link for slevinski@signwriting.org and Back returned to the path.
- **Technical review.** SIGN and WRITING opened their exact standard FSW spellings. For each I repeated the input to create a passage, selected the second sign in Preview and extracted it with Use selected. The structural keys opened the checked forms in Alphabet Viewer. I filtered Browse All Base Symbols from 652 rows to one and reopened the same form, including after refresh. Back restored the filter. I checked `S10019` for SIGN and `S15a0a` for WRITING.
- **Focus and recovery.** Tab reached the identity, About, Publications, Infrastructure and Tools with a visible 3 px outline. Enter opened Tools, Tab entered its links and Escape restored focus. The mobile Brief disclosure worked by keyboard.
- **Analyzer correction.** A failed drawing font left the preview blank. The Analyzer now explains loading, script requirements and failure. It hides scale and print controls while the drawing is unavailable. Readers can convert text, inspect a segment from the list and extract it with the keyboard. The alert advises copying edits before reloading because a shared link restores its original input. Clear returns to the empty state.

## Visual comparison

The six Directory captures at `ae7c09f` establish the layout. The earlier home images show different drawings and wording. The integrated home follows Steve’s spelling revision `999ba8a` and text revision `184cc96`. The prototype branch and the live checkout at `c848bd3` were read-only references.

| View | 1280 px | 360 px |
| --- | --- | --- |
| Home | Signs flank the mission. The tinted Current Work column sits beside eight numbered series. The revised text adds a few lines. | Both calls to action precede the paired signs. Current Work stacks above the series. |
| Executive Brief | The citation strip adds local Markdown. The 11-section index sits beside the serif article. | The citation wraps and the collapsible index shares a row with Presentation. |
| Analyzer | The editor and gridded preview sit side by side. The four examples and inspection counts take less vertical space than the live tool. | The editor precedes the preview. Both conversions, sharing and the symbol table fit. |
| Alphabet Viewer | Compared with the live tool, the compact lists make room for the selected form and the six-by-sixteen matrix together. | Category and group become selects. Rotations run down the table and fills across it. |
| Base reference | The six-column table adds mode selection and shareable filters to the live lookup. | Names and illustrations come first. Only the table scrolls sideways for additional fields. |

At 768 px the masthead uses two rows, the signs still flank the introduction, Current Work uses two columns, the Brief uses its disclosure and the Analyzer panes still fit side by side. At 760 px the editor stacks above the drawing. I checked 22 views across 11 widths from 320 to 1280 px, including Search, About, Infrastructure, both support pages, Publications, a series, a topic, a guide, a companion, reuse guidance, a path and slides. All retained the Directory masthead, contextual headings and footer. No page-wide horizontal overflow appeared. A separate script-free pass covered all 455 HTML pages at 360, 768 and 1280 px.

The public entries supply no graph or collected links. The two labeled fixture previews come from the isolated build. Their node and slide navigation, shared positions, embedded targets and Back worked there. No sample content ships.

## Editorial findings

- I reviewed the site-authored introductions, project updates, annotations, timeline, evidence, invitations, citation instructions, metadata, navigation, filters, form labels and feedback. The only site copy changed in this review was Analyzer feedback. Published documents and preserved companions are unchanged.
- ADR 0004 supports the Flagship move, ongoing Legacy migration, conditional early 2027 goal, undated testing invitation and compatible ISWA remaster. The family account stays on About. The Library and Office links make no unconfirmed maintenance claim.
- The [Brazil paper](https://github.com/sutton-signwriting/evidence-and-adoption/tree/main/entries/brazil-as-the-empirical-center-of-signwriting) supports the reader-comfort example. The [South Korea paper](https://github.com/sutton-signwriting/evidence-and-adoption/tree/main/entries/south-korea-as-a-current-institutional-case-study) documents the dictionary launch. Neither establishes global adoption or literacy outcomes. The [Executive Brief](https://github.com/sutton-signwriting/infrastructure-and-program/blob/main/entries/executive-brief/essay.md) presents possible arrangements. The invitation makes no funding or hosting commitment. Individual Patreon support stays separate.
- The [release manifest](https://github.com/sutton-signwriting/platform-record/blob/v1.0.0/platform-manifest.json) and [DOI registration](https://api.datacite.org/dois/10.5281/zenodo.20041043) identify v1.0.0. Publications labels May 15 as the manifest date. The DOI record gives May 18 as the issue date. The catalog distinguishes archived material, living guides, and platform, series and individual citations.
- The [journal issue](https://benjamins.com/catalog/wll.29.2) remains in production and the [article record](https://benjamins.com/catalog/wll.00106.sle) still describes preparation for publication. Keep Forthcoming and verify embargo expiry separately before sharing an Author Version.

## Verification and release control

A fresh single-branch clone used Node 22.22.1. The following checks passed with zero type errors or warnings.

```sh
npm ci
npm run check
npm run build
node tests/build-check/series.mjs
REQUIRE_COMPLETE=true npm test -- --workers=3
```

- The isolated success case covered media, cross-document anchors, companion names, graphs, collected links and presentations. Four invalid builds failed as expected for a missing primary, missing companion, dropped declaration and conflicting companion. Three additional local checks rejected a missing guide, mismatched manifest version and mismatched series title.
- The artifact audit covered script-free reading, distinct titles and previews, local targets, media, citations, retired material and embargo exclusions. There were 178 search records, 90 local Markdown sources and 333 cover or slide pages. No prototype controls, alternate layouts, demo routes or external checkout paths appeared in the delivered files. No prototype-specific source file was carried over.
- **1,003 passed, 0 failed, 0 outstanding.** I independently compared the addresses in `test-results/legacy-links.json` with `tests/citations.jsonl` and the baseline at `9537129`. All three sorted lists matched. The SHA-256 of the newline-joined addresses was `142f4fd6957fdd00836cfbac2c4df33b888f410ec3e69f0763125d7920b06185`.
- `#series/unicode-and-signwriting` opened the series with DOI 10.5281/zenodo.20075119. `#series/unicode-and-signwriting/facial-orthography-boundary/primary` opened Facial Orthography Boundary itself. The Wikidata P14164 example took precedence over a saved draft. Unicode, encoded and literal slashes, ordinary and unknown fragments, embedded citations, saved searches, reload and Back passed.

I inspected [the Pages workflow](../../.github/workflows/pages.yml) without running it. Pull requests and main pushes have no publish input. Manual runs default to false. Only an explicit publish choice on main can reach deployment, and only if the check job succeeds with complete coverage required. That job uploads the tested build. Deployment consumes the artifact without rebuilding. The isolated source checks run separately in this review. A future manual run will fetch living sources again, so review any intervening changes before publishing.
