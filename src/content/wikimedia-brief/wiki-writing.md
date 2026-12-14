# Writing Signed Languages on a Wiki

**Authored composition, community orthography, and a durable writing record**

Living companion to [Wikimedia Brief](essay.md) · 13 October 2026.
This companion was added after the archived v1.0.0 series release. It presents a
community-writing proposal; it does not describe an implemented Wikimedia workflow
or an adopted Wikimedia policy.

## Writing together

A wiki can give people a shared place to write directly in their signed language:
to explain a subject, tell a story, record knowledge, and revise what others have
written. For SignWriting, that shared work includes composing signs in two
dimensions and discussing how those compositions communicate.

The central design question is how to preserve what people write while a
community develops its writing conventions. A useful system keeps authored forms
available, lets readers compare and discuss them, and records which forms people
choose to use. It can support publication without requiring every spelling
question to be settled before writing begins.

The language belongs to its community. SignWriting provides a script for writing
it. Different signed languages and regional varieties can use the same script
while developing their own conventions.

## What the writer authors

Valerie Sutton created the SignWriting symbols. The writer chooses which symbols
to use and their two-dimensional arrangement. Within a signbox, those symbols and
their spatial relationships form a written sign. Spatial composition is part of
the spelling.

Software must preserve that composition. A wiki revision that moves a symbol or
changes a facial arrangement may change the writing itself. Such a change should
be recoverable as a writing revision, with its author and explanation. Rendering
can change scale, color, or presentation while keeping the stored composition
available.

The writing system permits many compositions within its rules: clear writing,
awkward writing, ambiguous writing, experimental writing, and nonsense. Encoding
rules tell software whether a string has the expected structure. They do not tell
a community whether the sign is well written or what it means.

[Text Architecture And Written Signs](../unicode-overview/text-architecture-and-written-signs.md)
explains the preservation requirement. [Facial Orthography Boundary](../facial-orthography-boundary/essay.md)
applies it to facial writing and to the space communities need for future
orthographic development.

## Who decides which forms become accepted

There are two distinct routes to developing accepted writing.

In a committee-led route, an editor or small group decides what counts as good
writing and controls an approved collection. Depending on the committee's rules,
one member's objection can keep a sign or spelling out of that collection. That
decision affects which forms are published, made available, and remembered.

In a community-led route, users contribute, use, discuss, and compare forms. They
can establish a preference through majority agreement or another decision process
the community chooses. A spelling can also become statistically predominant
through repeated use. Its prevalence can be observed independently of an expert's
personal judgment, and it can become the community's practical default without
approval from an individual or small committee.

These routes locate authority differently. Community writing does not have to
wait for committee approval. Individual readers can offer informed judgments
without acquiring the power to exclude every form they dislike.

A community record can retain competing spellings, comments, evidence of use, and
changing support. That makes both prevailing practice and disagreement visible.
The record should identify the language and variety, context of use, and period
being described. Counts of occurrences and counts of different contributors
answer different questions about how widely a form is used.

## Writing preferences and article decisions

A community's spelling preferences and a wiki's decisions about article content
are related tasks with different purposes. A prevalent spelling tells us how
people write a sign. Decisions about a factual claim or an article's publication
also depend on that project's editorial rules.

The decision process belongs to the community and project. For example, English
Wikipedia determines consensus through editing and reasoned discussion, rather
than a simple majority count. Its [consensus policy](https://en.wikipedia.org/wiki/Wikipedia:Consensus)
should not be described as a spelling-ranking mechanism.

A proposed writing collection could therefore preserve alternatives and usage
records while an article uses a selected form. Publishing that article need not
erase the other spellings or declare a universal orthographic standard for the
language.

## A proposed contribution workflow

A wiki integration could connect five activities:

1. A contributor composes or edits a sign in a visual editor.
2. The application saves the written text with its author, source, language,
   variety, and revision history.
3. Readers discuss the intended reading and propose corrections or alternatives.
4. A related collection records forms and their use, so contributors can find
   commonly used spellings and examine disagreement.
5. Articles use selected forms while the writing record remains available for
   comparison, later revision, and teaching.

This is a workflow proposal. Its storage, interfaces, and decision process would
need to be designed by the people building and using the integration.

For current Sutton SignWriting-compatible tooling, Formal SignWriting in ASCII
(FSW) is the canonical encoding string for spelling a sign. SignWriting in Unicode
(SWU) is an experimental encoding design, 100% compatible with FSW through lossless
correspondence. SWU is not part of the Unicode standard. Both are incompatible with
the official SignWriting design introduced in Unicode 8. A canonical encoding
preserves a composition; it does not choose the preferred linguistic spelling.

A visual editor can make this text usable without requiring contributors to type
encoding strings. [SignMaker](https://www.sutton-signwriting.io/signmaker/) already
provides the editing component: another application can load a sign, let the writer
edit it, and receive the saved writing. Connecting that operation to wiki articles,
revision history, and a collection of alternative forms is additional integration
work. The [technical references](technical-references.md) identify the tools and
documentation.

## A continuing resource for readers and writers

Orthography takes time to develop. Preserving writing during that development
gives a community material for comparison and teaching: commonly used forms,
disputed forms, an original and its proposed correction, and explanations of why
readers prefer one composition.

Good and bad examples are most useful when their context and the reader's reasons
remain attached. A suggested correction may become widely accepted, remain local,
or continue to be disputed. The collection can record those outcomes over time.
It can teach both what communicates clearly and what readers find difficult.

Such a collection can also support corpus work, translation, machine learning,
and AI when reuse is agreed and the source and revision information are retained.
Research exports should distinguish usage evidence, community preferences, and
individual review judgments. These are different kinds of information about the
writing.

## Responsibilities and the Wikimedia route

Steve Slevinski supplies the SignWriting text-processing, rendering, component,
and editing tools. Developers of a wiki integration would build and maintain the
connection to that project's contribution and publication workflows. Writers and
readers would develop the writing practices and decide how preferences are
established.

For Wikimedia, a proposed Incubator redesign can draw on current browser tools
without depending on the earlier SignWriting Cloud VPS servers. Suitable companion
tools needing hosted processing can be evaluated for Toolforge. The
[technical references](technical-references.md#integration-and-hosting) explain
these routes and point to the relevant documentation.

The lasting resource is the writing itself: preserved compositions, their history,
the evidence of their use, and the judgments communities make as they learn to
write together.
