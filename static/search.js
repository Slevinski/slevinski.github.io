const query = document.querySelector('input[name=query]');
const kind = document.querySelector('select[name=kind]');
const statusLine = document.querySelector('main [role=status]');
const messages = JSON.parse(statusLine.dataset.messages);
const results = document.querySelector('#results');
query.closest('search').hidden = false;
statusLine.hidden = false;
const labels = new Map(Array.from(kind.options, option => [option.value, option.text]));
const params = new URLSearchParams(location.search);
query.value = params.get('query') ?? '';
kind.value = labels.has(params.get('kind')) ? params.get('kind') : 'all';

function normalize(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\p{S}\p{Co}]+/gu, ' ').trim();
}

function excerpt(record, phrase) {
  if (!phrase || record.title.toLowerCase().includes(phrase) || record.summary.toLowerCase().includes(phrase)) {
    return record.summary;
  }
  const text = record.text;
  const match = text.toLowerCase().indexOf(phrase);
  if (match === -1) return record.summary;
  const start = match > 60 ? text.lastIndexOf(' ', match - 60) + 1 : 0;
  const end = text.indexOf(' ', start + 165);
  return (start ? '…' : '') + (end === -1 ? text.slice(start) : text.slice(start, end) + '…');
}

function resultItem(record, index, phrase) {
  const item = document.createElement('li');
  const label = document.createElement('span');
  label.id = 'kind-' + index;
  label.textContent = labels.get(record.kind);
  const heading = document.createElement('h2');
  const link = document.createElement('a');
  link.href = record.route;
  link.textContent = record.title;
  link.setAttribute('aria-describedby', label.id);
  heading.append(link);
  const passage = document.createElement('p');
  passage.textContent = excerpt(record, phrase);
  const address = document.createElement('small');
  address.textContent = record.route;
  item.append(label, heading, passage, address);
  return item;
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
  const count = matches.length + ' ' + (matches.length === 1 ? messages.singular : messages.plural);
  const hint = kind.value === 'all' ? messages.empty : messages.filtered;
  statusLine.textContent = matches.length ? count : count + '. ' + hint;
  const literal = query.value.trim().toLowerCase();
  results.replaceChildren(...matches.map((record, index) => resultItem(record, index, literal)));
}

function update() {
  const url = new URL(location.href);
  url.searchParams.set('query', query.value);
  url.searchParams.set('kind', kind.value);
  history.replaceState(null, '', url);
  render();
}

query.form.addEventListener('submit', event => {
  event.preventDefault();
  update();
  statusLine.focus();
});
query.addEventListener('input', update);
kind.addEventListener('change', update);
fetch('/site-index.json').then(response => response.json()).then(index => {
  records = index.records.map(record => ({
    ...record, titleText: normalize(record.title),
    searchText: normalize(record.title + ' ' + record.route + ' ' + record.text)
  }));
  render();
}).catch(() => {
  statusLine.textContent = messages.unavailable;
});
