# 05: Read all eight Series and their primary documents

**What to build:** A reader can browse every Series from Publications or open any cited entry directly, including entries missing from the old curated selections.

**Blocked by:** 02 Check every Legacy Link before deployment, 04 Read Foundations from a citation

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Extend the working Foundations reader to the other seven public `sutton-signwriting` repositories named in the spec at build time. Match all eight against the platform record. Keep the two retired employment collections out.
- [ ] Give `#series` a usable collection destination. Each Series has its distinct landing, ordered entries and overview, start-here or first reading entry as appropriate. Keep a Series landing distinct from an entry with the same name.
- [ ] Run every Series, entry and primary fixture row, including published slug variations. Assert the expected text, title, citation details, source links and local media on the built pages. Handle relative links and embedded Legacy Links from nested pages.
- [ ] A clean build needs only public inputs. Demonstrate a named build failure for an unavailable required source, missing primary or duplicate identity. Check that no collection silently disappears.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `d2e0698`, `a89aefd`, log `work/codex-05.log`. 33 tests pass; 133 legacy links pass, 861 outstanding.
