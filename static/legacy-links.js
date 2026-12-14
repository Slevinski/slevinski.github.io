const legacyDestinations = JSON.parse(document.currentScript.dataset.legacyDestinations);
const entryAliases = JSON.parse(document.currentScript.dataset.aliases);
const publicationPages = new Set(['licensing', ...document.currentScript.dataset.guides.split(' ')]);

const seriesEntries = new Map(JSON.parse(document.currentScript.dataset.series)
  .map(([slug, entries]) => [slug, new Map(entries)]));

function followLegacyLink() {
  const analyzer = /^#page\/formal-signwriting-analyzer(?:\/(.*))?$/.exec(location.hash);
  if (analyzer) {
    location.replace('/analyzer/' + (analyzer[1] ? '#' + analyzer[1] : ''));
    return;
  }
  const reading = /^#page\/iswa-(about|reference)(\/.*)?$/.exec(location.hash);
  if (reading) {
    const args = reading[2] ? "#" + reading[2].slice(1) : "";
    location.replace("/alphabet/" + reading[1] + "/" + args);
    return;
  }
  const viewer = /^#(section\/iswa|page\/iswa-alphabet)(\/.*)?$/.exec(location.hash);
  if (viewer) {
    const prefix = viewer[1] === "section/iswa" ? "iswa/" : "";
    location.replace("/alphabet/#" + prefix + (viewer[2]?.slice(1) ?? ""));
    return;
  }
  if (/^#page\/site-index(?:\/|$)/.test(location.hash)) {
    const params = new URLSearchParams();
    for (const raw of location.hash.split('/').slice(2)) {
      let part;
      try { part = decodeURIComponent(raw); } catch { part = raw; }
      if (part.startsWith('q:')) params.set('query', part.slice(2));
      else if (part.startsWith('k:')) params.set('kind', part.slice(2));
      else if (!params.has('query')) params.set('query', part);
    }
    location.replace('/search/' + (params.size ? '?' + params : ''));
    return;
  }
  if (legacyDestinations[location.hash]) {
    location.replace(legacyDestinations[location.hash]);
    return;
  }
  if (location.hash === '#section/publications') {
    location.replace('/publications/');
  } else if (location.hash === '#series') {
    location.replace('/publications/#series');
  } else if (location.hash.startsWith('#series/')) {
    let [, series, entry, view = 'primary', slide, extra] = location.hash.split('/');
    if (series === 'the-science-of-sutton-signwriting' &&
        ['language-without-sound', 'the-shape-of-writing'].includes(entry)) {
      series = 'foundations';
    }
    const entries = seriesEntries.get(series);
    if (!entries || extra !== undefined) return;
    entry = entryAliases[series]?.[entry] ?? entry;
    if (entry === undefined) {
      location.replace('/publications/' + series + '/');
      return;
    }
    const work = entries.get(entry);
    if (!work) return;
    const base = '/publications/' + series + '/' + entry + '/';
    if (/^\d+$/.test(view)) {
      if (slide !== undefined) return;
      slide = view;
      view = 'presentation';
    }
    if (view === 'presentation' || (view === 'graph' && work.graph) || (view === 'links' && work.links)) {
      const position = slide ?? '0';
      if (/^(0|[1-9]\d*)$/.test(position) && Number(position) <= work.slides) {
        location.replace(base + view + '/' + position + '/');
      }
    } else if (slide !== undefined) {
      return;
    } else if (work.companions.includes(view)) {
      location.replace(base + view + '/');
    } else if (view === 'primary' ||
        (series === 'foundations' && ['orientation', 'essay', 'handout'].includes(view))) {
      location.replace(base);
    }
  } else if (location.hash.startsWith('#page/') && publicationPages.has(location.hash.slice(6))) {
    location.replace('/publications/' + location.hash.slice(6) + '/');
  }
}

window.addEventListener('hashchange', followLegacyLink);
followLegacyLink();
