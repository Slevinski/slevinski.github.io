"""Print a candidate fixture from old site/, public main/ and v1.0.0/ snapshots."""
from collections import Counter
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

old, main, release = map(Path, sys.argv[1:])
retired = json.loads(Path("tests/retired.json").read_text())
rows = {}


def add(route, origin, family, heading, **state):
    row = dict(address="https://steveslevinski.me/" + route, family=family,
               heading=heading, **state)
    previous = rows.setdefault(route, dict(**row, origins=[]))
    if previous != dict(**row, origins=previous["origins"]):
        raise ValueError(f"Conflicting expectations for {route}: {previous} vs {row}")
    cite(route, origin)


def cite(route, origin):
    if any(route == r or route.startswith(r + "/") for r in retired):
        return
    if route not in rows:
        raise ValueError(f"Unreconciled {origin} link {route}")
    if origin not in rows[route]["origins"]:
        rows[route]["origins"].append(origin)


def heading(path):
    return re.search(r"^# (.+)$", path.read_text(), re.M)[1].strip()


def entry(path, series, origin):
    data = json.loads(path.read_text())
    slug = data["slug"]
    base = f"#series/{series}/{slug}"
    identity = dict(series=series, entry=data["title"])
    primary = data.get("primary_artifact", {})
    file = primary.get("file") or data.get("essay") or data.get("handout") or data["orientation"]
    title = heading(path.parent / file)
    add(base, origin, "entry", title, view="primary", **identity)
    for name in sorted({"primary", primary.get("public_slug") or primary.get("publicSlug") or "primary"}):
        add(base + "/" + name, origin, "primary", title, view="primary", **identity)

    docs = list(data.get("companion_documents", []))
    if secondary := data.get("secondary_artifact"):
        docs.append(dict(secondary, slug=secondary.get("slug") or "addendum"))
    for key in ["evidence_notes", "addendum"]:
        if data.get(key):
            docs.append(dict(file=data[key], slug=key.replace("_", "-")))
    for doc in docs:
        view = doc.get("slug") or Path(doc["file"]).stem
        add(base + "/" + view, origin, "companion", heading(path.parent / doc["file"]),
            view=view, **identity)

    slides = data.get("slides", [])
    graph = data.get("graph") or {}
    nodes = graph.get("nodes", [])
    resources = {}
    for item in [data] + slides:
        for link in item.get("links") or []:
            href = (link.get("href") or "").strip() or (link.get("route") or "").strip()
            if href:
                resources[link.get("label") or href, href] = None
    for n, slide in enumerate([data] + slides):
        views = {}
        if nodes:
            start = next((node for node in nodes if node["id"] == graph.get("start_node")), nodes[0])
            selected = next((node for node in nodes if n and slide.get("id")
                             and node.get("slide_id") == slide["id"]), start)
            views["graph"] = dict(node=selected["title"])
        if resources:
            views["links"] = dict(resources=[label for label, href in resources])
        for view, state in views.items():
            for suffix in ([f"/{n}"] if n else ["", "/0"]):
                add(base + "/" + view + suffix, origin, view, data["title"],
                    view=view, slide=n, slideTitle=slide["title"], **state, **identity)
        for suffix in [f"presentation/{n}", str(n)] + ([] if n else ["presentation"]):
            add(base + "/" + suffix, origin, "presentation", slide["title"],
                view="presentation", slide=n, **identity)


for root, ref in [(main, "main"), (release, "v1.0.0")]:
    manifest = json.loads((root / "platform-record/platform-manifest.json").read_text())
    for item in manifest["series"]:
        series = item["slug"]
        folder = root / series
        meta = json.loads((folder / "series.json").read_text())
        if meta["slug"] != series or item["version"] != "v1.0.0":
            raise ValueError(item)
        add("#series/" + series, ref + "/series.json", "landing", meta["title"],
            series=series, doi=item["doi"])
        for path in sorted((folder / "entries").glob("*/entry.json")):
            entry(path, series, ref + "/entry.json")

# The old index has two further living companions. The curated Boundary Actions
# citation has no corresponding file in either snapshot.
entry(old / "public/series/unicode-and-signwriting/entries/wikimedia-brief/entry.json",
      "unicode-and-signwriting", "old entry.json")
add("#series/unicode-and-signwriting/facial-orthography-boundary/boundary-actions",
    "site.ts", "companion", "Boundary Actions", series="unicode-and-signwriting",
    entry=rows["#series/unicode-and-signwriting/facial-orthography-boundary"]["entry"],
    view="boundary-actions")

