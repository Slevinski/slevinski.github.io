# 02: Check every Legacy Link before deployment

**What to build:** Steve can check a candidate site locally and see exactly which published addresses work, which still need a destination and which now open the wrong content.

**Blocked by:** 01 Prove a Legacy Link on a deployable skeleton

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Commit a reviewable fixture of concrete old addresses, origins, expected identities and states. Derive it independently from the old router and view handlers, curated links, `site-index.json` generation and the public platform record and eight Series sources, including released and embedded links.
- [ ] Reconcile all 61 curated links to the eight Series, plus every landing, entry, primary, alternate public slug, companion, graph, links view, presentation, cover and slide. Expand both slide spellings and the two old Science aliases. Include all other families in the spec, including six platform pages and six reader paths.
- [ ] Capture observed parameterized links and add round trips for Alphabet selections, search filters and analyzer input. Distinguish retired employment addresses from missing SignWriting content. Keep earlier citations when sources change.
- [ ] Run the fixture against the static build in a browser. Report the offending address, expected state and actual result for a missing page and for a successful load of the wrong document or slide. Confirm that the seed addresses pass.
- [ ] Report totals by family and Series. Reject conflicting expectations and unexplained omissions. During migration, distinguish outstanding rows from regressions in completed slices.
- [ ] Connect the check to the Pages workflow. Require zero outstanding or failing rows before deploying to the custom domain. Check the artifact for missing local link targets, media and reading-page metadata, and for retired employment content.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `80de171`, `41850cf`, log `work/codex-02.log`. 1,003 legacy links in fixture: 2 pass, 1,001 outstanding, 0 fail.
