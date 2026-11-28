import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, it } from 'node:test';

import { build } from '../build/build.mjs';
import { fakeFetch, loadSource } from './harness.mjs';

let out;
before(async () => {
  out = await mkdtemp(join(tmpdir(), 'otavue-manhwa-adapters-'));
  await build(out);
});
const code = (id) => readFile(join(out, 'sources', id + '.js'), 'utf8');
const path = (name) => (url) => url.pathname === name;
const flight = (payload) => '<script>self.__next_f.push([1,' + JSON.stringify(JSON.stringify(payload)) + '])</script>';

it('keeps WebtoonClub’s catalog flag and reads images beyond the initial HTML', async () => {
  const item = '<a href="/webtoon/example"><img data-cover data-nsfw alt="Example" src="/uploads/covers/example.webp"></a>';
  const book = '<script type="application/ld+json">{"@type":"Book","name":"Example","genre":["Smut"]}</script>';
  const { fetchImpl } = fakeFetch([
    [path('/webtoons'), item],
    [path('/webtoon/example'), book + flight({ comicId: 12, slug: 'example' })],
    [path('/api/comics/12/chapters'), { chapters: [{ chapterNumber: '0.5', slug: 'chapter-0.5' }] }],
    [path('/webtoon/example/chapter/0.5'), flight({ images: [
      { filename: 'chapters/12/34/002.webp', width: 720, height: 1200, sortOrder: 2 },
      { filename: 'chapters/12/34/001.webp', width: 720, height: 1200, sortOrder: 1 },
    ] })],
  ]);
  const source = loadSource(await code('webtoonclub.webtoonclub'), fetchImpl);
  const [card] = (await source.popular({ page: 1 })).items;
  assert.equal(card.adult, true);
  const detail = await source.getDetail(card.url);
  assert.equal(detail.adult, true);
  assert.equal(detail.chapters[0].number, 0.5);
  const images = await source.getPages(detail.chapters[0].url);
  assert.deepEqual(images.map((image) => [image.url.split('/').pop(), image.height]), [['001.webp', 1200], ['002.webp', 1200]]);
});

it('uses a verified Wolftoon publisher link and retains stable title URLs', async () => {
  const original = 'https://wfwf548.com';
  const current = 'https://wfwf549.com';
  const { requests, fetchImpl } = fakeFetch([
    [(url) => url.origin === original, '<a href="' + current + '">Moved</a>'],
    [path('/ing'), '<a class="t-card" href="/list?toon=12"><img src="https://img.example/thumb.jpg"><div class="t-title">작품</div></a>'],
    [path('/list'), '<h1 class="w-title">작품</h1><a class="ep-item" data-num="2" href="/view?toon=12&amp;num=2"><span class="ep-title">2.5화</span><span class="ep-date">2026.11.03</span></a>'],
    [path('/view'), '<div class="viewer-wrap"><img data-src="https://img.example/page.jpg"></div>'],
  ]);
  const source = loadSource(await code('koreanreaders.wolftoon'), fetchImpl);
  const [card] = (await source.latest({ page: 1 })).items;
  assert.equal(card.url, original + '/list?toon=12');
  const detail = await source.getDetail(card.url);
  assert.equal(requests[2].url, current + '/list?toon=12');
  assert.equal(detail.chapters[0].number, 2.5);
  assert.equal(detail.chapters[0].date, '2026-11-03T00:00:00.000Z');
  const [image] = await source.getPages(detail.chapters[0].url);
  assert.equal(image.headers.Referer, current + '/');
});
