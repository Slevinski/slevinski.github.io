const entryAliases = JSON.parse(document.currentScript.dataset.aliases);
const publicationPages = new Set(['licensing', ...document.currentScript.dataset.guides.split(' ')]);

const seriesEntries = new Map(JSON.parse(document.currentScript.dataset.series)
  .map(([slug, ...entries]) => [slug, new Set(entries)]));

function followLegacyLink() {
  if (location.hash === '#section/publications') {
    location.replace('/publications/');
  } else if (location.hash === '#series') {
    location.replace('/publications/#series');
  } else if (location.hash.startsWith('#series/')) {
    let [, series, entry, view = 'primary', slide] = location.hash.split('/');
    if (series === 'the-science-of-sutton-signwriting' &&
        ['language-without-sound', 'the-shape-of-writing'].includes(entry)) {
      series = 'foundations';
    }
    const entries = seriesEntries.get(series);
    if (!entries || slide !== undefined) return;
    entry = entryAliases[series]?.[entry] ?? entry;
    if (entry === undefined) {
      location.replace('/publications/' + series + '/');
    } else if (entries.has(entry + '/' + view)) {
      location.replace('/publications/' + series + '/' + entry + '/' + view + '/');
    } else if (entries.has(entry) && (view === 'primary' ||
        (series === 'foundations' && ['orientation', 'essay', 'handout'].includes(view)))) {
      location.replace('/publications/' + series + '/' + entry + '/');
    }
  } else if (location.hash.startsWith('#page/') && publicationPages.has(location.hash.slice(6))) {
    location.replace('/publications/' + location.hash.slice(6) + '/');
  }
}

window.addEventListener('hashchange', followLegacyLink);
followLegacyLink();
