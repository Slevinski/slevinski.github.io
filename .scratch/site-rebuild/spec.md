# Rebuild steveslevinski.me as Steve’s personal SignWriting site

## Problem Statement

A visitor who wants to know why Steve Slevinski works on SignWriting has to pick through material aimed at employers. Someone looking for a symbol, a tool or a paper has to know how the old site was organized. Readers arriving from Zenodo have a different need. They already have an address and expect to open the exact work they cited, sometimes at a particular slide.

Steve needs to tell his story in his own voice, update what he is working on and keep those citations usable while the public collections evolve.

## Solution

Start with Steve, two examples of written signs and a choice between reading his story and exploring the Alphabet. Give Infrastructure, Publications and Support their own places alongside those two. Let readers go straight from an existing citation to the same document, view or selection. Give every reading page a title, a preview and text people can read as soon as it opens.

## User Stories

1. As a first-time visitor, I want to see Steve’s portrait and read a short first-person introduction, so that I know whose site I have reached.
2. As a newcomer to SignWriting, I want to see the Hero Signs SIGN and WRITING with captions, so that I can connect the written signs with their meanings.
3. As a visitor, I want direct links to My Story and the Alphabet, so that I can start with a personal account or try the writing system.
4. As a reader, I want a short story teaser on home, so that I can decide whether to read the longer account.
5. As a returning visitor, I want three or four examples of Infrastructure and a dated Current Work note on home, so that I can find a tool and see what has changed.
6. As a visitor, I want short introductions to Publications and Support on home, so that I can find the papers or help sustain the work.
7. As a reader on any page, I want the same five destinations and Steve’s name as a link home, so that I can find my way back from a deep link.
8. As a community member, I want Steve’s email and links to his other public work in the footer, so that I can reach him or follow the work elsewhere.
9. As a reader of My Story, I want to know what happened in Steve’s family in 1998, so that I understand why signing mattered to him.
10. As a parent, I want concrete examples of signs Steve and his son shared and invented, so that I can picture their exchanges before speech.
11. As a reader, I want to meet Valerie Sutton and the communities who contributed to SignWriting, so that I understand who created it and how the work grew.
12. As a writer, I want to learn what became possible as the tools and encodings changed, so that the technical milestones make sense to me.
13. As a reader checking a date, I want a secondary timeline, so that I can locate a milestone without interrupting the story.
14. As a learner, I want a short explanation of ISWA 2010 alongside the viewer and base symbol reference, so that I know how the Alphabet is organized.
15. As a writer, I want to browse categories and groups and compare fills and rotations, so that I can find the symbol I mean.
16. As a user of the reference, I want to filter bases, see hand illustrations and open a result in the viewer, so that I can check the exact form.
17. As a teacher, I want to reopen a shared Alphabet selection in the same display mode, so that my students see the same symbol.
18. As a developer, I want a shared Formal SignWriting analyzer link to load its input, so that I can inspect and compare the encoded text.
19. As a tool user, I want Infrastructure grouped by what I can do, so that I can find the right resource without knowing its project name.
20. As a contributor, I want Steve’s role on each item, so that I can distinguish what he created, maintains or is developing.
21. As a regular user, I want Current Work to show when Steve last had something meaningful to report, so that I can judge how current the information is.
22. As a reader, I want the platform record, its guides and every Series in Publications, so that I can understand how a particular paper fits the whole.
23. As a researcher, I want to follow a topic or a saved reader path, so that I can pick up the intended reading sequence.
24. As a reader with a saved search, I want its terms and document kind restored, so that I can find the same material.
25. As a reader following a Legacy Link, I want to land on the cited Series, entry or document, so that I never have to reconstruct a citation by searching.
26. As a reader checking a claim, I want the named companion document and its source, so that I can inspect the right evidence or addendum.
27. As a presenter, I want a link to open the exact cover or numbered slide, so that I can resume a presentation in context.
28. As a reader exploring an entry, I want its graph and collected links where supplied, so that I can follow the relationships and supporting resources.
29. As a reader with an older Science citation, I want the corresponding Foundations entry and view, so that a move between collections does not break my reference.
30. As a researcher citing a work, I want the correct title, version, DOI, license and source where supplied, so that I can distinguish a release from a living document.
31. As a reader of Written Language & Literacy, I want to see the status of the article in 29.2, so that I know when an Author Version is available.
32. As a potential supporter, I want to know what Patreon makes possible for people who cannot pay, so that I can decide whether to help.
33. As Steve, I want to review the copy and change a dated note once, so that I can keep the site accurate without editing its presentation.
34. As Steve, I want to know which citations would break before a release, so that I can correct missing material before readers encounter it.

