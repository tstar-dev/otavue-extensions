# Otavue Extensions

Sources for Otavue, written in JavaScript and run inside the app's sandbox.

## Add it to Otavue

Settings → Sources → **Providers** → **Add repository**, then paste:

```
https://tstar-dev.github.io/otavue-extensions/index.json
```

Install a source from the list, then find it under the Search tab → **Sources**. Otavue checks each source's SHA-256 against this index before installing, and won't run code that has changed since.

## Sources

| Source | Language | What it is |
| --- | --- | --- |
| MangaDex | English and 13 more | [MangaDex](https://mangadex.org), through its public API, one source per language: English, Spanish (Latin America and Spain), Brazilian Portuguese, French, Italian, German, Polish, Russian, Turkish, Indonesian, Vietnamese, Thai and Arabic. Only titles rated safe or suggestive. Licensed titles often have no chapters here (MangaDex links to the publisher instead); their page says so. |
| Shōnen Jump+, Comic Days, Tonari no Young Jump and 16 more | Japanese | Japanese publishers' own readers on GigaViewer: free chapters only (usually the first few and the latest), since Otavue doesn't sign in. Some sites serve pages as shuffled tiles; Otavue puts them back together. Kurage Bunch and Sunday Web Every are marked 18+ (some of their series are). |
| TakeComic, Young Animal, Champion Cross and 24 more | Japanese | Japanese publishers' readers on Comici: free chapters only. Every page comes as shuffled tiles, which Otavue puts back together. Titles the publisher marks for adults are left out of search; the 8 sites with some adult series are marked 18+. |
| Mangasushi, Gourmet Scans, Pornhwaz, GoodToon and 29 more | English, Korean | Scanlation and reader sites on Madara (WordPress). Locked (coin) chapters and chapters that only link out (Patreon) are left out. On sites not marked 18+, titles the site flags as adult are left out too; the 22 sites with adult series are marked 18+. Zazamanga, Zinmanga.net and Kun Manga are mirrors of one aggregator. NovelCrow currently requires a browser check through Otavue's **Open site** action; other sites behind a check on every request, or that were down, are held back in [REMOVED.md](REMOVED.md). |
| Aster Scans, Lagoon Scans, Comic Asura, Rizz Comic, Hentai20 and 13 more | English | Scanlation and reader sites on MangaThemesia (WordPress). Locked (coin) chapters, early-access links and novels are left out. The 6 sites with adult series are marked 18+. |
| Vortex Scans, Hive Scans, Ken Scans and 6 more | English, Arabic | Scanlation groups on Iken (a JSON API at `api.<site>`), Azora in Arabic. Locked (coin) chapters, chapters waiting to unlock, and novels are left out. |
| ManhwaBuddy, ToonGod (toongod.cc), ManhwaOnline and 4 more | English | Manhwa re-host sites on YiiManga. All 7 carry some adult series, so all are marked 18+. Their search only matches whole words, so Otavue leaves out punctuation, short words and common words before searching. |
| Drake Scans, Valir Scans, WitchScans and 4 more | English | Scanlation groups on VineTheme (a Next.js reader). Coin and early-access chapters are left out. Diva Scans and KeroScans have some adult series and are marked 18+. |
| Guya, Danke fürs Lesen, Hachirumi, Magical Translators | English, Spanish, Polish | Groups' own readers on Guya (a small JSON API). Each chapter is read from the group the site prefers. Magical Translators has Spanish and Polish sources too. Danke and Hachirumi are marked 18+. |
| Mangabat, Mangakakalot | English | One large aggregator (MangaBox) on two domains; re-hosts, not groups' own sites. Marked 18+, as it carries adult series. |
| Death Toll Scans, Mangatellers, Menudo-Fansub, NIFTeam, Juin Jutsu | English, Spanish, Italian | Scanlation groups' own FoOlSlide readers (an older PHP reader). |
| MangaTaro, Rolia Scan | English | Readers on MangaTaro (WordPress with its own JSON API). MangaTaro is an aggregator and is marked 18+. |
| Arc-Relight, Assorted Scans | English | Scanlation groups' own MangAdventure readers (a JSON API). |
| Qi Scans, EZmanga | English | Readers on EZManhwa (a JSON API on its own host). Chapters that need buying are left out. |
| Monochrome Scans | English | The group's own MonochromeCMS reader (a JSON API). |
| Bakkin | English | The group's own Bakkin Reader X (Yuru Yuri and others): the whole library is one JSON file. Covers, bonus chapters and afterwords are kept. |
| Goda | English | A re-host reader (GoDa, at manhuascans.org) of manga, manhwa and manhua from other sites. Marked 18+, as it carries some ecchi and mature series. Its own "read it at …" banner page is left out of chapters. |
| Hiperdex | English | Hiperdex's own reader (a JSON API). Mostly adult manhwa, with about a quarter of its titles rated safe or suggestive; marked 18+. Search filters by content rating, type, status and genre. Novels and scheduled chapters are left out. |
| MangaK | English | A large aggregator (MangaK, a JSON API at api.mangak.io); re-hosts. Marked 18+: most titles are safe, but it carries adult ones too. Search filters by sort, content rating, status, type, demographic and genre. Notices and other entries without a chapter number are left out. |
| Manga Dass, MangaDNA, Manhwa18.cc, Manga18fx | English | Related aggregators on YiiMadara (a Yii2 site copying Madara's markup); re-hosts. Marked 18+, as they carry adult series (Manhwa18.cc and Manga18fx are mostly adult manhwa). Untranslated raws are left out of lists but kept in the Raw category. Where a reader puts ad blocks among its pages (Manga18fx), pages are read one page block at a time. |
| MangaNow | English | An aggregator on MangaReader (a mangareader.to clone); its pages are hot-linked from mangaread.org. Marked 18+, as it carries adult series. Filters by type, status, score, year and genre. The site gives no chapter dates. |
| ManhuaPlus (manhuaplus.org) | English | A re-host of manhua and manhwa on Liliana; Keiyoushi calls it "ManhuaPlus (Unoriginal)". Not the same site as Manhua Plus (manhuaplus.com, on Madara above); the catalogues differ and partly overlap. Filters (genres to include or leave out, chapter count, status, gender, sort) come live from the site. |
| TCB Scans | English | The group's own reader (One Piece, Jujutsu Kaisen, Chainsaw Man, Black Clover and about 15 more). Latest is built from the home page's newest chapters. The site gives no genres, authors or status. |
| Asura Scans | English | The group's own site (asurascans.com), through its JSON API. Free chapters only; premium and early-access ones are left out. Filters by sort, status, type, genre and minimum chapters. Not the same site as Comic Asura (comicasura.net) above. |
| Flame Comics | English | The group's own site (flamecomics.xyz). The whole catalogue (about 150 series) loads at once, so search and the type, status and tag filters run over it. Novels are left out. |
| Dynasty Scans | English | The yuri reader and archive (dynasty-scans.com): series, anthologies, doujins, magazine issues and single releases, from many groups. Marked 18+ (it has NSFW works). Search by type, tags to include or leave out, and exact author, scanlator or pairing names. |
| Manga Demon | English | demonicscans.org, a large reader of manhwa, manga and manhua. Paid early-access updates are left out of Latest. Filters by sort, status and genre. |
| Hyakuro Translations | English | The group's own site (hyakuro.net, about 90 titles), through its Strapi API. Marked 18+ (some titles are Adult). Filters by status, oneshots and categories. |
| Webdex Scans | English | The group's own site (webdexscans.com, about 50 series), through its Supabase API. Premium chapters appear once they turn free. Filters by sort, genre, type and status. |
| Rinko Comics | English | The group's own reader (rinkocomics.com). Popular uses its pinned projects; search filters by genre and sort. Locked/paid chapters are left out, and long chapter lists load through the site's own pagination endpoint. |
| StoneScape | English | The group's own reader (stonescape.xyz), through its JSON API. Lists and search are limited to manhwa; inaccessible coin chapters are left out. Search filters by status and genre, and reader pages keep their API-provided dimensions. |
| SilentQuill | English | KDT Scans' reader (silentquill.net), built with Next.js. Marked 18+ because its mixed catalogue includes adult genres. Popular, search, filters and reader pages come from React Server Components data; title metadata and its full chapter list come from the rendered page. |
| ToonDex | English | toondex.xyz, a reader of adult manhwa with its own copies of every page; marked 18+. Lists: latest, most viewed, best rated, ongoing, completed. It has no page listing its genres, so there's no genre filter. |
| BaeToon | English | A large manhwa aggregator (baetoon.com, about 6,500 titles), through its JSON API. Each chapter is gathered from several other sites; Otavue reads the newest copy and moves to the next when a copy's files are gone. Adult titles live on its sister site, so the few tagged adult (or Ecchi) here are left out. Listed under Otavue's Manhwa section. Its image host checks browsers, which phones pass and servers don't, so the daily health check lists its pages apart. |
| ManhwaH, ManhwaH (Korean raws) | English, Korean | BaeToon's sister site (manhwah.com, about 4,900 titles, mostly adult), through its JSON API; marked 18+. The Korean source reads the raw chapters the site keeps beside the English ones. Titles tagged with minors are never listed. Filters by sort and genre. |
| Lua Scans | English | Lua Scans' own reader (HeanCMS, a JSON API). Free chapters only; paid and scheduled ones are left out. |
| Read One Piece, Read Berserk, Read Kingdom and 8 more | English | Single-franchise reader sites on MangaCatalog: each lists its series and spin-offs (One Piece, Attack on Titan, Berserk, Fairy Tail, Jujutsu Kaisen, Kingdom, Seven Deadly Sins, One-Punch Man, Solo Leveling, Tokyo Ghoul, Tower of God), with no search of its own, so search filters that list. Novels are left out. |
| Eris Scans, Siren Scans, Rithar Scans and 10 more | English | Scanlation groups on Keyoapp, in all three of its versions. Coin chapters, upcoming chapters and novels are left out. The 3 sites with adult series are marked 18+. |

## How it's built

Many manga sites run the same software, so a source is usually a **template** plus a **site entry**:

```
themes/<template>.js     the code, with a header: // @theme, // @version, // @type
lib/<helper>.js          code templates share; a `// @include lib/<helper>.js` line pulls it in at build time
                         (a change here changes every template that includes it: bump each one's @version)
sites/<template>.json    one entry per site: { id, name, lang, nsfw, version, config? }
build/build.mjs          template × site list → dist/sources/<id>.js and dist/index.json (with SHA-256s)
tests/                   each template against recorded responses (tests/fixtures)
tools/smoke.mjs          each built source against the live site
```

The build writes `var SITE = { id, name, lang, ...config };` above the template, so one template serves many sites (or languages). Ids start with the template's name (`mangadex.en`), and a source's version is the template's version followed by the site entry's (`1.0.0.1`), so a fix to either updates it.

```sh
npm test          # recorded responses, no network
npm run smoke     # build, then try every source against the live site (tools/smoke.mjs --jobs 8 --retry for a quick full run)
npm run build     # dist/ only
npm run check-versions   # build, then fail if a source's file changed but its version didn't (vs the published index)
```

A daily workflow (`.github/workflows/health.yml`, also runnable by hand from the Actions tab) checks every source against its live site and lists what broke in the run's summary; a failing run is GitHub's email to the owner. Sites that turn GitHub's servers away (a Cloudflare browser check, a plain 403, a refused connection) are listed apart and don't fail it: sites do that to servers far more often than to phones. It never removes anything: check a failing site by hand first.

Pushing to `main` tests, builds, checks versions against the published index, and publishes `dist/` to GitHub Pages (`.github/workflows/publish.yml`). A source whose built file changed needs a higher version (the template's `// @version` or the site entry's `version`), or the publish stops: installs only update when the version does.

## The source contract

Sources are plain scripts whose top-level functions Otavue calls (`popular({ page })`, `latest({ page })`, `search(query, page, { filters })`, `getFilters()`, `getDetail(url)`, `getChapters(url)`, `getPages(url)`). Results are `{ items, hasNextPage }` of `{ title, englishTitle?, url, cover, status? }`. `fetch` is Otavue's: https only, public hosts only, and the app paces requests. See Otavue's `client/mobile/src/services/extensions/` for the full rules.

## Adding a site

1. If its software already has a template, add an entry to `sites/<template>.json` and run `npm run smoke -- <id>`.
   Madara, MangaThemesia, Keyoapp and MangaCatalog sites take options in `config` (path names, date format, selector overrides, Keyoapp's `variant`): see the top of each template.
2. Otherwise write a template in `themes/` with recorded fixtures and tests.
3. Sites must be up, not 18+ unless marked `"nsfw": true` (Otavue hides those until the user turns on 18+), and preferably the site's own scanlation group rather than a re-host. Sites that ask to be removed go in [REMOVED.md](REMOVED.md).

## License

Apache-2.0. Templates ported from other projects say so at the top and keep that project's notice; see [NOTICE](NOTICE).
