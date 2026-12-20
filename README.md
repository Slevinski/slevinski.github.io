# steveslevinski.me

Use Node 22.22 or later and Python 3. From a clean checkout, run

```sh
npm ci
npx playwright install --with-deps chromium
npm run check
npm run build
npm test
```

The build reads the [archived platform manifest](https://github.com/sutton-signwriting/platform-record/blob/v1.0.0/platform-manifest.json) and six living guides from the same repository at `main`. Each guide under `/publications/` includes a local `source.md`. A missing guide, unexpected heading or absent body stops prerendering. Playwright serves the existing `build/` directory with Python’s static server. Rebuild before testing changes.

Search is linked from the masthead and Publications. Edit the introduction and preview in `src/content/search.md`, the controls and status messages in `src/content/search-guidance.json`, and the labels in `src/lib/search-kinds.json`. Keep the kind keys stable for saved searches.

After prerendering, `npm run build` generates `build/site-index.json` from the reading pages. Results show a matching passage or the page preview. The entry URL opens the reader and its `#primary` anchor opens the paper. New pages are included automatically. Review the totals in `tests/search.spec.ts` when adding content. Run `npx playwright test search.spec.ts` after building to check the index and saved searches.

The six reader paths use the platform record’s `main/reader-paths.md`. The build links the named works to local Series entries. The order in `tests/reader-paths.json` comes from the old site's `sections.publications.readerPaths` at c848bd3. Run `npx playwright test reader-paths.spec.ts` to check the sequences and the six saved topics. Edit topic introductions and reading links in `src/content/topics/`. Each filename supplies its Legacy Link key. The opening paragraph supplies the preview. Edit the six path introductions and previews by key in `src/content/path-introductions.json`. The ordered works, audience notes and optional readings come from the living guide. Keep them separate from the introductions. Check `src/content/licensing.md` against the [release manifest](https://github.com/sutton-signwriting/platform-record/blob/v1.0.0/platform-manifest.json), [repository license](https://github.com/sutton-signwriting/platform-record#license) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) when updating the reuse guidance.

The build reads all eight public Series from the repositories listed in the platform manifest, using their `main` branches. The build checks each released entry against the living register, including the renamed Formal SignWriting entry. Each repository’s `series.json` and `publishing.md` must match the release. The build uses the artifact register for paths and citation levels, then each `entry.json` for reading order, titles and primary document selection. Several entries can share the Series DOI. A standalone artifact has its own DOI.

Each primary, companion and living guide includes the Markdown used to build it at `source.md`. Edit the citation guidance in `src/content/reader-guidance.json`. Keep the two preserved Wikimedia companions and the historical Boundary Actions revision separate from the release citations. Section links come from the published second-level headings.

To check the readers after a build, run `npx playwright test document-readers.spec.ts brief.spec.ts platform.spec.ts slides.spec.ts companions.spec.ts series.spec.ts foundations.spec.ts coverage.spec.ts artifact.spec.ts`. The ordered entries, excerpts and DOIs in `tests/primaries.json` and companion excerpts in `tests/companions.json` come from the public sources. Review changes to those expectations alongside the Legacy Link inventory.

Run `node tests/build-check/series.mjs` to exercise five isolated builds with controlled changes to public responses. The first checks a relative image and a link to a heading in another paper. It also checks companion fallback names, a cover-only presentation and images on the cover and first slide. It also supplies graph nodes and resources, checks every view and slide through current and forwarded addresses, and follows a connected action to a slide and back. The other builds must identify a missing Foundations entry, a missing companion file, a dropped declaration and a conflicting companion address.

Each presentation is static HTML at `/publications/<series>/<entry>/presentation/<n>/`. Slide 0 uses the entry synopsis or summary and the cover image or first slide image when supplied. Body slides follow the order in `entry.json`. The build renders Mermaid flowcharts as inline SVG. The browser checks the active step, position, title and opening words of the visible summary against the citation inventory and `tests/slides.json`. The excerpts are the first nine words of each synopsis or slide summary from the reviewed main snapshots, grouped by entry title.

Graph and collected links appear when the entry supplies nodes or resources. The collection includes links from individual slides. These views keep the presentation position and link to the same `entry.json` on GitHub. The primary work has its own Markdown source and citation. Edit reading guidance for the three views in `src/content/view-guidance.json`.

Run `npm run dev` for local editing. The first heading and opening paragraph of each reading page in `src/content/` supply the page heading and preview. Keep the opening paragraph in plain text. Preserve the Markdown formatting in archived companions. Their previews use the opening paragraph with emphasis and code markers removed.

Edit the introduction and jumps in `src/content/home.md` and the other home sections in `src/content/home-*.md`. The publication directory takes its titles and order from the validated release. Edit annotations by Series slug in `src/content/series-annotations.json`. A missing or empty annotation stops the build.

Home and Publications share the release links and annotated list. Edit the introduction in `src/content/publications.md`, with separate Markdown for `publication-citations`, `living-guides`, `licensing` and `journal-article`. Check the [journal issue](https://benjamins.com/catalog/wll.29.2) and [article record](https://benjamins.com/catalog/wll.00106.sle) before changing Forthcoming. Confirm embargo expiry separately before sharing an Author Version.

Each `src/content/series/<slug>.md` supplies one plain-text introduction and social preview. The published description, titles and summaries come from the repositories. Edit shared guidance in `src/content/series-reading.md`. The catalog uses the current citation register for individual DOIs, including Infrastructure and Stewardship and Facial Orthography Boundary, which had Series DOIs in the tagged registers. The manifest date comes from the archived manifest and can differ from Zenodo’s publication date. Rebuild and run `npx playwright test publications.spec.ts platform.spec.ts series.spec.ts` after edits.

Edit About in `src/content/about.md`. Its direct address remains `/my-story/` and its Legacy Link remains `/#page/about`. The portrait in `static/steve-slevinski.jpg` is a local copy of [Steve’s GitHub portrait](https://github.com/Slevinski.png). Steve supplied the standard SIGN and WRITING spellings in `src/lib/home-signs.ts` on 19 December 2026. At build time, `@sutton-signwriting/font-ttf` lays out each sign and resvg turns the glyphs into SVG paths. Each drawing links to the analyzer with the same FSW input. Review the signs, captions and independent expectations in `tests/home-signs.ts` together when changing a spelling.

Edit the Infrastructure directory in `src/content/infrastructure.md`. Each `<section>` groups resources by purpose. Keep the blank lines around its Markdown and preserve the `services` and `software` IDs for links from Current Work. Update Current Work for both home and Infrastructure in `src/content/current-work.md`. Put the date (`YYYY-MM-DD`) on the first line and leave a blank line before the Markdown list of initiatives. Run `npm run build` and `npx playwright test reading.spec.ts infrastructure.spec.ts platform.spec.ts analyzer.spec.ts` to check the reading pages, directory and interactive sign links.

Edit Support in `src/content/support.md` and its Institutional Stewardship page in `src/content/institutional-stewardship.md`. The opening link on home jumps to `#institutional-stewardship`. The linked heading in `src/content/home-support.md` opens `/support/institutional-stewardship/`. Review invitations against ADR 0006 and the published Executive Brief. Rebuild and run `npx playwright test reading.spec.ts search.spec.ts` after changes.

Pull requests and pushes to main run checks. Deployment requires a manual run on main with **Publish the tested build to GitHub Pages** selected. At launch, configure GitHub Pages to use GitHub Actions and set the custom domain to steveslevinski.me. The workflow deploys the same directory that passed the browser tests.

## Check Legacy Links

After building, run `npx playwright test coverage.spec.ts artifact.spec.ts` or the full `npm test`. The tests print totals by family and Series. Open `test-results/legacy-links.json` for each address, expectation, actual browser state and result. Pages checks upload the same report.

- **Passed** means the browser showed the expected content and state. The seed tests also check platform citation details.
- **Outstanding** means an unmigrated address stayed unchanged on home. Mark completed families true in `families` in `tests/coverage.ts` as they land. For a partial family, promote the relevant rows there by Series or address.
- **Failed** includes HTTP errors, incorrect destinations or state, and completed links that have stopped working. These always block the check.

Run `REQUIRE_COMPLETE=true npm test` to reproduce the publish gate. Publishing requires zero outstanding and zero failed addresses. The artifact check also opens reading pages without scripts, checks local targets, media, titles and previews, and looks for retired employment material.

### Reviewing the fixture

`tests/citations.jsonl` has one concrete URL per line. It is independent of the redirect implementation. `tests/retired.json` lists excluded routes and their descendants. Normal builds fetch public files directly. Only a fixture audit needs the old checkout and both source snapshots.

The baseline combines the old router, Shell, panels, curated site.ts and generated site-index.json (old site revision c848bd3), with the [platform record](https://github.com/sutton-signwriting/platform-record) and all eight repositories in its manifest at main and v1.0.0. The released Formal SignWriting entry uses `encoding-authority-and-stability` where main uses `encoding-stewardship-and-stability`. Both retain their presentations. No retained entry in these snapshots supplies a graph or links array. The two Wikimedia companions occur only in the old index and source. Boundary Actions occurs only in curated copy. The two Wikimedia Markdown files in `src/content/wikimedia-brief/` preserve the old site's public copies dated 13 October 2026. The build fetches Boundary Actions from [the last public revision before its removal](https://github.com/sutton-signwriting/unicode-and-signwriting/blob/c978c3283413f45129959a7f17ca13088eb71a82/entries/facial-orthography-boundary/boundary-actions.md). These three companions have their own provenance and no release DOI. Each companion page includes its own local `source.md`. The parameter cases exercise the handlers and the Wikidata P14164 formatter with concrete input.

For a source audit, extract each public repository into a directory named by its slug under each snapshot root, including `platform-record`. With the historical inputs available, run from the repository root

```sh
python3 scripts/citations.py OLD_SITE/site MAIN_ROOT V1_ROOT > /tmp/candidate.jsonl
diff -u tests/citations.jsonl /tmp/candidate.jsonl
```

Review new and changed expectations, including links absent from the index. The script retains previous addresses and reports historical rows. Never redirect output over its input. After accepting additions, update the sorted address digest in `tests/coverage.spec.ts` using the reported value. Keep the 61 curated citations reconciled separately.

The browser checks use visible headings. For future readers they check the Series DOI on its landing, a visible link to the Series from each entry, the entry title in the primary heading or return link and the document heading inside the article, or the current slide number and title in the active step. Parameter cases check named form controls, edit a symbol, search filter or text input where applicable, and reopen the resulting URL in a fresh browser context. Adjust these observations to the actual accessible controls as slices land, keeping fixture expectations independent.

## Formal SignWriting Analyzer

Edit the introduction and preview in `src/content/analyzer.md` and the controls and feedback in `src/content/analyzer-guidance.json`. The 45 segments in `src/content/analyzer-passage.fsw` come from the live site's `FormalAnalyzerPanel.svelte` at c848bd3. The first segment supplies the single sign. The tool joins the lines with spaces and uses `@sutton-signwriting/core` to generate both SWU examples.

Quick inspection counts signs, standalone symbols and punctuation separately. Choose a segment in the preview or the source list to see its structure. Each FSW key opens the corresponding form in the Alphabet Viewer. Use selected replaces the draft with the original segment in its current encoding. Style strings stay in the input and equivalent text. Only parsed visual properties reach the SVG renderer.

Animate reveals the spelling and drawing together. Finish animation or return to the input to edit the complete text. Passage previews start at 70% and adjust from 30% to 150%. Read down each column and scroll right for the next one. Print preview lays out the complete passage at the chosen scale, including columns outside the visible area.

Opening `/analyzer/` restores the last edit from this browser when available. A shared `#fsw/`, `#swu/` or `#text/` fragment takes precedence, including an empty value. Opening a link leaves the draft intact until the next edit. Use Share analysis to capture the current input and selected argument. After building, run `npx playwright test analyzer.spec.ts` to check examples, conversions, drafts and shared links, including the [Wikidata P14164](https://www.wikidata.org/wiki/Property:P14164) formatter.

## Alphabet

Edit the Alphabet Viewer introduction and preview in `src/content/iswa-viewer.md` and the lookup guidance in `src/content/iswa-viewer-guidance.json`. The viewer lives at `/alphabet/`. An address such as `/alphabet/#swu/hands/S100/S10012` preserves the display mode, category, group and variant. The original site's `iswa.js`, `iswa2010.js` and `iswa-names.js` at c848bd3 supply the grouped keys, representative forms and names in `src/lib/iswa/inventory.json`. The black-and-white illustrations come from the same revision. The collection lacks S15b40 and S15b50. For links to those fills the viewer labels the form unavailable and shows the fill-zero illustration at the requested rotation. A missing illustration never changes the selected key. Vite bundles the Sutton fonts from npm.

The explanation at `/alphabet/about/` uses `src/content/iswa-about.md`, adapted from the original site’s `iswa-about` entry in `site.ts` at c848bd3.

Edit the Browse All Base Symbols introduction and social preview in `src/content/iswa-reference.md` and the filter guidance in `src/content/iswa-reference-guidance.json`. The build combines the viewer inventory with the available hand illustrations for the script-free table at `/alphabet/reference/`. The Share filters link preserves the category, group, query and code mode. For example, `/alphabet/reference/#swu/hands/S100?q=S10012` shows the Index hand as U+40013.

After building, run `npx playwright test alphabet.spec.ts` to check the table, hand examples and viewer together.
