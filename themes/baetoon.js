// BaeToon's JSON API (baetoon.com/api). A large manhwa aggregator: each chapter is
// gathered from several other sites, and every copy is listed under the chapter.
// The adult titles live on its sister site, ManhwaH (themes/manhwah.js).
//
// @theme baetoon
// @version 1.0.3
// @type manhwa

var BASE = String(SITE.baseUrl).replace(/\/+$/, '');
var API = BASE + '/api';
var AGENT = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
var IMAGE_HEADERS = { Referer: BASE + '/', 'User-Agent': AGENT };
var PAGE_SIZE = 24;
var SORTS = [
  ['lastest-updates', 'Latest updates'], ['most-view', 'Most viewed'], ['top-rates', 'Top rated'],
  ['recent-add', 'Recently added'], ['a-z', 'A to Z'],
];
// Tags that make a title 18+ in Otavue; this site isn't marked 18+, so such titles are left out.
var ADULT_TAGS = ['adult', 'smut', 'hentai', 'erotica', 'ecchi', 'mature', 'sexual violence'];

async function request(path) {
  var res = await fetch(API + path, { headers: { 'User-Agent': AGENT, Accept: 'application/json', Referer: BASE + '/' } });
  if (res.ok) {
    var data = await res.json();
    if (data && data.status === 'success') return data;
    throw new Error('BaeToon sent something unexpected.');
  }
  if (res.status === 404) throw new Error('BaeToon no longer has this.');
  if (res.status === 403 || res.status === 503 || res.status === 429) {
    var body = await res.text().catch(function () { return ''; });
    if (/cf-chl|challenge-platform|Just a moment/i.test(body)) throw new Error('BaeToon wants a browser check. Open the site in Otavue, then try again.');
  }
  throw new Error('BaeToon answered ' + res.status + '.');
}

function params(values) {
  return values.filter(function (pair) { return pair[1] !== '' && pair[1] !== null && pair[1] !== undefined; })
    .map(function (pair) { return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]); }).join('&');
}

function isAdult(row) {
  if (row.adultContent === true) return true;
  return (row.tags || []).some(function (tag) { return ADULT_TAGS.indexOf(String(tag).toLowerCase()) >= 0; });
}

function itemOf(row) {
  return { title: String(row.title).trim(), url: BASE + '/title-detail/' + row.slug + '-' + row.id, cover: row.coverNormal || row.cover || null, coverHeaders: IMAGE_HEADERS };
}

function listOf(rows) {
  return (rows || []).filter(function (row) { return row && row.id && row.slug && row.title && !isAdult(row); }).map(itemOf);
}

/** A page of `/titles/search`, which takes a sort, a tag and words to match. */
async function browse(page, values) {
  var data = await request('/titles/search?' + params([['page', page || 1], ['limit', PAGE_SIZE]].concat(values)));
  var meta = data.meta || data.pagination || {};
  var rows = data.data || [];
  return { items: listOf(rows), hasNextPage: meta.totalPages ? Number(meta.page || page || 1) < Number(meta.totalPages) : rows.length >= PAGE_SIZE };
}

async function popular(options) {
  return browse((options && options.page) || 1, [['sort', 'most-view']]);
}

async function latest(options) {
  return browse((options && options.page) || 1, [['sort', 'lastest-updates']]);
}

async function search(query, page, options) {
  var filters = (options && options.filters) || {};
  return browse(page, [['sort', filters.sort || ''], ['tag', filters.tag || ''], ['text', String(query || '').trim()]]);
}

async function getFilters() {
  var tags = [];
  try {
    var data = await request('/index/genres');
    tags = (data.data || []).map(function (row) { return String(row.name || ''); })
      .filter(function (name) { return name && ADULT_TAGS.indexOf(name.toLowerCase()) < 0; });
  } catch (e) {
    tags = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life'];
  }
  return [
    { type: 'select', key: 'sort', name: 'Sort', options: SORTS.map(function (pair) { return { value: pair[0], label: pair[1] }; }), default: 'lastest-updates' },
    { type: 'select', key: 'tag', name: 'Genre', options: [{ value: '', label: 'Any' }].concat(tags.map(function (name) { return { value: name, label: name }; })), default: '' },
  ];
}

