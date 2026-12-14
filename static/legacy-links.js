const publicationPages = new Set(['licensing', ...document.currentScript.dataset.guides.split(' ')]);

const foundations = new Set(document.currentScript.dataset.foundations.split(' '));

function followLegacyLink() {
  if (location.hash === '#section/publications') {
    location.replace('/publications/');
  } else if (location.hash === '#series/foundations') {
    location.replace('/publications/foundations/');
  } else if (location.hash.startsWith('#series/')) {
    const [, series, entry, view = 'primary', slide] = location.hash.split('/');
    const science = series === 'the-science-of-sutton-signwriting' &&
      ['language-without-sound', 'the-shape-of-writing'].includes(entry);
    if ((series === 'foundations' || science) && foundations.has(entry) && slide === undefined &&
        ['primary', 'orientation', 'essay', 'handout'].includes(view)) {
      location.replace('/publications/foundations/' + entry + '/');
    }
  } else if (location.hash.startsWith('#page/') && publicationPages.has(location.hash.slice(6))) {
    location.replace('/publications/' + location.hash.slice(6) + '/');
  }
}

window.addEventListener('hashchange', followLegacyLink);
followLegacyLink();
