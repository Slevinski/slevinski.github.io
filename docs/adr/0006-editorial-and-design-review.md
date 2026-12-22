# 6. Review representative writing and rendered pages before site-wide implementation

Date: 2026-12-19

The first rebuild passed technical checks while its voice and visual direction remained unreviewed. Extend [ADR 3](0003-sveltekit-static.md) with staged review so Steve can assess the writing and design together before those choices spread across the site.

## Editorial authority

Use first person for Steve’s work and responsibilities and direct, precise exposition for the subject matter. Draw on the published material while preserving the original research documents.

- Steve’s statements and approved updates govern personal history, current work, intentions, and commitments.
- Published research and documented cases govern claims about evidence and adoption. Respect their limits on conclusions about scale and outcomes.
- Software and its documentation establish capabilities. Official repositories and Zenodo records establish publication identity and versions.
- Approved statements and published stewardship materials govern funding invitations. Omit financial figures, commitments, and prospective relationships unless Steve supplies and approves them.

Resolve unverified claims before publication. Keep tests focused on behavior, citations, and established requirements. Revisit assertions that freeze superseded copy or layouts.

## Review sequence

1. Review representative homepage copy against the agreed organization and sources.
2. Compare two or three rendered directions using that copy. Combine a personal research site’s identity with scholarly typography, simple layouts, meaningful SignWriting examples, and compact organization for resource-heavy pages.
3. Review desktop and mobile versions together. Obtain Steve’s approval of a complete homepage, a representative reading page, and an interactive tool before extending the direction across the site.
4. Verify the integrated build, browser behavior, and Legacy Links. Obtain Steve’s explicit release approval before publication or deployment.

## Launch and ongoing deployment (2026-12-22)

Initial release approval was completed on 2026-12-22 and the site launched on `Slevinski/slevinski.github.io` (`main`). Ongoing pushes to `main` auto-deploy via GitHub Actions Pages once `npm run check`, `npm run build`, `node tests/build-check/series.mjs`, and the full Playwright suite (`REQUIRE_COMPLETE=true`) pass.
