// ManhwaH's JSON API (api.manhwah.com/api/v1): BaeToon's sister site, mostly adult
// manhwa, so its sources are marked 18+. English chapters by default; with
// `raws: true` in the site entry, the Korean raw chapters it keeps beside them.
//
// @theme manhwah
// @version 1.0.2
// @type manhwa

var BASE = String(SITE.baseUrl).replace(/\/+$/, '');
var API = String(SITE.apiUrl).replace(/\/+$/, '');
var RAWS = SITE.raws === true;
var AGENT = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
var IMAGE_HEADERS = { Referer: BASE + '/', 'User-Agent': AGENT };
var PAGE_SIZE = 24;
var SORTS = [['latest', 'Latest updates'], ['views', 'Most viewed'], ['rating', 'Top rated'], ['new', 'Newest']];
// Never listed, whatever the 18+ setting: Otavue drops sexual content tagged with minors.
var PROHIBITED = ['loli', 'lolicon', 'shota', 'shotacon'];

async function request(path) {
  var res = await fetch(API + path, { headers: { 'User-Agent': AGENT, Accept: 'application/json', Referer: BASE + '/' } });
  if (res.ok) {
    var data = await res.json();
    if (data && data.success) return data;
    throw new Error('ManhwaH sent something unexpected.');
  }
  if (res.status === 404) throw new Error('ManhwaH no longer has this.');
  if (res.status === 403 || res.status === 503 || res.status === 429) {
    var body = await res.text().catch(function () { return ''; });
    if (/cf-chl|challenge-platform|Just a moment/i.test(body)) throw new Error('ManhwaH wants a browser check. Open the site in Otavue, then try again.');
  }
  throw new Error('ManhwaH answered ' + res.status + '.');
}

function params(values) {
  return values.filter(function (pair) { return pair[1] !== '' && pair[1] !== null && pair[1] !== undefined; })
    .map(function (pair) { return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]); }).join('&');
}

function genreNames(row) {
  return (row.genres || []).map(function (genre) { return String((genre && (genre.name || genre.slug)) || genre || '').trim(); }).filter(Boolean);
}

function prohibited(row) {
  return genreNames(row).some(function (name) { return PROHIBITED.indexOf(name.toLowerCase()) >= 0; });
}

function itemOf(row) {
  return { title: String(row.title).trim(), url: BASE + '/title-detail/' + row.slug, cover: row.cover_image || null, coverHeaders: IMAGE_HEADERS };
}

async function browse(page, values) {
  var data = await request('/comics?' + params([['page', page || 1], ['limit', PAGE_SIZE]].concat(values)));
  var meta = data.meta || {};
  var rows = (data.data || []).filter(function (row) { return row && row.slug && row.title && !prohibited(row); });
  return { items: rows.map(itemOf), hasNextPage: Number(meta.page || page || 1) < Number(meta.total_pages || 1) };
}

async function popular(options) {
  return browse((options && options.page) || 1, [['sort', 'views']]);
}

async function latest(options) {
  return browse((options && options.page) || 1, [['sort', 'latest']]);
}

async function search(query, page, options) {
  var filters = (options && options.filters) || {};
  var genres = [].concat(filters.genres || []).filter(Boolean);
  return browse(page, [['sort', filters.sort || ''], ['genres', genres.join(',')], ['search', String(query || '').trim()]]);
}

async function getFilters() {
  var genres = [];
  try {
    genres = ((await request('/genres')).data || [])
      .filter(function (row) { return row && row.slug && PROHIBITED.indexOf(String(row.slug).toLowerCase()) < 0; })
      .map(function (row) { return { value: String(row.slug), label: String(row.name || row.slug) }; });
  } catch (e) {
    genres = [];
  }
  var filters = [{ type: 'select', key: 'sort', name: 'Sort', options: SORTS.map(function (pair) { return { value: pair[0], label: pair[1] }; }), default: 'latest' }];
  if (genres.length) filters.push({ type: 'multi', key: 'genres', name: 'Genres', options: genres, default: [] });
  return filters;
}

