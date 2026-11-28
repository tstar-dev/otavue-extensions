// ToonDex (toondex.xyz): a Django reader of adult manhwa, English. Its own
// copies of every page, on cdn1.toondex.co. Lists are server-rendered pages
// paged with ?page=; search is /search/?q=.
//
// @theme toondex
// @version 1.0.0
// @type manhwa
// @include lib/html.js

var BASE = String(SITE.baseUrl).replace(/\/+$/, '');
var AGENT = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
var IMAGE_HEADERS = { Referer: BASE + '/', 'User-Agent': AGENT };
var LISTS = [
  ['latest-updates', 'Latest updates'], ['most-view', 'Most viewed'], ['best-rated', 'Best rated'],
  ['ongoing', 'Ongoing'], ['completed', 'Completed'],
];
// Never listed, whatever the 18+ setting: Otavue drops sexual content tagged with minors.
var PROHIBITED = ['loli', 'lolicon', 'shota', 'shotacon'];

async function page(url) {
  var res = await fetch(url, { headers: { 'User-Agent': AGENT, Accept: 'text/html,*/*;q=0.8', Referer: BASE + '/' } });
  if (res.status === 404) throw new Error('ToonDex no longer has this.');
  if (!res.ok) {
    var body = await res.text().catch(function () { return ''; });
    if (/cf-chl|challenge-platform|Just a moment/i.test(body)) throw new Error('ToonDex wants a browser check. Open the site in Otavue, then try again.');
    throw new Error('ToonDex answered ' + res.status + '.');
  }
  return res.text();
}

function absolute(path) {
  if (!path) return null;
  try { return new URL(decodeEntities(path), BASE + '/').toString(); } catch (e) { return null; }
}

