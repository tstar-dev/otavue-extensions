import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, describe, it } from 'node:test';

import { build } from '../build/build.mjs';
import { fakeFetch, loadSource } from './harness.mjs';

const BASE = 'https://toondex.xyz';
let code;
before(async () => {
  const out = join(tmpdir(), `otavue-extensions-toondex-${process.pid}`);
  await build(out);
  code = await readFile(join(out, 'sources', 'toondex.toondex.js'), 'utf8');
});

const path = (value) => (url) => url.pathname === value;

// Search cards: the link wraps the whole card.
const searchCard = (slug, title) => `<div><a href="/comics/${slug}/" class="text-white"><div class="p-3">
  <div class="overflow-hidden relative item-thumb c-image-hover"><img class="w-full" src="/media/uploads/images/${slug}/thumbnail.webp"></div>
  <div><h2 class="font-medium box-title text-center">${title}</h2></div></div></a></div>`;
// List cards: the link sits inside the cover box, and again around the title, then chapter links.
const listCard = (slug, title) => `<div class="p-3 rounded-md grid">
  <div class="overflow-hidden item-thumb c-image-hover col-span-2"><a href="/comics/${slug}/"><img class="w-full" src="/media/uploads/images/${slug}/thumbnail.webp"></a></div>
  <div><a href="/comics/${slug}/" class="hover:text-primary"><h2 class="text-lg font-medium box-title ">${title}</h2></a>
  <a href="/comics/${slug}/chapter-9/">Chapter 9</a></div></div>`;

describe('ToonDex', () => {
  it('pairs each search card with its own link and cover', async () => {
    const { fetchImpl, requests } = fakeFetch([[path('/search/'), searchCard('my-high-school-bully-hanhar', 'My High School Bully') + searchCard('happy-campus-wudnej', 'Happy Campus')]]);
    const result = await loadSource(code, fetchImpl).search('my high school bully', 1, { filters: {} });
    assert.equal(requests[0].url, `${BASE}/search/?q=my%20high%20school%20bully`);
    assert.deepEqual(result.items.map((item) => [item.title, item.url, item.cover]), [
      ['My High School Bully', `${BASE}/comics/my-high-school-bully-hanhar/`, `${BASE}/media/uploads/images/my-high-school-bully-hanhar/thumbnail.webp`],
      ['Happy Campus', `${BASE}/comics/happy-campus-wudnej/`, `${BASE}/media/uploads/images/happy-campus-wudnej/thumbnail.webp`],
    ]);
    assert.equal(result.hasNextPage, false);
  });

  it('lists most viewed and latest with ?page= paging', async () => {
    const { fetchImpl, requests } = fakeFetch([
      [path('/most-view/'), listCard('wireless-onahole-3lquh1', 'Wireless Onahole') + listCard('living-with-my-teacher', 'Living with My Teacher!') + '<a href="?page=3">3</a>'],
      [path('/latest-updates/'), listCard('living-with-my-teacher', 'Living with My Teacher!')],
    ]);
    const source = loadSource(code, fetchImpl);
    const popular = await source.popular({ page: 2 });
    assert.deepEqual(popular.items.map((item) => item.title), ['Wireless Onahole', 'Living with My Teacher!']);
    assert.equal(popular.hasNextPage, true);
    assert.equal((await source.latest({ page: 1 })).hasNextPage, false);
    assert.deepEqual(requests.map((request) => request.url), [`${BASE}/most-view/?page=2`, `${BASE}/latest-updates/`]);
  });

  it('reads a title page and its chapters oldest first', async () => {
    const html = `<h1 class="text-2xl font-semibold">My High School Bully</h1>
      <img class="w-96 m-auto" src="/media/uploads/images/996789237449/thumbnail.webp">
      <table><tr><td>Alternative Names:</td><td><span>일진동창녀 / Iljin Dongchangnyeo</span></td></tr>
      <tr><td>Authors:</td><td><div><a href="/authors/andrew/"><span>Andrew</span></a></div></td></tr>
      <tr><td>Genres:</td><td><div><a href="/genres/drama/"><span>Drama</span></a></div><div><a href="/genres/mature/"><span>Mature</span></a></div></td></tr>
      <tr><td>Status:</td><td><a href="/completed/"><span>Completed</span></a></td></tr></table>
      <h2 class="text-2xl font-semibold">Summary</h2><div class="text-lg"><p>My high school bully goes to the same college as me?</p></div>
      <div id="chapters-box"><ul>
        <li><a href="/comics/my-high-school-bully-hanhar/chapter-289/"><div class="flex"><div class="font-medium">Chapter 289 - END</div><div>May 28, 2026</div></div></a></li>
        <li><a href="/comics/my-high-school-bully-hanhar/chapter-1/"><div class="flex"><div class="font-medium">Chapter 1</div><div>January 2, 2024</div></div></a></li>
      </ul></div>`;
    const { fetchImpl } = fakeFetch([[path('/comics/my-high-school-bully-hanhar/'), html]]);
    const detail = await loadSource(code, fetchImpl).getDetail(`${BASE}/comics/my-high-school-bully-hanhar/`);
    assert.equal(detail.title, 'My High School Bully');
    assert.equal(detail.cover, `${BASE}/media/uploads/images/996789237449/thumbnail.webp`);
    assert.equal(detail.description, 'My high school bully goes to the same college as me?');
    assert.equal(detail.status, 'completed');
    assert.deepEqual(detail.genres, ['Drama', 'Mature', 'Manhwa']);
    assert.deepEqual(detail.authors, ['Andrew']);
    assert.deepEqual(detail.alternativeTitles, ['일진동창녀', 'Iljin Dongchangnyeo']);
    assert.deepEqual(detail.chapters.map((chapter) => [chapter.number, chapter.title]), [[1, 'Chapter 1'], [289, 'Chapter 289 - END']]);
    assert.match(detail.chapters[1].date, /^2026-05-28/);
  });

  it('refuses a title tagged with minors', async () => {
    const html = `<h1>Bad</h1><table><tr><td>Genres:</td><td><a href="/genres/loli/"><span>Loli</span></a></td></tr></table>`;
    const { fetchImpl } = fakeFetch([[path('/comics/bad-xxxxxx/'), html]]);
    await assert.rejects(loadSource(code, fetchImpl).getDetail(`${BASE}/comics/bad-xxxxxx/`), /doesn’t show/);
  });

  it('reads the reader rows in order, lazy ones by data-src', async () => {
    const html = `<img src="/static/logo.png">
      <img data-src="https://cdn1.toondex.co/media/2.webp" id="row-2" class="lazy-img">
      <img src="https://cdn1.toondex.co/media/1.webp" id="row-1" class="max-w-[720px]">`;
    const { fetchImpl } = fakeFetch([[path('/comics/my-high-school-bully-hanhar/chapter-1/'), html]]);
    const pages = await loadSource(code, fetchImpl).getPages(`${BASE}/comics/my-high-school-bully-hanhar/chapter-1/`);
    assert.deepEqual(pages.map((page) => page.url), ['https://cdn1.toondex.co/media/1.webp', 'https://cdn1.toondex.co/media/2.webp']);
    assert.equal(pages[0].headers.Referer, `${BASE}/`);
  });
});
