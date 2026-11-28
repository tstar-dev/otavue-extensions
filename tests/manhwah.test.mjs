import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, describe, it } from 'node:test';

import { build } from '../build/build.mjs';
import { fakeFetch, loadSource } from './harness.mjs';

const BASE = 'https://manhwah.com';
const API = 'https://api.manhwah.com/api/v1';
let english;
let raws;
before(async () => {
  const out = join(tmpdir(), `otavue-extensions-manhwah-${process.pid}`);
  await build(out);
  english = await readFile(join(out, 'sources', 'manhwah.manhwah.js'), 'utf8');
  raws = await readFile(join(out, 'sources', 'manhwah.raw.js'), 'utf8');
});

const path = (value) => (url) => url.pathname === value;
const ok = (data, extra = {}) => ({ success: true, code: 200, data, ...extra });
const genre = (name) => ({ name, slug: name.toLowerCase() });
const comic = (overrides = {}) => ({ title: 'Ghost Husband', slug: 'ghost-husband', cover_image: 'https://img.example/c.webp', genres: [genre('Adult')], ...overrides });
const chapter = (id, number, extra = {}) => ({ id: id.repeat(24), chapter_number: number, title: `Chapter ${number}`, created_at: '2026-11-27T15:43:31.708000', status: 'published', ...extra });

describe('ManhwaH', () => {
  it('lists by sort with paging and never lists titles tagged with minors', async () => {
    const { fetchImpl, requests } = fakeFetch([
      [path('/api/v1/comics'), ok([comic(), comic({ slug: 'bad', title: 'Bad', genres: [genre('Adult'), genre('Loli')] })], { meta: { page: 1, total_pages: 2 } })],
    ]);
    const result = await loadSource(english, fetchImpl).popular({ page: 1 });
    assert.deepEqual(result.items.map((item) => item.url), [`${BASE}/title-detail/ghost-husband`]);
    assert.equal(result.hasNextPage, true);
    assert.equal(requests[0].url, `${API}/comics?page=1&limit=24&sort=views`);
  });

  it('searches with a sort and genres', async () => {
    const { fetchImpl, requests } = fakeFetch([[path('/api/v1/comics'), ok([], { meta: { page: 1, total_pages: 1 } })]]);
    await loadSource(english, fetchImpl).search('secret class', 1, { filters: { sort: 'rating', genres: ['action', 'drama'] } });
    assert.equal(requests[0].url, `${API}/comics?page=1&limit=24&sort=rating&genres=action%2Cdrama&search=secret%20class`);
  });

  it('reads English chapters, or the Korean raws for the raw source', async () => {
    const detail = comic({
      synopsis: 'A ghost husband.', status: 'Ongoing', type: 'Manhwa', release_year: '2025', author: 'Updating', artist: 'Kim',
      chapters: [chapter('a', 29), chapter('b', 28.5), chapter('c', 27, { status: 'scheduled' })],
      raw_chapters: [chapter('d', 1, { lang: 'ko' })],
    });
    const routes = [[path('/api/v1/comics/ghost-husband'), ok(detail)]];
    const en = await loadSource(english, fakeFetch(routes).fetchImpl).getDetail(`${BASE}/title-detail/ghost-husband`);
    assert.deepEqual(en.chapters.map((c) => [c.number, c.url]), [[28.5, `${BASE}/chapter-detail/${'b'.repeat(24)}`], [29, `${BASE}/chapter-detail/${'a'.repeat(24)}`]]);
    assert.equal(en.chapters[1].date, '2026-11-27T15:43:31.708Z');
    assert.deepEqual(en.authors, ['Kim']);
    assert.deepEqual(en.genres, ['Adult', 'Manhwa']);
    const ko = await loadSource(raws, fakeFetch(routes).fetchImpl).getDetail(`${BASE}/title-detail/ghost-husband`);
    assert.deepEqual(ko.chapters.map((c) => c.number), [1]);
  });

  it('says so when a title has no chapters in that language', async () => {
    const { fetchImpl } = fakeFetch([[path('/api/v1/comics/ghost-husband'), ok(comic({ chapters: [chapter('a', 1)], raw_chapters: [] }))]]);
    const ko = await loadSource(raws, fetchImpl).getDetail(`${BASE}/title-detail/ghost-husband`);
    assert.match(ko.description, /no Korean raw chapters/);
  });

  it('reads pages in order', async () => {
    const { fetchImpl } = fakeFetch([[path(`/api/v1/chapters/${'a'.repeat(24)}`), ok({ pages: [
      { image_url: 'https://img.example/2.webp', page_order: 2 }, { image_url: 'https://img.example/1.webp', backup_url: 'https://mirror.example/1.webp', page_order: 1 }, { image_url: 'http://plain/3.webp', page_order: 3 },
    ] })]]);
    const pages = await loadSource(english, fetchImpl).getPages(`${BASE}/chapter-detail/${'a'.repeat(24)}`);
    assert.deepEqual(pages.map((page) => page.url), ['https://img.example/1.webp', 'https://img.example/2.webp']);
    assert.equal(pages[0].backupUrl, 'https://mirror.example/1.webp');
  });
});