/** `/comics/<slug>/` → the slug. */
function slugOf(url) {
  return (/\/comics\/([a-z0-9-]+)\/?(?:[?#]|$)/i.exec(String(url || '')) || [])[1] || '';
}

/**
 * The title cards on a list or search page: each card's `box-title` heading,
 * with the last title link and cover before it. Search cards put the link
 * around the whole card and list cards inside it, but both come before the heading.
 */
function itemsOf(html) {
  var seen = {};
  var out = [];
  var heading = /<h2\b[^>]*\bbox-title\b[^>]*>([\s\S]*?)<\/h2>/gi;
  var from = 0;
  var match;
  while ((match = heading.exec(html))) {
    var before = html.slice(from, match.index);
    from = heading.lastIndex;
    var links = before.match(/href="(?:https?:\/\/[^\/"]+)?\/comics\/[a-z0-9-]+\/"/gi) || [];
    var covers = before.match(/<img\b[^>]*\bsrc="[^"]+"/gi) || [];
    var slug = links.length ? (/\/comics\/([a-z0-9-]+)\//i.exec(links[links.length - 1]) || [])[1] : '';
    var cover = covers.length ? (/\bsrc="([^"]+)"/.exec(covers[covers.length - 1]) || [])[1] : '';
    var title = clean(match[1].replace(/<[^>]+>/g, ' '));
    if (!slug || !title || seen[slug]) continue;
    seen[slug] = true;
    out.push({ title: title, url: BASE + '/comics/' + slug + '/', cover: absolute(cover), coverHeaders: IMAGE_HEADERS });
  }
  return out;
}

function hasNext(html, pageNumber) {
  return new RegExp('[?&]page=' + (pageNumber + 1) + '\\b').test(html);
}

async function list(path, pageNumber) {
  pageNumber = pageNumber || 1;
  var html = await page(BASE + '/' + path + '/' + (pageNumber > 1 ? '?page=' + pageNumber : ''));
  return { items: itemsOf(html), hasNextPage: hasNext(html, pageNumber) };
}

async function popular(options) {
  return list('most-view', (options && options.page) || 1);
}

async function latest(options) {
  return list('latest-updates', (options && options.page) || 1);
}

async function search(query, pageNumber, options) {
  var filters = (options && options.filters) || {};
  var text = String(query || '').trim();
  pageNumber = pageNumber || 1;
  if (!text) return list(LISTS.some(function (pair) { return pair[0] === filters.list; }) ? filters.list : 'latest-updates', pageNumber);
  var html = await page(BASE + '/search/?q=' + encodeURIComponent(text) + (pageNumber > 1 ? '&page=' + pageNumber : ''));
  return { items: itemsOf(html), hasNextPage: hasNext(html, pageNumber) };
}

/** Which list an empty search shows. ToonDex has no page listing its genres, so there's no genre filter. */
async function getFilters() {
  return [{ type: 'select', key: 'list', name: 'List (ignored when searching by text)', options: LISTS.map(function (pair) { return { value: pair[0], label: pair[1] }; }), default: 'latest-updates' }];
}

/** A row of the title page's info table ("Genres:", "Status:"…): its cell. */
function row(doc, label) {
  var cells = all(doc, 'td');
  for (var i = 0; i < cells.length - 1; i++) {
    if (textOf(cells[i]).replace(/:$/, '').toLowerCase() === label) return cells[i + 1];
  }
  return null;
}

function statusOf(value) {
  value = String(value || '').toLowerCase();
  if (/ongoing/.test(value)) return 'ongoing';
  if (/completed|finished/.test(value)) return 'completed';
  if (/hiatus/.test(value)) return 'hiatus';
  if (/cancel|dropped/.test(value)) return 'cancelled';
  return null;
}

function chaptersOf(doc, slug) {
  var seen = {};
  var out = [];
  all(doc, '#chapters-box a').forEach(function (link) {
    var url = absolute(attr(link, 'href'));
    if (!url || url.indexOf('/comics/' + slug + '/chapter-') < 0) return;
    // A row is one box with two cells: the chapter's name, then its date.
    var box = first(link, 'div');
    var parts = box ? box.children.filter(function (child) { return child.tag === 'div'; }) : [];
    var name = textOf(parts[0] || link);
    var number = numberOf(name, url);
    if (number === null || seen[number]) return;
    seen[number] = true;
    out.push({ url: url, title: name, number: number, date: dateOf(parts[1] ? textOf(parts[1]) : '', 'MMMM d, yyyy') });
  });
  return out.sort(function (a, b) { return a.number - b.number; });
}

async function titleOf(url) {
  var slug = slugOf(url);
  if (!slug) throw new Error('That isn’t a ToonDex title link.');
  var doc = parseHtml(await page(BASE + '/comics/' + slug + '/'));
  var title = textOf(first(doc, 'h1'));
  if (!title) throw new Error('ToonDex no longer has this.');
  var genres = all(row(doc, 'genres'), 'a').map(textOf).filter(Boolean);
  if (genres.some(function (name) { return PROHIBITED.indexOf(name.toLowerCase()) >= 0; })) throw new Error('Otavue doesn’t show this title.');
  return { doc: doc, slug: slug, title: title, genres: genres };
}

async function getChapters(url) {
  var title = await titleOf(url);
  return chaptersOf(title.doc, title.slug);
}

async function getDetail(url) {
  var title = await titleOf(url);
  var doc = title.doc;
  var summary = '';
  all(doc, 'h2').forEach(function (heading) {
    if (!summary && /^summary$/i.test(textOf(heading))) summary = textOf(nextElement(heading));
  });
  var cover = all(doc, 'img').map(function (img) { return attr(img, 'src'); }).filter(function (src) { return /\/media\/uploads\/images\/[^"]*thumbnail/.test(src); })[0];
  var alternative = textOf(row(doc, 'alternative names'));
  return {
    title: title.title,
    alternativeTitles: alternative ? alternative.split(/\s*\/\s*/).filter(Boolean).slice(0, 20) : [],
    cover: absolute(cover),
    coverHeaders: IMAGE_HEADERS,
    description: summary,
    status: statusOf(textOf(row(doc, 'status'))),
    genres: title.genres.concat(['Manhwa']),
    authors: all(row(doc, 'authors'), 'a').map(textOf).filter(Boolean),
    chapters: chaptersOf(doc, title.slug),
  };
}

/** The chapter's pages: the reader's `row-<n>` images, lazy ones by `data-src`. */
async function getPages(url) {
  if (!/\/comics\/[a-z0-9-]+\/chapter-[^\/]+\/?$/i.test(String(url || '').replace(/[?#].*$/, ''))) throw new Error('That isn’t a ToonDex chapter link.');
  var html = await page(String(url).replace(/[?#].*$/, ''));
  var pages = [];
  var pattern = /<img\b[^>]*\bid="row-(\d+)"[^>]*>|<img\b[^>]*>/gi;
  var match;
  while ((match = pattern.exec(html))) {
    var tag = match[0];
    if (!/\bid="row-\d+"/.test(tag)) continue;
    var src = (/\bdata-src="([^"]+)"/.exec(tag) || /\bsrc="([^"]+)"/.exec(tag) || [])[1];
    var order = Number((/\bid="row-(\d+)"/.exec(tag) || [])[1]);
    var image = absolute(src);
    if (image && /^https:/.test(image)) pages.push({ order: order, url: image });
  }
  if (!pages.length) throw new Error('This chapter has no pages on ToonDex.');
  return pages.sort(function (a, b) { return a.order - b.order; }).map(function (p) { return { url: p.url, headers: IMAGE_HEADERS }; });
}
