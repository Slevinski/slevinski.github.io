# 18: Introduce Steve with the Hero Signs

**What to build:** Visitors meet Steve on home, see SIGN and WRITING and can immediately choose between his story and exploring the Alphabet.

**Blocked by:** 11 Explore and share an Alphabet symbol, 14 Tell My Story from 1998 onward, 15 Show Infrastructure and dated Current Work, 16 Explain what Patreon support makes possible, 17 Introduce Publications and the Forthcoming article

**Status:** ready-for-agent

**Type:** Content-writing (Codex drafts in Markdown, Steve reviews)

- [ ] Write a brief first-person introduction distinct from the My Story teaser. Use Steve’s portrait from https://github.com/Slevinski.png with appropriate alternative text.
- [ ] Render the two written Hero Signs with their respective SIGN and WRITING captions using the npm SignWriting rendering resources. Give Steve the signs, captions and introduction to review together.
- [ ] Provide prominent working links to My Story and the Alphabet. Assemble the complete home page with the teaser, three or four featured Infrastructure items, Current Work, Publications introduction and Support invitation supplied by the preceding tickets. Review the whole page for repetition and reading order.
- [ ] At narrow and wide widths, test the portrait, both signs with captions, both starting links and the name link home. Follow My Story, Alphabet, Infrastructure, Publications and Support in that navigation order and verify the shared footer. Check that the introduction and links are present in the initial HTML.

## Build log

- Run with `-p astra`: content and home design ticket, Steve asked for Codex astra on site copy (2026-12-13). Steve reviews the draft.
- Built by Codex `gpt-6.3-astra` via `-p astra`, commits `6b0cdab`, `c30c987`, log `work/codex-18.log`. 93 tests, 1,003 legacy links pass. Hero Signs: US SignPuddle 3309 (SIGN), 4204 (WRITING). Awaiting Steve review.