function slugOf(url) {
  return decodeURIComponent((/\/title-detail\/([^\/?#]+)/.exec(String(url || '')) || [])[1] || '');
}

function statusOf(value) {
  value = String(value || '').toLowerCase();
  if (value === 'ongoing') return 'ongoing';
  if (value === 'completed') return 'completed';
  if (value === 'hiatus') return 'hiatus';
  if (value === 'cancelled' || value === 'dropped') return 'cancelled';
  return null;
}

function chaptersOf(rows) {
  var seen = {};
  var out = [];
  (rows || []).forEach(function (row) {
    var number = parseFloat(row.chapter_number);
    if (!Number.isFinite(number) || !row.id || seen[number]) return;
    if (row.status && row.status !== 'published') return;
    seen[number] = true;
    var label = String(number);
    var title = String(row.title || '').trim();
    out.push({
      url: BASE + '/chapter-detail/' + row.id,
      title: title && title !== 'Chapter ' + label ? 'Chapter ' + label + ' - ' + title : 'Chapter ' + label,
      number: number,
      date: row.created_at ? String(row.created_at).replace(/(\.\d{3})\d*$/, '$1') + (/[zZ]|[+-]\d\d:?\d\d$/.test(row.created_at) ? '' : 'Z') : null,
    });
  });
  return out.sort(function (a, b) { return a.number - b.number; });
}

async function titleOf(url) {
  var slug = slugOf(url);
  if (!slug) throw new Error('That isn’t a ManhwaH title link.');
  var data = (await request('/comics/' + encodeURIComponent(slug))).data;
  if (!data || !data.title) throw new Error('That isn’t a ManhwaH title.');
  if (prohibited(data)) throw new Error('Otavue doesn’t show this title.');
  return data;
}

async function getChapters(url) {
  var data = await titleOf(url);
  return chaptersOf(RAWS ? data.raw_chapters : data.chapters);
}

async function getDetail(url) {
  var data = await titleOf(url);
  var chapters = chaptersOf(RAWS ? data.raw_chapters : data.chapters);
  var description = String(data.synopsis || '').trim();
  if (!chapters.length) {
    description = (RAWS ? 'ManhwaH has no Korean raw chapters of this title.' : 'ManhwaH has no English chapters of this title yet.') + (description ? '\n\n' + description : '');
  }
  var people = [];
  [data.author, data.artist].forEach(function (value) {
    String(value || '').split(',').forEach(function (name) {
      name = name.trim();
      if (name && !/^updating$/i.test(name) && people.indexOf(name) < 0) people.push(name);
    });
  });
  var genres = genreNames(data);
  if (String(data.type || '').trim()) genres.push(String(data.type).trim());
  return {
    title: data.title,
    alternativeTitles: (Array.isArray(data.alternative_titles) ? data.alternative_titles : String(data.alternative_titles || '').split(/[;\n]/)).filter(function (name) { return typeof name === 'string' && name.trim(); }),
    cover: data.cover_image || null,
    coverHeaders: IMAGE_HEADERS,
    description: description,
    status: statusOf(data.status),
    year: data.release_year || null,
    genres: genres,
    authors: people,
    chapters: chapters,
  };
}

async function getPages(url) {
  var id = (/\/chapter-detail\/([0-9a-f]{24})/.exec(String(url || '')) || [])[1];
  if (!id) throw new Error('That ManhwaH chapter link is missing its id.');
  var pages = ((await request('/chapters/' + id)).data || {}).pages || [];
  return pages
    .filter(function (page) { return page && (isPageUrl(page.image_url) || isPageUrl(page.backup_url)); })
    .sort(function (a, b) { return (a.page_order || 0) - (b.page_order || 0); })
    .map(function (page) {
      var url = isPageUrl(page.image_url) ? page.image_url : page.backup_url;
      var result = { url: url, headers: IMAGE_HEADERS };
      if (isPageUrl(page.backup_url) && page.backup_url !== url) result.backupUrl = page.backup_url;
      return result;
    });
}

function isPageUrl(url) {
  return typeof url === 'string' && /^https:\/\//.test(url);
}
