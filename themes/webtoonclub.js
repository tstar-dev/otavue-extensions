// @theme webtoonclub
// @version 1.0.0
// @type manhwa

var BASE = SITE.baseUrl;
var HEADERS = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' };

// @include lib/html.js

async function request(route) {
  var response = await fetch(BASE + route, { headers: HEADERS });
  if (!response.ok) throw new Error(SITE.name + ' answered ' + response.status + '.');
  return response;
}

function routeOf(url, pattern) {
  var parsed = new URL(url, BASE);
  if (!pattern.test(parsed.pathname)) throw new Error('Invalid WebtoonClub link.');
  return parsed.pathname;
}

async function listing(route, params, page) {
  if (page > 1) params.push('page=' + page);
  var doc = parseHtml(await (await request(route + '?' + params.join('&'))).text());
  var seen = new Set();
  var items = [];
  all(doc, 'a[href^="/webtoon/"]').forEach(function (link) {
    var path = attr(link, 'href');
    var img = first(link, 'img[data-cover]');
    var title = attr(img, 'alt');
    if (!/^\/webtoon\/[a-z0-9-]+\/?$/.test(path) || !title || seen.has(path)) return;
    seen.add(path);
    items.push({ url: BASE + path, title: title, cover: new URL(attr(img, 'src'), BASE).href, adult: Boolean(first(link, '[data-nsfw]')) });
  });
  return { items: items, hasNextPage: Boolean(first(doc, 'a[aria-label="Go to next page"]')) };
}

function popular(options) { return listing('/webtoons', ['sort=popular'], options && options.page); }
function latest(options) { return listing('/webtoons', ['sort=latest'], options && options.page); }
function search(query, page) { return listing('/search', ['q=' + encodeURIComponent(query)], page); }

function flightData(doc) {
  var data = '';
  all(doc, 'script').forEach(function (script) {
    var match = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/.exec(rawText(script));
    if (match) data += JSON.parse(match[1]);
  });
  return data;
}

async function getDetail(url) {
  var path = routeOf(url, /^\/webtoon\/[a-z0-9-]+\/?$/).replace(/\/$/, '');
  var doc = parseHtml(await (await request(path)).text());
  var json = JSON.parse(rawText(first(doc, 'script[type="application/ld+json"]')) || '{}');
  var book = (json['@graph'] || [json]).find(function (entry) { return entry['@type'] === 'Book'; });
  if (!book || !book.name) throw new Error('WebtoonClub did not return title details.');
  var genres = Array.isArray(book.genre) ? book.genre : [];
  var cover = first(doc, 'img[data-cover]');
  var adult = Boolean(cover && Object.prototype.hasOwnProperty.call(cover.attrs, 'data-nsfw')) ||
    genres.some(function (genre) { return /^(adult|mature|smut|hentai|erotica|sexual violence|ecchi)$/i.test(genre); });
  if (adult && genres.some(function (genre) { return /^(loli|lolicon|shota|shotacon)$/i.test(genre); })) throw new Error('Title unavailable.');
  var id = /"comicId":(\d+),"slug":/.exec(flightData(doc));
  if (!id) throw new Error('WebtoonClub did not return the chapter list ID.');
  var rows = (await (await request('/api/comics/' + id[1] + '/chapters')).json()).chapters || [];
  var seen = new Set();
  var chapters = rows.reduce(function (result, row) {
    var number = Number(row.chapterNumber);
    if (row.chapterNumber == null || !Number.isFinite(number) || number < 0 || seen.has(number) || !/^[a-z0-9.-]+$/.test(row.slug)) return result;
    seen.add(number);
    result.push({ url: BASE + path + '/chapter/' + row.slug.replace(/^chapter-/, ''), number: number, title: row.title, date: row.date });
    return result;
  }, []).sort(function (a, b) { return a.number - b.number; });
  return {
    title: book.name, cover: book.image, description: book.description, genres: genres, adult: adult,
    status: book.creativeWorkStatus === 'Complete' ? 'Completed' : book.creativeWorkStatus === 'Incomplete' ? 'Ongoing' : null,
    authors: (Array.isArray(book.author) ? book.author : []).map(function (author) { return author.name; }),
    year: parseInt(book.datePublished, 10) || null, chapters: chapters
  };
}

async function getPages(url) {
  var path = routeOf(url, /^\/webtoon\/[a-z0-9-]+\/chapter\/[a-z0-9.-]+\/?$/);
  var doc = parseHtml(await (await request(path)).text());
  var data = flightData(doc);
  var rows = data.match(/\{[^{}]*"filename":"chapters\/\d+\/\d+\/[^"]+"[^{}]*\}/g) || [];
  var seen = new Set();
  return rows.map(JSON.parse).sort(function (a, b) { return a.sortOrder - b.sortOrder; }).reduce(function (pages, entry) {
    if (seen.has(entry.filename)) return pages;
    seen.add(entry.filename);
    pages.push({ url: BASE + '/uploads/' + entry.filename, width: entry.width, height: entry.height });
    return pages;
  }, []);
}
