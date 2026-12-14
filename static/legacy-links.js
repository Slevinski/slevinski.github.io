const publicationPages = new Set(['licensing', ...document.currentScript.dataset.guides.split(' ')]);

function followLegacyLink() {
  if (location.hash === '#section/publications') {
    location.replace('/publications/');
  } else if (location.hash.startsWith('#page/') && publicationPages.has(location.hash.slice(6))) {
    location.replace('/publications/' + location.hash.slice(6) + '/');
  }
}

window.addEventListener('hashchange', followLegacyLink);
followLegacyLink();
