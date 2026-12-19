# 5. Preserve cited destinations independently of site navigation

Date: 2026-12-19

This extends [ADR 2](0002-keep-legacy-links.md). Steve’s explicit priorities are stable addresses for every series and its documents, and Formal SignWriting Analyzer links used by Wikimedia. Keep the full existing inventory of 1,003 Legacy Links and browser checks as the engineering baseline because the working compatibility layer also protects shared selections, slides, searches, and reading paths.

## Consequences

- `https://steveslevinski.me/#series/unicode-and-signwriting` opens the Unicode and SignWriting series.
- `https://steveslevinski.me/#series/unicode-and-signwriting/facial-orthography-boundary/primary` opens the primary Facial Orthography Boundary document.
- `https://steveslevinski.me/#page/formal-signwriting-analyzer` opens the analyzer. Parameterized links preserve the supplied input and encoding, including Unicode and embedded slashes.

Verify the destination and state in the browser. A successful response or a redirect to a collection index cannot establish that a cited document opened.

Retain static prerendering, Markdown separation, public-source validation, and citation provenance. Use the live Alphabet Viewer, Browse All Base Symbols, and Formal SignWriting Analyzer as references for functionality, information density, and presentation in the new design. Keep ISWA 2010 clearly identified and available during ISWA 2027 development.