/** `/title-detail/<slug>-<24-hex id>` → the id. */
function idOf(url) {
  return (/\/title-detail\/(?:[^\/?#]*-)?([0-9a-f]{24})(?:[\/?#]|$)/.exec(String(url || '')) || [])[1] || '';
}

function statusOf(value) {
  value = String(value || '').toLowerCase();
  if (value === 'ongoing') return 'ongoing';
  if (value === 'completed') return 'completed';
  if (value === 'hiatus') return 'hiatus';
  if (value === 'cancelled' || value === 'dropped') return 'cancelled';
  return null;
}

/**
 * One row per chapter number. A chapter's copies (other sites' scans) go after the
 * `#` of its link, the newest first (older copies are the ones whose files go
 * missing), so the pages can come from the next one when a copy is broken.
 */
function chaptersOf(rows) {
  var byNumber = {};
  var out = [];
  (rows || []).forEach(function (row) {
    var number = parseFloat(row.number);
    if (!Number.isFinite(number) || !row.id) return;
    var copies = [row].concat(row.sources || []).filter(function (copy) { return copy && copy.id && copy.pagesCount !== 0; })
      .sort(function (a, b) { return String(b.datetime || '').localeCompare(String(a.datetime || '')); });
    var ids = [];
    copies.forEach(function (copy) { if (ids.indexOf(copy.id) < 0) ids.push(copy.id); });
    if (!ids.length || byNumber[number]) return;
    byNumber[number] = true;
    var label = String(row.number);
    var title = String(row.title || '').trim();
    out.push({
      url: BASE + '/chapter-detail/' + ids[0] + '#' + ids.join(','),
      title: title && title !== 'Chapter ' + label ? 'Chapter ' + label + ' - ' + title : 'Chapter ' + label,
      number: number,
      date: row.datetime || null,
    });
  });
  return out.sort(function (a, b) { return a.number - b.number; });
}

async function titleOf(url) {
  var id = idOf(url);
  if (!id) throw new Error('That isn’t a BaeToon title link.');
  var data = (await request('/titles/' + id)).data;
  if (!data || !data.title) throw new Error('That isn’t a BaeToon title.');
  if (isAdult(data)) throw new Error('This title is for adults; BaeToon in Otavue leaves those out.');
  return data;
}

async function getChapters(url) {
  return chaptersOf((await titleOf(url)).chapters);
}

async function getDetail(url) {
  var data = await titleOf(url);
  var people = [];
  String(data.author || '').split(',').concat(String(data.artist || '').split(',')).forEach(function (name) {
    name = name.trim();
    if (name && people.indexOf(name) < 0) people.push(name);
  });
  var genres = (data.tags || []).map(String);
  if (String(data.type || '').trim()) genres.push(String(data.type).trim());
  return {
    title: data.title,
    alternativeTitles: (Array.isArray(data.alternativeNames) ? data.alternativeNames : String(data.alternativeNames || '').split(/[;\n]/)).filter(function (name) { return typeof name === 'string' && name.trim(); }),
    cover: data.coverNormal || data.coverSmall || null,
    coverHeaders: IMAGE_HEADERS,
    description: String(data.description || '').trim(),
    status: statusOf(data.status),
    year: data.released || null,
    genres: genres,
    authors: people,
    chapters: chaptersOf(data.chapters),
  };
}

/** Whether a copy's files are still there: its first page answers. Anything but a 404 counts as there. */
async function stillThere(page) {
  try {
    var res = await fetch(page, { method: 'HEAD', headers: IMAGE_HEADERS });
    return res.status !== 404 && res.status !== 410;
  } catch (e) {
    return true;
  }
}

/** The first copy of the chapter whose pages are still there (the last one with pages, if none answers). */
async function getPages(url, options) {
  var ids = String(String(url || '').split('#')[1] || '').split(',').filter(function (id) { return /^[0-9a-f]{24}$/.test(id); });
  var first = (/\/chapter-detail\/([0-9a-f]{24})/.exec(String(url || '')) || [])[1];
  if (!ids.length && first) ids = [first];
  if (!ids.length) throw new Error('That BaeToon chapter link is missing its id.');
  var lastError = null;
  var fallback = null;
  var count = Math.min(ids.length, 4);
  var start = options && Number.isInteger(options.copy) && options.copy > 0 ? options.copy : 0;
  for (var i = start; i < count; i++) {
    try {
      var pages = ((await request('/chapters/' + ids[i])).data || {}).pages || [];
      var urls = pages.filter(function (page) { return typeof page === 'string' && /^https:\/\//.test(page); });
      if (!urls.length) continue;
      var found = urls.map(function (page) { return { url: page, headers: IMAGE_HEADERS }; });
      if (i + 1 < count) found[0].nextCopy = i + 1;
      if (i === count - 1 || await stillThere(urls[0])) return found;
      fallback = fallback || found;
    } catch (e) {
      lastError = e;
    }
  }
  if (fallback) return fallback;
  throw lastError || new Error('None of this chapter’s copies on BaeToon have pages.');
}
