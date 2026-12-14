function followLegacyLink() {
  if (location.hash === '#section/publications') {
    location.replace('/publications/');
  }
}

window.addEventListener('hashchange', followLegacyLink);
followLegacyLink();
