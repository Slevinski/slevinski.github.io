# 11: Explore and share an Alphabet symbol

**What to build:** A visitor chooses Alphabet in the top navigation, finds an ISWA 2010 symbol and shares the same selection with another reader.

**Blocked by:** 01 Prove a Legacy Link on a deployable skeleton

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Move the existing viewer, its inventory and names, the black-and-white hand references and the rendering resources it needs. Use the npm `@sutton-signwriting/*` packages for conversions, components and fonts. Keep vendored library copies out.
- [ ] Preserve the seven categories, 30 groups and 652 bases. Support lookup by key, name, SWU symbol and code point, browsing and selection within the six-fill by sixteen-rotation matrix.
- [ ] Handle `#section/iswa` and `#page/iswa-alphabet` including optional key or SWU mode, category, group and symbol. Preserve partial selections and the selected variant on refresh and sharing.
- [ ] Test a hand and a non-hand symbol on the static build at narrow and wide widths. Assert the glyph, identifier and matching hand illustration where applicable. Check the fallback for an unavailable fill illustration and a failed lookup.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `2f2bb66`, `e4e7b45`, log `work/codex-11.log`. 66 tests; 652 bases; 2 missing hand illustrations fall back to base.
