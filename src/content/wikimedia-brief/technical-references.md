# Technical References for Wiki Writing

**Text models, editing tools, research, and integration routes**

Living companion to [Wikimedia Brief](essay.md) and
[Writing Signed Languages on a Wiki](wiki-writing.md) · 13 October 2026.
Added after the archived v1.0.0 series release. Linked project and hosting
documentation should be checked when implementing an integration.

## Text model and preservation

Use FSW as canonical production text and SWU when an equivalent Unicode-oriented
representation is useful. Preserve selected symbols, sign boundaries, and authored
spatial relations, including facial arrangement. Keep rendering and optional style
separate from the authored composition.

- [Formal SignWriting technical series](https://github.com/sutton-signwriting/formal-signwriting): the current reading path for the text model, FSW/SWU, grammar, search, layout, rendering, and styling.
- [Formal SignWriting archival record](https://doi.org/10.5281/zenodo.20074767): the citable series release.
- [Developer Notes](../developer-notes/essay.md): encoding, storage, conversion, and compatibility guidance.
- [Text Architecture And Written Signs](../unicode-overview/text-architecture-and-written-signs.md): why the signbox's authored spatial data belongs in the text.
- [Facial Orthography Boundary](../facial-orthography-boundary/essay.md): the production-preservation assessment of the official Unicode facial model.
- [Compatibility Matrix](../facial-orthography-boundary/compatibility-matrix.md): comparison of FSW, SWU, and the official Unicode model.

Formal SignWriting in ASCII (FSW) is the canonical encoding string for spelling a
sign. SignWriting in Unicode (SWU) is an experimental encoding design, 100%
compatible with FSW through lossless correspondence. SWU is not part of the Unicode
standard. Both are incompatible with the official SignWriting design introduced
in Unicode 8. These distinctions concern data preservation and compatibility;
linguistic spelling preferences remain with writers and readers.

## Tools Steve supplies

| Purpose | Environment | Source and documentation |
| --- | --- | --- |
| Parse, validate, convert, and query sign text | JavaScript, browser, Node.js | [core](https://github.com/sutton-signwriting/core) |
| Render SVG or PNG | JavaScript, browser | [font-ttf](https://github.com/sutton-signwriting/font-ttf) |
| Render with the symbol database | Node.js | [font-db](https://github.com/sutton-signwriting/font-db) |
| Display writing with web components | Browser | [sgnw-components](https://github.com/sutton-signwriting/sgnw-components) |
| Compose and edit signs visually | Browser | [SignMaker](https://github.com/sutton-signwriting/signmaker) |
| Process sign text | Python | [core-py](https://github.com/sutton-signwriting/core-py) |
| Render SVG or PNG | Python | [font-py](https://github.com/sutton-signwriting/font-py) |
| Process sign text | PHP | [core-php](https://github.com/sutton-signwriting/core-php) |

Each repository provides its own installation, release, and usage information.
The [technology website](https://www.sutton-signwriting.io/) links the tools and
their documentation.

The [unicode8 package](https://github.com/sutton-signwriting/unicode8) has a separate
role: processing, inspecting, and bridging official Unicode SignWriting material.
The [Package and Tooling Notes](../developer-notes/package-and-tooling.md) explain
why this compatibility tool is distinct from the recommended production path.

## Load, edit, and save with SignMaker

- [Open SignMaker](https://www.sutton-signwriting.io/signmaker/).
- [Open the application demo](https://www.sutton-signwriting.io/signmaker/demo.html).
- [Read the integration documentation](https://github.com/sutton-signwriting/signmaker#readme).

Another application can embed SignMaker, load a written sign using FSW or SWU,
and receive the updated writing in both encodings when the writer saves. The
SignMaker 2 web implementation is credited to Amit Moryossef.

That editor operation is available today. Connecting it to a wiki's storage,
permissions, revision history, and article editing is work for the integration's
developers. Saving an edited form does not, by itself, establish community approval
or decide how alternatives should be retained.

## Community software and research

| Project | Relevance |
| --- | --- |
| [SignWriting utilities](https://github.com/sign-language-processing/signwriting) | Structured FSW data, conversion, tokenization, and images for processing workflows. |
| [SignWriting evaluation](https://github.com/sign-language-processing/signwriting-evaluation) | Automatic comparisons of generated writing using several metrics. |
| [SignBank+](https://arxiv.org/abs/2309.11566) | Research on multilingual translation-dataset preparation using large language models. |

These projects have independent maintainers and project-specific input formats.
Automatic measures compare specified features. A wiki writing record can provide
additional evidence about usage, reader interpretations, and writing preferences
when the community agrees to that reuse.

## Integration and hosting

The [Wikimedia Brief](essay.md) documents earlier SignWriting work in Wikimedia
and its encoding boundary. Its infrastructure and property descriptions are dated
evidence, not a current operational audit.

The earlier SignWriting Cloud VPS servers went down, and the Incubator integration
needs redesign. A proposed browser-based display and editing integration can use
current libraries and components without relying on those old servers. Developers
would still need to connect the tools to Wikimedia's editing, storage, and revision
workflows. This is a proposed integration route.

For suitable companion tools that need hosted processing, Steve recommends
[Toolforge](https://wikitech.wikimedia.org/wiki/Portal:Toolforge/About_Toolforge).
Toolforge administrators manage the server pool; tool maintainers manage their
applications and runtime updates. This reduces the burden of maintaining a
separate virtual server.

- [Toolforge web services](https://wikitech.wikimedia.org/wiki/Help:Toolforge/Web): deployment options and supported environments.
- [Toolforge help](https://wikitech.wikimedia.org/wiki/Help:Toolforge): developer entry point.

Browser tools and Toolforge serve different needs. Hosting a companion application
on Toolforge does not automatically integrate it into MediaWiki, and these
references do not claim that a redesigned SignWriting integration is deployed.
