# Removed sites

Sites taken out of the repository, and why, so they aren't added back. Newest first.

| Date | Source id | Reason |
| --- | --- | --- |
| 2026-10-29 | scansgg.scansgg | Not added yet (ScansGG): lists, search, details and chapter metadata work, but many stable chapters have no reader pages. Live examples: House Mayton's Youngest chapters 136 and 137 (from 2026-09-25 and 2026-10-21) both return `pages: []` from `/chapter-navigation`; newly imported chapters do too. The chapter-list API exposes no page-availability field, so a source cannot filter these without requesting every chapter. Keiyoushi currently lists the empty chapters as well. Re-check if the API adds availability or fills them. |
| 2026-10-21 | infinityscans.infinityscans | Not added yet (InfinityScans): the API answers empty lists ({"titles":[],"total":0}) without a session that a Cloudflare Turnstile captcha validates (/api/validate; the site treats it as fresh for about 15 minutes). Pages also need a Next.js server action whose id changes with each deploy. Could only work after solving the captcha in Otavue's "Open site", and would need it again often; needs a check on the device first. |
| 2026-10-21 | philiascans.philiascans | Not added (Philia Scans): every page image is encrypted, free chapters too (AES-CTR / ChaCha20 / HMAC keystream, keys from a reader token, an "open" session and a get-drm call), then tile-scrambled. Otavue sources pass image addresses and never see image bytes, so they can't decrypt; and it's deliberate DRM by the group. |
| 2026-10-21 | luminaretranslations.luminaretranslations | Not added (Luminare Translations): the group refuses programmatic reading. Chapter pages answer 403 "Open this chapter in the reader … Requests made in the background by a downloader add-on, a script or another program are not served." Lists and series pages (and its API) answer, but working around the chapter block would go against the group's stated wish. Only 18 of its series are comics; the rest are novels. |
| 2026-10-21 | wpcomics.xoxocomics | Not added yet (XOXO Comics, xoxocomic.com): broken images. Lists, title pages and issue lists work, but most issues' page images answer with the site's "404 Not Found" page (status 200, HTML), also in a real browser with the site's cookies: 3 of 18 sampled issues had images (older ones, such as Justice League: Darkseid War: Batman #1). WPComics template not written. |
| 2026-10-21 | mmrcms.readcomicsonline | Not added yet (Read Comics Online, readcomicsonline.ru): Cloudflare browser check on every request; needs a check on the device first. MMRCMS template not written. |
| 2026-10-21 | manhwaz.manhwahub | Not added yet (ManhwaHub, manhwahub.net): not reachable (the TLS connection is dropped). ManhwaZ template not written. |
| 2026-10-21 | yiimadara.manga18me | Not added yet (Manga18Me): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | yiimadara.manhwaus | Not added yet (ManhwaUS): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | yiimadara.readmanga18 | Not added yet (ReadManga18): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | mangak.toonilyme | Not added yet (Toonily.me, toontop.io): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | mangabox.manganato | Not added yet (Manganato): search (its quick-search JSON, and /search/story/) is behind a Cloudflare browser check on manganato.gg, and its other domains (natomanga.com, nelomanga.net) challenge every request. Same catalogue as Mangabat and Mangakakalot. |
| 2026-10-21 | yiimanga.fourporncomic | Not added yet (4PornComic): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | yiimanga.hentai20lol | Superseded: Hentai20 is now included directly as `mangathemesia.hentai20`, marked `nsfw: true`. |
| 2026-10-21 | yiimanga.myreadingcomic | Not added yet (MyReadingComic): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | yiimanga.leermanhwas | Not added yet (LeerManhwas): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | yiimanga.tmomanhwa | Not added yet (TmoManhwa): adult-only source is now eligible as `nsfw: true`; re-check before adding. |
| 2026-10-21 | iken.renascans | Not added yet (Renascans): Down (Cloudflare 522; api.renascans.net no longer resolves). |
| 2026-10-21 | iken.vanillascans | Not added yet (Vanilla Scans): Down (Cloudflare 521, site and API). |
| 2026-10-21 | mangahub.mangafox | Not added yet (MangaFox.fun): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangahere | Not added yet (MangaHere.onl): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangahub | Not added yet (MangaHub): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangakakalotfun | Not added yet (Mangakakalot.fun): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.manganel | Not added yet (MangaNel): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangaonline | Not added yet (MangaOnline.fun): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangapanda | Not added yet (MangaPanda.onl): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangareader | Not added yet (MangaReader.site): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.mangatoday | Not added yet (MangaToday): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.onemangaco | Not added yet (1Manga.co): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangahub.onemangainfo | Not added yet (OneManga.info): MangaHub template not written. Its API (api.mghcdn.com) answers every non-browser request with a Cloudflare challenge; needs a check on the device first. |
| 2026-10-21 | mangacatalog.readblackclover | Not added yet (Read Black Clover): readblackclover.com is a saved copy of the old site, not a reader: chapter 1 is a 404 and the newest chapters keep a single page. Its old host (ww10) no longer answers. |
| 2026-10-21 | mangacatalog.readchainsawman | Not added (Read Chainsaw Man): Keiyoushi marks it NSFW. |
| 2026-10-21 | keyoapp.meitoon | Not added yet (MeiToon): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | keyoapp.nyrascans | Not added yet (Nyra Scans): Not reachable. |
| 2026-10-21 | mangathemesia.ragescans | Not added yet (Rage Scans): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | mangathemesia.culturedworks | Not added yet (CulturedWorks): Down (Cloudflare 526). |
| 2026-10-21 | mangathemesia.galaxymanga | Not added yet (Galaxy Manga): Not reachable. |
| 2026-10-21 | mangathemesia.hadesscans | Not added yet (Hades Scans): Whole site shows a maintenance page. |
| 2026-10-21 | mangathemesia.nexcomic | Not added yet (NexComic): Site rebuilt; no longer MangaThemesia (WordPress). |
| 2026-10-21 | mangathemesia.razure | Not added yet (Razure): Switched to a web-novel theme; its list has no MangaThemesia cards. |
| 2026-10-21 | mangathemesia.rizzcomicunoriginal | Not added yet (Rizz Comic (unoriginal)): Re-host (Keiyoushi: unoriginal). |
| 2026-10-21 | madara.boratscans | Not added yet (Borat Scans): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.brainrotcomics | Not added yet (BrainRotComics): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.bunmanga | Not added yet (Bun Manga): Cloudflare browser check on chapter pages; needs a check on the device first. |
| 2026-10-21 | madara.dragontea | Not added yet (DragonTea): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.kissmangain | Not added yet (Kissmanga.in): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.mangagg | Not added yet (MangaGG): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.manhuahot | Not added yet (ManhuaHot): Cloudflare browser check on chapter pages; needs a check on the device first. |
| 2026-10-21 | madara.manhuatop | Not added yet (ManhuaTop): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.manhuaus | Not added yet (ManhuaUS): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.manhwatop | Not added yet (Manhwatop): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.setsuscans | Not added yet (Setsu Scans): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.toongod | Not added yet (ToonGod): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.toonily | Not added yet (Toonily): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.webtoonscan | Not added yet (WebtoonScan): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.webtoonxyz | Not added yet (WebtoonXYZ): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.yaoiscan | Not added yet (YaoiScan): Cloudflare browser check on every request; needs a check on the device first. |
| 2026-10-21 | madara.aquamanga | Not added yet (Aqua Manga): Site redesigned; its title list (/manga/) is gone. |
| 2026-10-21 | madara.battleinfivesecondsaftermeeting | Not added yet (Battle In 5 Seconds After Meeting): Single-series fan site with custom markup. |
| 2026-10-21 | madara.coffeemangaunoriginal | Not added yet (Coffee Manga (Unoriginal)): Re-host (Keiyoushi: unoriginal). |
| 2026-10-21 | madara.frierenonline | Not added yet (Frieren Online): Single-series fan site with custom markup. |
| 2026-10-21 | madara.gakamangas | Not added yet (GakaMangas): Newest chapters lead to Patreon (early access). |
| 2026-10-21 | madara.kaliscanorg | Not added yet (KaliScan.org (unoriginal)): Re-host (Keiyoushi: unoriginal). |
| 2026-10-21 | madara.madaradex | Not added yet (MadaraDex): Needs a login-style auth cookie. |
| 2026-10-21 | madara.mangakiss | Not added yet (Manga Kiss): Down (Cloudflare 522). |
| 2026-10-21 | madara.mangadia | Not added yet (MangaDia): Down (Cloudflare 525). |
| 2026-10-21 | madara.mangahe | Not added yet (MangaHe): Down (Cloudflare 522). |
| 2026-10-21 | madara.mangaowlio | Not added yet (MangaOwl.io (unoriginal)): Re-host (Keiyoushi: unoriginal). |
| 2026-10-21 | madara.likemangain | Not added yet (MangaYY): Moved to mgread.io, a different site. |
| 2026-10-21 | madara.manhwatoon | Not added yet (Manhwa Toon): Page images fail on its CDN (400). |
| 2026-10-21 | madara.manhwaget | Not added yet (ManhwaGet): Not reachable. |
| 2026-10-21 | madara.spmanhwa | Not added yet (Spmanhwa): Not reachable. |
| 2026-10-21 | madara.topmanhua | Not added yet (Top Manhua): Page images refused (403). |
| 2026-10-21 | madara.topmanhuanet | Not added yet (TopManhua.net): Page image host down (526). |
| 2026-10-21 | madara.yakshacomics | Not added yet (YakshaComics): JS challenge on every request. |
| 2026-10-21 | madara.zinmanga | Not added yet (Zinmanga): Page images missing (404). |
| 2026-10-20 | comici.mangabang | Not added yet: the whole site showed a maintenance page (メンテナンス中). Re-check and add back. |
| 2026-10-20 | comici.booklistastudio | Not added yet: its page API showed a maintenance page. Re-check and add back. |

Adult-only sites are eligible when they are marked `nsfw: true`; the remaining upstream sites still need individual availability and reader checks before being added.
