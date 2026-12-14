const query = document.querySelector('input[name=query]');
const kind = document.querySelector('select[name=kind]');
const statusLine = document.querySelector('main [role=status]');
const results = document.querySelector('main ul');
const labels = new Map(Array.from(kind.options, option => [option.value, option.text]));
const params = new URLSearchParams(location.search);
query.value = params.get('query') ?? '';
kind.value = labels.has(params.get('kind')) ? params.get('kind') : 'all';

function normalize(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\p{S}\p{Co}]+/gu, ' ').trim();
}

let records;
function render() {
  if (!records) return;
  const phrase = normalize(query.value);
  const terms = phrase.split(' ');
  const matches = records.filter(record =>
    (kind.value === 'all' || record.kind === kind.value) &&
    terms.every(term => record.searchText.includes(term)));
  matches.sort((a, b) => Number(b.titleText.includes(phrase)) - Number(a.titleText.includes(phrase)));
  statusLine.textContent = matches.length
    ? matches.length + (matches.length === 1 ? ' result' : ' results')
    : 'No results. Try fewer words or choose All.';
  results.replaceChildren(...matches.map(record => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = labels.get(record.kind);
    const link = document.createElement('a');
    link.href = record.route;
    link.textContent = record.title;
    item.append(label, link);
    return item;
  }));
}

function update() {
  const url = new URL(location.href);
  url.searchParams.set('query', query.value);
  url.searchParams.set('kind', kind.value);
  history.replaceState(null, '', url);
  render();
}

query.addEventListener('input', update);
kind.addEventListener('change', update);
fetch('/site-index.json').then(response => response.json()).then(index => {
  records = index.records.map(({ title, route, kind, text }) => ({
    title, route, kind, titleText: normalize(title), searchText: normalize(title + ' ' + route + ' ' + text)
  }));
  render();
}).catch(() => {
  statusLine.textContent = 'Could not load the search index. Reload the page to try again.';
});
