# 06: Read companion documents at their cited addresses

**What to build:** A reader can switch between a primary document and each of its named companions, or open a companion directly from a citation.

**Blocked by:** 05 Read all eight Series and their primary documents

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Include declared companion documents, secondary artifacts, evidence notes and addenda. Honor published labels, slugs and fallback names, including names inferred by the old reader when the index omitted one.
- [ ] Prerender the actual companion body, supporting media, Markdown access, print view and applicable citation information. Provide a return link to its primary document.
- [ ] Test every companion fixture row against its own title and text. Include technical-notes, evidence-and-model-notes, historical-notes, package-and-tooling and boundary-actions. A missing companion must not silently open the primary document.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `d927a14`, `89b1a4b`, log `work/codex-06.log`. 37 tests, 27 companion citations pass; 834 links outstanding.
