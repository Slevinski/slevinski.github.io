# 13: Open a shared Formal SignWriting analysis

**What to build:** A reader opening an analyzer address sees the input that was shared and can inspect, convert and share it again.

**Blocked by:** 01 Prove a Legacy Link on a deployable skeleton

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Make the analyzer reachable from Publications and `#page/formal-signwriting-analyzer`. Use npm `@sutton-signwriting/*` packages for parsing, conversion, rendering and fonts.
- [ ] Honor `fsw`, `swu` and `text` arguments. Decode once and preserve spaces, Unicode, encoded delimiters and embedded slashes. An explicit input takes precedence over local defaults.
- [ ] Verify the bare analyzer and shared symbol, sign and passage examples in the browser. Check the input, detected encoding, rendering and equivalent representation where valid. Reopen an edited example and handle unfamiliar text without losing it.
