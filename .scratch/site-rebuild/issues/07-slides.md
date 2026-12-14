# 07: Resume a presentation at the exact slide

**What to build:** A presenter opens a saved slide, steps backward or forward and shares the current position with another reader.

**Blocked by:** 05 Read all eight Series and their primary documents

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Use the actual entry cover, slide order, imagery, text, diagrams and available notes. Preserve the cover as slide 0 and number the body slides from 1.
- [ ] Verify the presentation view without a number and both `#series/<name>/<entry>/presentation/<n>` and `#series/<name>/<entry>/<n>` for every position. Include forwarded Science links and entries with only a cover.
- [ ] Assert the entry, slide number and visible content for each address. Exercise selection, previous and next at the boundaries, sharing and refresh on the static build.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `4ebde85`, `5bd6574`, log `work/codex-07.log`. 41 tests, 333 slide pages, 794 presentation links pass. Public entries have image prompts but no artwork.
