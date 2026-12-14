# 2. Keep every Legacy Link working in the browser

Date: 2026-12-13

Zenodo records cite addresses like `https://steveslevinski.me/#series/foundations`. The part after `#` never reaches the server, so server redirects cannot preserve them. A small script on the home page maps each old `#series/...` and `#section/publications` address to its new page. Tests cover every Legacy Link that published records cite.

Update 2026-12-13: this covers the platform record and every series, not only the Foundations example. Each keeps its current address.
