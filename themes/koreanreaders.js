// @theme koreanreaders
// @version 1.0.0
// @type manhwa

var BASE = SITE.baseUrl;
var WOLF = SITE.variant === 'wolf';
var FAMILY = new RegExp(SITE.hostPattern, 'i');
var AGENT = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

// @include lib/html.js
// @include lib/lang.js

function siteUrl(url) {
  try {
    var parsed = new URL(url, BASE);
    return parsed.protocol === 'https:' && !parsed.port && !parsed.username && !parsed.password && FAMILY.test(parsed.hostname) ? parsed : null;
  } catch (error) { return null; }
}

function pathOf(url) {
  var site = siteUrl(url);
  return site ? site.pathname + site.search : '';
}

async function request(url) {
  return fetch(url, { headers: { Referer: BASE + '/', 'User-Agent': AGENT } });
}

async function discoverWolf(doc) {
  var link = first(doc, 'a[href^="https://wfwf"]');
  if (link) return siteUrl(attr(link, 'href'));
  if (!SITE.directory) return null;
  var response = await request(SITE.directory);
  if (!response.ok) return null;
  var directory = parseHtml(await response.text());
  return siteUrl(attr(first(directory, 'a[href^="https://wfwf"]'), 'href'));
}

async function documentAt(path) {
  var response = await request(BASE + path);
  var address = siteUrl(response.url || BASE + path);
  if (!address) throw new Error(SITE.name + ' redirected off site.');
  var doc = response.ok ? parseHtml(await response.text()) : null;
  if (WOLF && (!doc || first(doc, 'a[href^="https://wfwf"]'))) {
    var moved = await discoverWolf(doc || parseHtml(''));
    if (moved && moved.origin !== address.origin) {
      response = await request(moved.origin + path);
      address = siteUrl(response.url || moved.origin + path);
      doc = response.ok && address ? parseHtml(await response.text()) : null;
    }
  }
  if (!doc || !address) throw new Error(SITE.name + ' answered ' + response.status + '.');
  BASE = address.origin;
  return doc;
}

async function list(query, page, latest) {
  page = page || 1;
  var path = WOLF
    ? (query ? '/sh?q=' + encodeURIComponent(query) + '&pg=' + page : '/ing?t1=&t2=&t3=&o=' + (latest ? 'n' : 'f') + '&pg=' + page)
    : (query ? '/search?q=' + encodeURIComponent(query) + '&page=' + page : '/?selectedSort=' + (latest ? 'latest' : 'popular') + '&comicsPage=' + page);
  var doc = await documentAt(path);
  var seen = new Set();
  var items = [];
  all(doc, WOLF ? 'a.t-card[href]' : 'a[href*="/comics/"]:has(img[src*="/covers/"])').forEach(function (link) {
    var route = pathOf(attr(link, 'href'));
    var image = first(link, WOLF ? 'img' : 'img[src*="/covers/"]');
    var title = WOLF ? textOf(first(link, '.t-title')) : attr(image, 'alt');
    if (!route || !title || seen.has(route)) return;
    if (!(WOLF ? /^\/list\?toon=\d+$/ : /^\/comics\/\d+$/).test(route)) return;
    seen.add(route);
    items.push({ url: SITE.baseUrl + route, title: title, cover: attr(image, 'src'), coverHeaders: { Referer: BASE + '/' } });
  });
  var next = WOLF ? 'a.pg-btn[href*="pg=' + (page + 1) + '"]' : 'a[aria-label="Next page"]';
  return { items: items, hasNextPage: Boolean(first(doc, next)) };
}

function popular(options) { return list('', options && options.page, false); }
function latest(options) { return list('', options && options.page, true); }
function search(query, page) { return list(query, page, false); }

async function getDetail(url) {
  var path = pathOf(url);
  if (!(WOLF ? /^\/list\?toon=\d+$/ : /^\/comics\/\d+$/).test(path)) throw new Error('Invalid title link.');
  var doc = await documentAt(path);
  var title = textOf(first(doc, WOLF ? '.w-title' : 'h1'));
  if (!title) throw new Error(SITE.name + ' did not return a title.');
  var genres = all(doc, WOLF ? '.genre-tags .gtag' : 'a[href*="selectedCategories="]').map(function (link) {
    return textOf(link).replace(/^#/, '');
  }).filter(Boolean);
  if (genres.some(function (genre) { return /^(?:로리|쇼타|loli|shota|lolicon|shotacon)$/i.test(genre); })) throw new Error('Title unavailable.');
  var seen = new Set();
  var chapters = [];
  all(doc, WOLF ? 'a.ep-item[data-num]' : 'a[data-chapter-list-id]').forEach(function (link) {
    var chapter = pathOf(attr(link, 'href'));
    var name = textOf(first(link, WOLF ? '.ep-title' : 'p.truncate'));
    var number = koreanChapterNumber(name);
    if (number === null && WOLF && /^\d+$/.test(attr(link, 'data-num'))) number = Number(attr(link, 'data-num'));
    if (!chapter || number === null || seen.has(number)) return;
    seen.add(number);
    chapters.push({
      url: SITE.baseUrl + chapter, title: name, number: number,
      date: koreanDate(textOf(first(link, WOLF ? '.ep-date' : 'p.mt-1')))
    });
  });
  return {
    title: title, genres: genres,
    cover: attr(first(doc, WOLF ? '.thumb-wrap img' : 'img[src*="/covers/"]'), 'src'),
    coverHeaders: { Referer: BASE + '/' },
    description: textOf(first(doc, WOLF ? '#summary' : 'p.whitespace-pre-line')),
    chapters: chapters.sort(function (a, b) { return a.number - b.number; })
  };
}

function getChapters(url) { return getDetail(url).then(function (detail) { return detail.chapters; }); }

async function getPages(url) {
  var path = pathOf(url);
  if (!(WOLF ? /^\/view\?toon=\d+&num=\d+(?:\.\d+)?$/ : /^\/chapters\/\d+$/).test(path)) throw new Error('Invalid reader link.');
  var doc = await documentAt(path);
  return all(doc, WOLF ? '.viewer-wrap img[data-src]' : '[data-reader-image] img[src]').map(function (image) {
    return { url: attr(image, WOLF ? 'data-src' : 'src'), headers: { Referer: BASE + '/', 'User-Agent': AGENT } };
  }).filter(function (image) { return /^https:\/\//.test(image.url); });
}
