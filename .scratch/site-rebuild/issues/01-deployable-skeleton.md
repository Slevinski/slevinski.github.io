# 01: Prove a Legacy Link on a deployable skeleton

**What to build:** A reader following `https://steveslevinski.me/#section/publications` reaches a real Publications page, can identify the platform record and can return home by clicking Steve’s name.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Prerender home and Publications with SvelteKit and Svelte 5. Both open on a plain static host, with distinct titles, previews and readable HTML before scripts run. Keep authored text in Markdown.
- [ ] Show the platform record’s actual title, version, DOI and public source from the public `sutton-signwriting` platform-record repository at build time. No local checkout of the old site is required.
- [ ] Give visitors working navigation to Publications and home. Provide the footer with slevinski@signwriting.org, GitHub, Sutton SignWriting Office, sutton-signwriting.io and Patreon. Verify the destinations. Add each remaining navigation item in its agreed position as its page lands.
- [ ] A small script on home recognizes `#section/publications` on arrival and on a hash change. Replace the current history entry with the local prerendered Publications destination. Keep `#home` working without a server redirect.
- [ ] Seed the Legacy Link fixture with those two addresses. In a real browser against the artifact, test a cold arrival, a fragment change on home, the visible record, refresh, Back without a loop, an ordinary anchor and an unknown fragment.
- [ ] Prepare a GitHub Actions workflow for one public repository that builds, tests and deploys the tested artifact to GitHub Pages at steveslevinski.me. Verify the build and end-to-end test locally. Leave publication and domain changes for launch.

## Build log

- Built by Codex `gpt-6.3-astra` (default profile), commits `1fe7206`, `02e2134`, log `work/codex-01.log`.
