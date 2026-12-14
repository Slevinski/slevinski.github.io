# 10: Reopen a saved site search

**What to build:** A reader can open a saved site index query, narrow it to a document kind and reach the matching publication.

**Blocked by:** 06 Read companion documents at their cited addresses

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Restore `#page/site-index` with an unprefixed query or encoded `q:` and `k:` arguments. Support all, section, page, Series, entry, primary document and companion document filters.
- [ ] Index the retained public sections, pages, Series, entries and documents available in the build, including primary and companion text. Include newly added reading pages as they land. Exclude retired employment material.
- [ ] Validate unique record identities, routes and totals using the old discovery checks as a precedent. Test a query with spaces, filtered companion results, an empty result and reopening a shared search. Follow a result to the expected document.
