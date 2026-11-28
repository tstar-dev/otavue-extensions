import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, describe, it } from 'node:test';

import { build } from '../build/build.mjs';
import { fakeFetch, loadSource } from './harness.mjs';

const BASE = 'https://baetoon.com';
const ID = '68516516702284f83417b77b';
let code;
before(async () => {
  const out = join(tmpdir(), `otavue-extensions-baetoon-${process.pid}`);
  await build(out);
  code = await readFile(join(out, 'sources', 'baetoon.baetoon.js'), 'utf8');
});

const path = (value) => (url) => url.pathname === value;
// Wrapped: the harness reads an object with `status` as an HTTP answer, and BaeToon's JSON has one.
const ok = (data, extra = {}) => ({ status: 200, body: { status: 'success', code: 200, data, ...extra } });
const row = (overrides = {}) => ({ id: ID, slug: 'overgeared', title: 'Overgeared', coverNormal: 'https://img.example/c.webp', tags: ['Action'], ...overrides });

describe('BaeToon', () => {
  it('lists by sort with paging, leaving adult titles out', async () => {
    const { fetchImpl, requests } = fakeFetch([
      [path('/api/titles/search'), (url) => url.searchParams.get('page') === '1'
        ? ok([row(), row({ id: 'a'.repeat(24), slug: 'x', title: 'Adult one', tags: ['Smut'] })], { meta: { page: 1, totalPages: 3 } })
        : ok([], { meta: { page: 3, totalPages: 3 } })],
    ]);
    const source = loadSource(code, fetchImpl);
    const popular = await source.popular({ page: 1 });
    assert.deepEqual(popular.items.map((item) => item.url), [`${BASE}/title-detail/overgeared-${ID}`]);
    assert.equal(popular.hasNextPage, true);
    assert.equal((await source.latest({ page: 3 })).hasNextPage, false);
    assert.equal(requests[0].url, `${BASE}/api/titles/search?page=1&limit=24&sort=most-view`);
    assert.equal(requests[1].url, `${BASE}/api/titles/search?page=3&limit=24&sort=lastest-updates`);
  });

  it('searches with a sort and a genre', async () => {
    const { fetchImpl, requests } = fakeFetch([[path('/api/titles/search'), ok([], { meta: { page: 1, totalPages: 1 } })]]);
    await loadSource(code, fetchImpl).search('solo leveling', 2, { filters: { sort: 'top-rates', tag: 'Action' } });
    assert.equal(requests[0].url, `${BASE}/api/titles/search?page=2&limit=24&sort=top-rates&tag=Action&text=solo%20leveling`);
  });

  it('reads a title with one chapter per number and every copy in its link', async () => {
    const detail = row({
      description: 'Grid finds a legendary item.', status: 'Ongoing', released: '2020', type: 'Manhwa',
      author: 'Park Saenal, Team Argo', artist: 'Team Argo', tags: ['Action', 'Fantasy'],
      chapters: [
        { id: 'b'.repeat(24), number: '350', title: 'Chapter 350', datetime: '2026-11-27T14:09:05.658Z', pagesCount: 17,
          sources: [
            { id: 'b'.repeat(24), pagesCount: 17, datetime: '2026-11-27T14:09:05.658Z' },
            { id: 'c'.repeat(24), pagesCount: 17, datetime: '2026-11-28T09:00:00.000Z' },
            { id: 'd'.repeat(24), pagesCount: 0, datetime: '2026-11-29T09:00:00.000Z' },
          ] },
        { id: 'e'.repeat(24), number: '0', title: 'Prologue', datetime: null, pagesCount: 5, sources: [] },
        { id: 'f'.repeat(24), number: '350', title: 'Chapter 350', pagesCount: 17, sources: [] },
      ],
    });
    const { fetchImpl, requests } = fakeFetch([[path(`/api/titles/${ID}`), ok(detail)]]);
    const result = await loadSource(code, fetchImpl).getDetail(`${BASE}/title-detail/overgeared-${ID}`);
    assert.equal(requests[0].url, `${BASE}/api/titles/${ID}`);
    assert.equal(result.title, 'Overgeared');
    assert.equal(result.status, 'ongoing');
    assert.deepEqual(result.genres, ['Action', 'Fantasy', 'Manhwa']);
    assert.deepEqual(result.authors, ['Park Saenal', 'Team Argo']);
    assert.deepEqual(result.chapters.map((chapter) => [chapter.number, chapter.title, chapter.url]), [
      [0, 'Chapter 0 - Prologue', `${BASE}/chapter-detail/${'e'.repeat(24)}#${'e'.repeat(24)}`],
      // The newest copy first; one without pages is left out.
      [350, 'Chapter 350', `${BASE}/chapter-detail/${'c'.repeat(24)}#${'c'.repeat(24)},${'b'.repeat(24)}`],
    ]);
  });

  it('refuses an adult title', async () => {
    const { fetchImpl } = fakeFetch([[path(`/api/titles/${ID}`), ok(row({ adultContent: true, chapters: [] }))]]);
    await assert.rejects(loadSource(code, fetchImpl).getDetail(`${BASE}/title-detail/overgeared-${ID}`), /for adults/);
  });

  it('reads pages from the first copy whose files are still there', async () => {
    const { fetchImpl, requests } = fakeFetch([
      [path(`/api/chapters/${'a'.repeat(24)}`), ok({ pages: [] })],
      [path(`/api/chapters/${'b'.repeat(24)}`), ok({ pages: ['https://img.example/gone/1.webp'] })],
      [path('/gone/1.webp'), { status: 404, body: 'Not Found' }],
      [path(`/api/chapters/${'c'.repeat(24)}`), ok({ pages: ['https://img.example/1.webp', 'https://img.example/2.webp', 'javascript:x'] })],
    ]);
    const ids = ['a', 'b', 'c'].map((letter) => letter.repeat(24));
    const pages = await loadSource(code, fetchImpl).getPages(`${BASE}/chapter-detail/${ids[0]}#${ids.join(',')}`);
    assert.deepEqual(requests.map((request) => new URL(request.url).pathname), [
      `/api/chapters/${ids[0]}`, `/api/chapters/${ids[1]}`, '/gone/1.webp', `/api/chapters/${ids[2]}`,
    ]);
    assert.deepEqual(pages.map((page) => page.url), ['https://img.example/1.webp', 'https://img.example/2.webp']);
    assert.equal(pages[0].headers.Referer, `${BASE}/`);
  });

  it('falls back to a copy it couldn’t confirm rather than to nothing', async () => {
    const { fetchImpl } = fakeFetch([
      [path(`/api/chapters/${'b'.repeat(24)}`), ok({ pages: ['https://img.example/gone/1.webp'] })],
      [path('/gone/1.webp'), { status: 404, body: '' }],
      [path(`/api/chapters/${'c'.repeat(24)}`), { status: 500, body: 'oops' }],
    ]);
    const pages = await loadSource(code, fetchImpl).getPages(`${BASE}/chapter-detail/${'b'.repeat(24)}#${'b'.repeat(24)},${'c'.repeat(24)}`);
    assert.deepEqual(pages.map((page) => page.url), ['https://img.example/gone/1.webp']);
  });
});