for route, row in list(rows.items()):
    if route.split("/")[:3] in [["#series", "foundations", slug] for slug in
                              ["language-without-sound", "the-shape-of-writing"]]:
        alias = route.replace("/foundations/", "/the-science-of-sutton-signwriting/")
        for suffix in (["", "/essay", "/handout"] if row["family"] == "entry" else [""]):
            add(alias + suffix, "Shell.svelte", row["family"], row["heading"],
                **{k: row[k] for k in ["series", "entry", "view", "slide", "slideTitle", "node", "resources"] if k in row})

add("#series", "route.ts", "collection", "Publications")
add("#page/about", "PagePanel", "story", "About")
add("#page/licensing", "PagePanel", "licensing", "Licensing and Reuse")
for key in ["ai-orientation", "how-to-read-the-platform", "layer-aware-evaluation",
            "technical-claim-routing", "claims-and-evidence-map", "the-inevitable-text"]:
    add("#page/" + key, "platform-record/main", "platform", heading(main / f"platform-record/{key}.md"))
paths = re.findall(r"^## (.+)$", (main / "platform-record/reader-paths.md").read_text(), re.M)
for key, title in zip(["shared-core", "new-reader", "ai-technical", "researcher",
                       "stewardship-funder", "standards"], paths):
    add("#section/publications/reader-paths/" + key, "reader-paths.md", "reader", title)

for name, title in [("about", "About ISWA 2010"), ("alphabet", "Alphabet Viewer"), ("reference", "Browse All Base Symbols")]:
    for args, fields in [
        ("", {}), ("/hands", dict(category="hands")), ("/key/hands/S100", dict(mode="key", category="hands", group="S100")),
        ("/S10000", dict(mode="key", symbol="S10000")),
        ("/swu/hands/S100/S10012", dict(mode="swu", category="hands", group="S100", symbol="S10012"))
    ]:
        if name == "about" and args:
            continue
        add("#page/iswa-" + name + args, "IswaPanel", "alphabet", title, fields=fields)
# Wikidata P14164 uses the fsw/$1 formatter. Exercise it with a concrete sign.
for source, value in [("", ""), ("fsw", "M500x500S10000480x480"), ("swu", chr(0x40001)),
                      ("text", "one / two " + chr(0x40001))]:
    for encoded in sorted({quote(value), quote(value, safe="")}):
        suffix = f"/{source}/{encoded}" if source else ""
        add("#page/formal-signwriting-analyzer" + suffix,
            "Wikidata P14164 formatter" if source == "fsw" else "FormalAnalyzerPanel", "analyzer",
            "Formal SignWriting Analyzer", fields=dict(source=source, input=value) if source else {})
for args, query, kind in [("", "", "all"), ("/signed%20text", "signed text", "all"),
                          ("/q:FSW%2FSWU/k:entry", "FSW/SWU", "entry")]+[
        ("/k%3A" + k + "/q%3Atechnical%20notes", "technical notes", k)
        for k in ["all", "section", "page", "series", "entry", "primary-document", "companion-document"]]:
    add("#page/site-index" + args, "SiteIndexPanel", "search", "Search", fields=dict(query=query, kind=kind))

for seed in json.loads(Path("tests/legacy-links.json").read_text()).values():
    add(seed["address"].split(".me/")[1], seed["origin"], "seed", seed["heading"], path=seed["path"])

index = json.loads((old / "public/site-index.json").read_text())
records = index["records"]
if dict(Counter(r["kind"] for r in records), total=len(records)) != index["counts"]:
    raise ValueError("Old site-index totals disagree")
for key in ["route", "id"]:
    if len({r[key] for r in records}) != len(records):
        raise ValueError(f"Duplicate site-index {key}")
for record in records:
    route = record["route"]
    if record["kind"] == "section" and route not in retired and route not in rows:
        add(route, "site-index.json", "topic", record["title"])
    cite(route, "site-index.json")

pattern = r"#(?:series|section|page)/[\w/:%-]+"
for route in re.findall(pattern, (old / "src/content/site.ts").read_text()):
    cite(route, "site.ts")
for root, ref in [(main, "main"), (release, "v1.0.0")]:
    for path in sorted(root.rglob("*")):
        if path.suffix in [".md", ".json", ".csv"]:
            for route in re.findall(pattern, path.read_text()):
                cite(route, f"{ref}/{path.relative_to(root)}")

# Never drop a previously reviewed citation on refresh. Redirect stdout to
# a candidate file and review the diff before replacing the fixture.
previous = Path("tests/citations.jsonl")
if previous.exists():
    for line in previous.read_text().splitlines():
        prior = json.loads(line)
        route = "#" + prior["address"].split("#", 1)[1]
        if route not in rows:
            print("Retaining historical citation", route, file=sys.stderr)
            rows[route] = prior
        else:
            for origin in prior["origins"]:
                cite(route, origin)

for route in sorted(rows):
    print(json.dumps(rows[route], ensure_ascii=False))
