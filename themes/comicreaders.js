// @theme comicreaders
// @version 1.0.0
// @type manhwa

var BASE = SITE.baseUrl;
var DB = SITE.variant === 'pornhwadb';
var TITLE_PATH = DB ? /^\/series\/\d+\/[a-z0-9-]+\/?$/ : /^\/comic\/[a-z0-9-]+\/?$/;
var HEADERS = { Referer: BASE + '/', 'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' };

// @include lib/html.js

function absolute(url) {
  try { return url ? new URL(url.replace(/^http:/, 'https:'), BASE).href : null; } catch (error) { return null; }
}

async function documentAt(url) {
  if (!url || new URL(url).origin !== BASE) throw new Error('Invalid ' + SITE.name + ' link.');
  var response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(SITE.name + ' answered ' + response.status + '.');
  return parseHtml(await response.text());
}

async function list(query, page, latest) {
  page = page || 1;
  var route = DB
    ? '/browse?sort=' + (latest ? 'added' : 'read') + '&page=' + page + (query ? '&q=' + encodeURIComponent(query) : '')
    : '/list-manga' + (page > 1 ? '/' + page : '') + '?order_by=' + (latest ? 'lastest' : 'views') + (query ? '&search=' + encodeURIComponent(query) : '');
  var doc = await documentAt(BASE + route);
  var seen = new Set();
  var items = [];
  all(doc, DB ? 'article.cover-card' : 'a[href*="/comic/"]:has(img)').forEach(function (card) {
    var link = DB ? first(card, '.cover-title a') : card;
    var url = absolute(attr(link, 'href'));
    var title = DB ? textOf(link) : attr(link, 'title') || attr(first(card, 'img'), 'alt');
    if (!url || new URL(url).origin !== BASE || !TITLE_PATH.test(new URL(url).pathname) || !title || seen.has(url)) return;
    seen.add(url);
    items.push({ title: title, url: url, cover: absolute(attr(first(card, 'img'), 'src')), adult: true });
  });
  var next = DB ? 'a.pagination-step:contains(Next)' : 'a[rel="next"]';
  return { items: items, hasNextPage: Boolean(first(doc, next)) };
}

function popular(options) { return list('', options && options.page, false); }
function latest(options) { return list('', options && options.page, true); }
function search(query, page) { return list(query, page, false); }

async function getDetail(url) {
  var titleUrl = absolute(url);
  var doc = await documentAt(titleUrl);
  var title = textOf(first(doc, DB ? '#series-title' : '.detail_name h1'));
  if (!title) throw new Error(SITE.name + ' did not return title details.');
  var genres = all(doc, DB ? 'a.chip[href^="/genres/"]' : '.detail_listInfo a[href*="/manga-list/"]').map(textOf);
  if (genres.some(function (genre) { return /^(loli|lolicon|shota|shotacon)$/i.test(genre); })) throw new Error('Title unavailable.');
  var prefix = new URL(titleUrl).pathname.replace(/\/$/, '') + '/chapter-';
  var seen = new Set();
  var chapters = [];
  var chapterLinks = DB ? 'a[href*="/chapter-"]' : 'a.chapter_num[href]';
  all(doc, chapterLinks).forEach(function (link) {
    var address = absolute(attr(link, 'href'));
    if (!address || new URL(address).origin !== BASE) return;
    var path = new URL(address).pathname;
    var standalone = !DB && path === prefix.replace(/chapter-$/, 'english');
    if (!standalone && !path.startsWith(prefix)) return;
    var number = standalone ? 1 : Number(path.slice(prefix.length).replace(/\/$/, ''));
    if (!Number.isFinite(number) || number < 0 || seen.has(number)) return;
    seen.add(number);
    chapters.push({ number: number, url: BASE + path });
  });
  return {
    title: title,
    cover: absolute(attr(first(doc, DB ? '.series-cover img' : '.detail_avatar img'), 'src')),
    description: DB ? textOf(first(doc, '.synopsis')) : attr(first(doc, 'meta[property="og:description"]'), 'content'),
    adult: true,
    genres: genres,
    chapters: chapters.sort(function (a, b) { return a.number - b.number; })
  };
}

function getChapters(url) { return getDetail(url).then(function (detail) { return detail.chapters; }); }

async function getPages(url) {
  var doc = await documentAt(absolute(url));
  if (DB) {
    return all(doc, 'img[src^="https://media.pornhwareader.com/pages/"]').map(function (img) {
      return { url: attr(img, 'src'), width: Number(attr(img, 'width')) || null, height: Number(attr(img, 'height')) || null };
    });
  }
  var scripts = all(doc, 'script').map(rawText).join('\n');
  var match = /\bslides_p_path\s*=\s*(\["[A-Za-z0-9+/=]+"(?:\s*,\s*"[A-Za-z0-9+/=]+")*\s*\])/.exec(scripts);
  if (!match) return [];
  return JSON.parse(match[1]).map(function (entry) { return absolute(atob(entry)); }).filter(function (url) {
    return url && url.startsWith('https://img.18porncomic.com/uploads/');
  });
}