## Implementation Decisions

### Reading and navigation

- Follow ADRs 0001–0003. Use one public repository with fresh history. GitHub Actions builds and tests the static site and deploys that artifact to GitHub Pages at steveslevinski.me. A clean checkout must work independently of the old site and any private repository.
- Use SvelteKit with Svelte 5 and static prerendering. Serve complete reading pages with distinct titles and preview metadata on direct requests and refreshes. Keep the viewer, analyzer and interactive publication views usable in the browser. Use the npm `@sutton-signwriting/*` packages for SignWriting conversions, rendering, components and fonts. Include the required Alphabet data and black-and-white hand illustrations.
- Keep authored copy in Markdown separate from components. Codex drafts the new copy in the content tickets. Steve reviews it. Reuse the same selected Infrastructure items and dated Current Work note on home and Infrastructure.
- The top navigation reads **My Story, Alphabet, Infrastructure, Publications, Support**, in that order. Steve Slevinski links home. The footer offers slevinski@signwriting.org, GitHub, Sutton SignWriting Office, sutton-signwriting.io and Patreon. Verify the destinations before linking.
- Home pairs the short introduction with Steve’s [GitHub portrait](https://github.com/Slevinski.png) and the captioned Hero Signs. Include both direct starting links, the teaser, three or four linked Infrastructure items, Current Work, an introduction to Publications and a Support invitation.

### What visitors will find

- **My Story** opens in 1998 with the birth of Steve’s first son, who was hearing, and Steve reading *Baby Signs*. Tell how hand and eye develop faster than mouth and ear, in the context of their experience. Together they built about 40 signs the boy used before he could talk. Include more, all done, milk and juice, and how Steve echoed signs the boy invented. He stopped signing after he began speaking. Describe how Steve saw signing help his development.
- Continue in 2004 with Steve’s collaboration with Valerie Sutton. Credit Valerie as the creator of SignWriting and show what community members contributed. Explain the evolution of tools and encoding through things people could do, such as writing, sharing, preserving and searching signed text. Keep the timeline secondary.
- **Alphabet** brings forward the existing International SignWriting Alphabet 2010 viewer, filterable base symbol reference and explainer. Preserve category and group browsing, lookup by name, key, SWU symbol or code point, fill and rotation, hand illustrations, display modes and shareable selections.
- **Infrastructure** groups linked items under writing and dictionary tools, software foundations, sites and preservation, and encoding and compatibility. Label Steve’s role on each with `created`, `maintains` or `developing`. Current Work is a short dated box about the platform rewrite covering login, SignPuddle and the nexus server. Change the date only for a meaningful update.
- **Publications** presents Steve’s papers, the platform record, the eight Series and their readers. List the Written Language & Literacy 29.2 article as **Forthcoming**. Publication and embargo expiry are separate events. Add an **Author Version** link only after confirmed expiry. Do not infer a date or ship an embargoed copy.
- **Support** explains how Patreon funds better tools and higher usage for people who cannot pay but still need the tools. Link directly to Steve’s Patreon.

### Publication sources and identity

At build time fetch the public `sutton-signwriting` platform-record repository and these eight Series repositories, using the public release record to match identities and versions.

| Series identifier | Example entry from the old site | Distinct Series links in curated copy |
| --- | --- | ---: |
| `evidence-and-adoption` | `what-the-current-evidence-base-shows` | 6 |
| `formal-signwriting` | `the-shape-of-a-sign` | 11 |
| `foundations` | `start-here` | 4 |
| `infrastructure-and-program` | `executive-brief` | 9 |
| `language-and-literacy-research` | `the-four-language-pathways` | 6 |
| `signed-language-writing-critical-review` | `a-layer-based-evaluation-of-signed-language-writing-systems` | 11 |
| `unicode-and-signwriting` | `unicode-overview` | 10 |
| `writing-and-representation` | `perspective-and-authored-space` | 4 |

The 61 distinct links in the old curated copy give a minimum to cross-check. The Series sources and reader controls expose further addresses.

Render real documents locally. Preserve the published order, overview or start-here entry, primary artifacts, companion documents, relative links, supporting media and source access. Retain the distinction between the platform, Series and individual work when displaying citation details. Include living companions alongside released material with their provenance clear. A missing required public source must surface as a build error identifying the affected work.

### Legacy Link contract

A fragment never reaches GitHub Pages. A small script on home recognizes a Legacy Link on arrival and on a hash change, then replaces the current history entry with the corresponding local destination and state. Keep old addresses valid inputs. Preserve ordinary anchors and browser Back. Resolve embedded legacy references from reading pages as well. An unknown fragment must leave the site usable.

Build a versioned **test fixture** from the union of the old router and its view handlers, the old site-index generation rules and curated links, and the public platform and Series sources. Record each concrete address, its origin and the expected content identity and state independently of the new redirect code. Include cited and embedded addresses even when absent from the generated index. Reconcile with released records as well as the current public sources. Preserve prior rows when a later source changes. Review additions and discrepancies explicitly.

| Legacy Link family | Required destination or state |
| --- | --- |
| `#home`, `#page/about`, `#page/licensing` | Home, My Story and the relevant licensing and reuse information |
| `#section/publications` | Publications with the platform record and access to all eight Series |
| `#section/publications/reader-paths/<key>` | The selected path for each of `shared-core`, `new-reader`, `ai-technical`, `researcher`, `stewardship-funder` and `standards` |
| `#section/<topic>` | Preserve the relevant material for `science`, `evidence`, `review`, `formal-signwriting`, `unicode`, `stewardship` and `iswa` |
| Platform record pages under `#page/` | Each of `ai-orientation`, `how-to-read-the-platform`, `layer-aware-evaluation`, `technical-claim-routing`, `claims-and-evidence-map` and `the-inevitable-text` opens its own document. Reader paths are separately addressable above. |
| `#series` and `#series/<name>` | Access to the collection and each Series landing page, preserving its own overview |
| `#series/<name>/<entry>` and the same address ending in `/primary` | The entry’s primary document, including overview entries and any published alternate identifiers |
| Entry views | Expand each declared companion slug, secondary artifact, evidence notes and addendum, including fallback slugs. Preserve `graph` and `links` where supplied, including links contributed by slides. |
| Entry presentations | Expand `/presentation`, `/presentation/<n>` and `/<n>` for each entry, with cover 0 and every body slide from 1 through its actual slide count. Preserve any published view with a slide argument. |
| `#series/the-science-of-sutton-signwriting/<entry>` | Forward `language-without-sound` and `the-shape-of-writing` to Foundations with the same view and slide. Both `essay` and `handout` select the primary document. |
| `#page/iswa-about`, `#page/iswa-alphabet`, `#page/iswa-reference` | Explainer, viewer and base reference. Preserve optional `key` or `swu` mode, category, group and symbol selection. |
| `#page/formal-signwriting-analyzer` | Open the analyzer alone or with `fsw`, `swu` or `text` and the original input, including Unicode, spaces and embedded slashes. |
| `#page/site-index` | Preserve search terms, including an unprefixed query, and the `q:` and `k:` query and kind arguments. |

The table defines how to enumerate the fixture. The build tickets must produce the actual list, including every finite publication view and slide. For user-supplied values, retain all observed links and test the parameter rules with additional round trips. Keep a separate exclusion list for retired employment material so that dropping a cited SignWriting item cannot pass unnoticed.

## Testing Decisions

### Test seams proposed for Steve’s approval

1. **A browser using the built site on a plain static host.** Open every fixture address and assert what the reader sees, including the correct document, active view, slide title and number, selected symbol or decoded input. A successful HTTP response alone cannot detect a redirect to the wrong paper. Exercise same-page fragment changes, refresh, Back, ordinary anchors, navigation, search and interactions at narrow and wide widths. Check that the Author Version is absent while embargoed.
2. **The public build and its output.** From a clean checkout, compare source identities and the reviewed fixture with the deployable artifact. Detect missing destinations, conflicting mappings for one address, invalid counts, lost citations, unresolved internal links and missing media. Verify titles, previews and readable bodies with scripts disabled. Exercise failure with a required source missing. Check that the build excludes retired employment content and embargoed material.

The old discovery validator checks identifiers, routes, kinds and totals. Reuse those checks at the build boundary. It cannot see browser fragments or prove which slide actually opened. Keep tests focused on these two observable boundaries. Steve’s editorial review covers voice, personal details, attribution, the signs and publication status.

## Out of Scope

- Employment and job-search content, including the résumé, capabilities, work offers, contact-for-hire, DMS builder and review, DMS Plan and University of Iowa bridge Series.
- Rewriting the published collections, moving their source repositories, changing Zenodo citations or bringing private publishing work into this site.
- Building the login, SignPuddle or nexus server rewrite, running a news feed, or processing payments on the site.
- Releasing the Author Version during the embargo.

## Further Notes

The specification and local tickets are for review before implementation. The first slice demonstrates a real Legacy Link on a deployable skeleton. Each later slice adds working destinations. Before the domain changes over, the complete fixture must pass with no outstanding destinations. Steve reviews the new copy before publication.
