# 03: Read the platform record and its guides

**What to build:** From Publications or a saved address, a reader can open the platform record, read its orientation material and find the relevant citation and reuse terms.

**Blocked by:** 01 Prove a Legacy Link on a deployable skeleton

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Extend the platform record on Publications with the public release information and source links. Distinguish archived material from living companions.
- [ ] At build time bring in the six named guides from the public platform record. Verify `#page/ai-orientation`, `#page/how-to-read-the-platform`, `#page/layer-aware-evaluation`, `#page/technical-claim-routing`, `#page/claims-and-evidence-map` and `#page/the-inevitable-text` against their distinct headings and bodies.
- [ ] Keep Markdown access, print readability and links back to Publications. Preserve `#page/licensing` with the relevant reuse information and no employment material.
- [ ] Verify each direct page has complete HTML and preview metadata. A missing required guide fails the build with its identity.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `ae37052`, `bd5ef34`, log `work/codex-03.log`. 17 tests pass.
