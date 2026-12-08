# 02 - Site Studio analysis and plan for "Chen Lou Studio" (Agent A2)

Analysed read-only: `/Users/manan/Documents/site-studio` (git `profkwanminlee/site-studio`, 6 commits, HEAD `8356d56`) and, for history only, `/Users/manan/Documents/ksl-archive/editing-tools`. Also read for tracing: `profkwanminlee.github.io` (publications pipeline) and the locally installed Jekyll gems.
Line numbers refer to `site-studio` as it is today. Companion file with the exact frontend string list: `02-site-studio-strings.md`.
Nothing was run against the real folders. The only things executed were: an in-memory LiquidJS instance (no files), a lexer over the frontend sources (output in the session scratchpad), and Jekyll 3.9.0 / 4.4.1 builds of a throwaway site in the session scratchpad.

---

## 0. Answers first

### 0.1 The four coordinator questions

| # | Question | Answer |
|---|---|---|
| 1 | Is `studio/` inside the repo intended? Jekyll `exclude`? | Inside the folder: yes, fine (see section 7). The current `.gitignore` lines (`studio/node_modules/`, `studio/config.json`, `studio/test-results/`, `studio/.DS_Store`) are the original studio's own ignore rules prefixed with `studio/`; they assume the studio **source is committed** to the site repo. I argue against that: ignore the whole `studio/` folder. **`_config.yml` `exclude: [studio/]` is required in every variant** (Jekyll does not read `.gitignore`). Tested: without it, `studio/**` including `node_modules` is copied into `_site` on Jekyll 3.9.0 and 4.4.1; on GitHub Pages' default plugins `studio/README.md` even becomes a live page `/studio/`. |
| 2 | Chinese fonts and the site profile: exact file and line | Fonts missing in **four places**: `server/theme.js:7` (`FONTS`, theme font dropdown, has Noto Sans/Serif **KR**, Nanum Myeongjo, Gowun Batang), `public/js/app.js:22` (ribbon font menu, has "Apple SD Gothic Neo (Korean)"), `public/studio.css:24` (`--font`, ends `"Apple SD Gothic Neo", sans-serif`), `public/hub.css:4` (body font). Site profile: a **new file** `studio/sites/1-chenlou.json`; `server/config.js:23-24` loads every `*.json` in `sites/`, so the three Kwan profiles must be deleted. Skeleton in 7.4. |
| 3 | Exact frontend string list + i18n plan | `02-site-studio-strings.md` (739 UI entries in `public/`, about 75 server messages, 15 hub strings, about 100 GrapesJS keys, about 30 profile labels: about 1,000 in total). Plan in section 8.3: `t()` keyed by the English text, `data-i18n` for `index.html`, EN/中文 toggle that reloads, GrapesJS `i18n.messages.zh`, no change to editor logic. |
| 4 | Anything that auto-commits, auto-pushes or sets author/co-author? | **Nothing auto-pushes. Nothing auto-commits.** The only background git activity is `git fetch` (boot + every 5 min) and a fast-forward `git pull` when the working folder is clean (`app.js:80-98`). Studio never writes `Co-Authored-By` or `--author`. Author logic and fallbacks listed in section 5. |

### 0.2 The supervisor's requests (G-2, G-3, F-1, C-1)

| Request | Answer |
|---|---|
| Per item (images, news cuttings, publication data, graphs): works today vs new code | Section 3. **All four can be edited today with zero server code** if they are modelled as `_data/*.yml` lists registered in `studio/sites/1-chenlou.json` (the generic data-list dialog). New code is only needed for four **optional** conveniences (file-picker field type, date/number field types, guaranteed EXIF removal, DOI/BibTeX import). EXIF removal is the one I recommend as required (privacy). |
| Is "frontend only" true? | **No, not strictly.** About ten small edits touch server or behaviour files (fonts list, isolation, removing auto-update, a local-only "Publish off" mode, git identity fallback, slug for Chinese page titles). None changes how editing works. List with file, line and size in 3.6. |
| Trace kwanminlee's publications pipeline | Section 3.3: there is **no pipeline**. A Word CV and a text copy of it are git-ignored scratch files; the page was hand-converted once. |
| Isolation checklist for the Chen copy | Section 6 (checklist with acceptance greps). |
| `studio/` location, one recommendation | Section 7: **inside `profchenlou.github.io/studio/`, whole folder git-ignored and Jekyll-excluded**, no `.git` copied, delivered to Chen separately. One line change makes it tracked instead. |

### 0.3 Key findings

1. Studio is a **local Node web app**: vanilla ES-module front end plus GrapesJS 0.23.9 canvas, no build step. It edits a site repo on disk and drives the system `git`. It is generic: Kwan/KSL/HAIL specifics live in `sites/*.json`, plus a handful of comments and examples (list in 8.5).
2. The Jekyll side is **emulated** (LiquidJS 10.30.1, markdown-it, a hand-written page/layout resolver), not real Jekyll. Two behaviours differ from real Jekyll in ways that matter for charts: `group_by` returns `{name, items}` **without `size`** (use `.items.size`), and `divided_by` on integers returns a float (`7 | divided_by: 2` is 3.5 in Studio, 3 in Ruby Liquid). Both verified (section 2.4).
3. **Every write needs a GitHub sign-in with push access** (`api.js:168`), including saving a page locally. Studio has **no offline mode today**, so "Publish off until the user enables it" is **new code** (about 20 lines, section 5.5), not just a setting.
4. Two Studio instances on one Mac clash on the **cookie name** (`site_studio`, cookies ignore ports), the **app-data folder** (token, drafts, signed-out flag) and **ports 4600-4603**.
5. Self-update from the Kwan upstream (`update.js`) works only when the studio folder has its own `.git`; never copy `.git` and delete the feature.
6. Chinese gaps: no CJK fonts anywhere, `<html lang="en">`, **a Chinese page title cannot create a page** (`api.js:40-41` strips to ASCII and the New page dialog sends no slug), Chinese upload filenames all become `file.ext` (`assets.js:12`). IME handling is already correct (`rte.js:231`).
7. The Wix export has no charts and no metrics (A3, section 12). A graph therefore needs sourced numbers (A4) **or** a count derived from the publication list. The derived count needs no extra data and no Studio code (3.5).

---

## 1. Architecture

```
site-studio/
  package.json   type: module, engines node >=20 (needs 20.11+ for import.meta.dirname, config.js:7)
  server/        18 modules, ~2,000 lines          public/   index.html, studio.css, hub.css, logo.svg, js/ (ES modules)
  sites/         1-kwanminlee.json 2-ksl.json 3-hail.json (file-name order = hub order)
  scripts/optimize.js   test/ (unit 3 files, e2e 48 scenarios, helpers)   docs/banner.svg   reference/grapesjs (11 MB, gitignored)
  Start Site Studio.command, start.sh, start.bat, Make Files Smaller.command
```
Source without `node_modules`, `.git`, `reference`: under 1 MB. `node_modules`: 198 MB (lucide-static 73, ffmpeg-static 44, @img/sharp 18, @jspawn 16, grapesjs 12, playwright 19).

### 1.1 Server modules

| File | Lines | Job |
|---|---|---|
| `server/index.js` | 160 | One HTTP server per port on 127.0.0.1: hub (4600; "Which website?" page; sets the session cookie from `?t=`) and one origin per site that serves `/__studio/` UI, `/__studio/api/*`, GrapesJS vendor files, the Lucide icon sprite, and **everything else as the live preview of the site with drafts applied**. Opens the browser. |
| `config.js` | 46 | `loadConfig()` reads `config.json` (or `$SITE_STUDIO_CONFIG`) and `sites/*.json`; resolves each site folder; `appDataDir()`; persisted 32-byte `session-token` (0600). |
| `http.js` | 87 | Host check (127.0.0.1/localhost:port), cookie + `X-Studio` header + Origin check, JSON/body helpers (100 MB), `safeJoin`, range-capable `serveFile`. |
| `api.js` | 201 | All JSON routes (1.2). |
| `site.js` | 234 | `SiteContext`: pages, canvas payload, save with SHA conflict check (atomic write via `.studio-tmp`), drafts in app-data, link anchors, preview, mirror pages. |
| `render.js` | 186 | Jekyll emulation: `_config.yml` (YAML 1.1), `_data`, page list, LiquidJS engine + filters, markdown-it, layout chain. |
| `segment.js`, `canvas-html.js`, `assemble.js` | 220, 205, 190 | Source map: split a page like kramdown does, give every element a source id, rebuild the file reusing original bytes for everything unchanged; `gateErrors` refuses to write editor markup. |
| `yaml-edit.js` | 142 | Format-preserving YAML edits (`setValue`, `replaceSeq`, `deleteKey`), re-parsed to prove the result. |
| `theme.js` | 98 | CSS custom properties from `main.css`, palettes in `_data/theme.yml`, theme-hook check, `FONTS`. |
| `assets.js`, `optimize.js` | 73, 214 | Uploads and listing; sharp (AVIF/JPEG), ffmpeg (H.264), Ghostscript (PDF) with manifest `.studio-optimized.json`. |
| `git.js`, `github.js` | 296, 147 | System-git wrappers (no force push, no `git clean`, `main/master/gh-pages` not deletable); sign-in (device flow, pasted token, existing credentials), permission check, PR, Pages status. |
| `update.js` | 37 | Self-update from the studio's own `origin`. **Delete in the Chen copy.** |
| `templates.js`, `diff.js` | 10, 47 | New-page text; unified diff. |

### 1.2 API surface (`api.js:17-157`)

Under `/__studio/api/` on each site port. Every `POST` also needs push access (`api.js:168`) except `auth/*` (`api.js:160`).
Site: `GET site/info`, `POST site/clone`. Pages: `GET pages|parts|page|anchors`, `POST page/save|draft|chrome|source|render-snippet|discard-draft|diff|create|delete|rename`. Data: `GET data|collections|config-fields|nav`, `POST data/seq|set|delete`, `config-fields`, `nav` (only `_data/**.yml` and `_config.yml`, `api.js:178`). Theme/files: `GET/POST theme`, `GET assets|upload/places|optimize/tools|optimize/status`, `POST upload|optimize/start`. Git: `GET git/status|incoming|branches|log|stash`, `POST git/diff|commit|push|pull|publish|fetch|merge|merge/abort|resolve|revert|discard|show|incoming-diff|branch/create|branch/switch|branch/delete|stash/save|stash/apply|stash/drop`. GitHub: `GET auth/status|github/pages`, `POST auth/device/start|device/poll|token|logout`, `github/pr`. Self-update: `GET/POST studio/update`.

### 1.3 Front end

No framework, no bundler: ES modules from `/__studio/js/app.js`, DOM built with `h()` (`ui.js:2`). GrapesJS canvas with its own panels disabled; ribbon, side panels, dialogs and toasts are custom. Icons: Lucide sprite. Dark mode follows `prefers-color-scheme`. Per-site accent injected by `applyAccent()` (`app.js:53-60`) from the profile.

### 1.4 Dependencies and why

`grapesjs` ^0.23.9 canvas editor; `liquidjs` ^10.30.1 Liquid for layouts, includes, locked blocks, preview; `markdown-it` ^15.0.3 markdown rendering and block splitting; `htmlparser2` ^12 source offsets for byte-exact saves; `entities` ^8.1 entity handling; `yaml` ^2.9.1 YAML 1.1 parse and range edits; `sharp` ^0.35.5 images (optional); `ffmpeg-static` ^5.3.0 video (downloads its binary at install, hence `allowScripts` in `package.json`); `@jspawn/ghostscript-wasm` ^0.0.2 PDF fallback; `lucide-static` ^1.75.0 icon SVGs (73 MB for a few KB used); `playwright` (dev only) e2e. Needs `git` on PATH. macOS first; `.bat`/`.sh` launchers exist.

---

## 2. Site registration, locating the repo, rendering

### 2.1 `sites/*.json`

Files are read in file-name order (`config.js:23`). **Required** (code crashes without): `id`, `name`, `repo`, `folder`, `port`, `nav`, `parts` (array), `theme`, `collections` (array, may be empty), `frontMatter` (array), `uploads`. **Optional**: `domain`, `tagline`, `color`, `accent{light,dark}`, `logo`, `cards[]`, `bullets{class,classes}`, `hero`, `config[]`, `mirrors[]`, `newPage`, `theme.layout[]`, `theme.modes`.

| Key | Meaning |
|---|---|
| `accent {light, dark}` | Sets `--accent`, `--title-bg`, `--accent-soft`, `--accent-hover` for the whole UI (dark values under `prefers-color-scheme: dark`). Re-theming the accent needs no CSS edit. |
| `repo` | `owner/name` for permission checks, clone, PR, Pages status. |
| `folder` | Folder next to the studio, or `"."` = the parent of the studio folder (`path.join` keeps it, `config.js:27`). |
| `nav {file, path[]}` | e.g. `_data/navigation.yml`, `["main"]`; items `{title, url, children[]}`; unknown keys kept. Only one list per site. |
| `parts [{file,label}]` | `_includes/*.html` editable as "Site parts". |
| `theme {css, selectors[], file, layout[], modes}` | `css` plain CSS with the design tokens; `selectors` which top-level rule blocks to read variables from; `file` = `_data/theme.yml`; `layout[]` sliders; `modes` html classes for light/dark. |
| `frontMatter [{key,label,type}]` | Page panel fields; `type` text, `textarea`, `image`, `crop`. |
| `config [{path[],label,type}]` | Fields edited in `_config.yml`; parent maps must exist. |
| `uploads {image,video,file}` | Upload folders. |
| `cards [{id,label,icon,selector,insert}]` | Repeatable items cloned from markup already on the page. |
| `collections [...]` | YAML data lists (3.3): `{id,label,file,title,fields[{key,label,type,required,options}], block, item{selector,title}, kind:"map"}`. Field `type`: text (default), `textarea`, `url`, `image` (asset picker), `multi` (checkboxes from another collection). |
| `bullets {class,classes[]}` | Site bullet classes (`li::before` bullets). |
| `newPage {front, body}` | Template for New page; `{{title}}` replaced. |

### 2.2 How the repo is found
`config.js:19-36`: `sitesDir = cfg.sitesDir || parent of the studio folder`; `root = path.resolve(cfg.sites[id].path || path.join(sitesDir, profile.folder))`. The site "exists" when `<root>/_config.yml` exists (`site.js:26`); otherwise the UI offers to `git clone` it.

### 2.3 Rendering
`loadSite()` runs on **every request** (`render.js:53`): `_config.yml`, all `_data/**` (yml/yaml/json), page list (`.md/.markdown/.html` starting with `---`, minus `isExcluded` paths, `render.js:74`). URL = `front.permalink` or `/<basename>/` (`render.js:98`). Layout chain from `_layouts/<name>.html` (`render.js:166`). In the editor the layout is rendered around a marker, CSS links and `<style>` are copied, **scripts are stripped**, and the editable region replaces the element that held `{{ content }}`. Explore and Preview show the real rendered page with its scripts.

### 2.4 Jekyll feature support (verified in memory, same options as `render.js:127`)

| Feature | Status |
|---|---|
| Layouts, nested layouts, `{{ content }}`, `layout.*` | Works. The page's own front matter must name the layout. |
| `{% include x.html a="b" %}` + `include.a`; **variable file names** (`blocks/{{ b.type }}.html`) | Works (verified: renders). A1's advice to avoid dynamic includes is conservative; not required. |
| `for` with `forloop.parentloop`, `if/unless/case/assign/capture/comment/raw/cycle/tablerow/liquid/render/echo` | Works. |
| Filters: all LiquidJS built-ins including `where`, `where_exp`, `group_by`, `group_by_exp`, `sort`, `sort_natural`, `uniq`, `map`, `date`, `date_to_string`, `jsonify`, `normalize_whitespace`, `number_of_words`, `sample`, `to_integer`, `array_to_sentence_string`, `cgi_escape`, `uri_escape`. Studio overrides `relative_url`, `absolute_url`, `markdownify`, `jsonify`, `slugify`, `xml_escape`, `number_of_words`. | Works. A1 says to avoid `where_exp`, `group_by_exp`, `sort_natural`: **not necessary** (verified `where_exp` gives 2,3). |
| **`group_by` result shape** | Studio: `{name, items}` only. Jekyll: `{name, items, size}`. Use `group.items.size` (works in both). |
| **Integer `divided_by`** | Studio `7 | divided_by: 2` = 3.5; Ruby Liquid = 3. For chart arithmetic divide by a float (`2.0`) and `round`, or the preview and the live site will differ. |
| `slugify` on Chinese | Studio override strips non-ASCII (`render.js:154`); Jekyll keeps Unicode letters (`[[:alnum:]]`). Do not slugify Chinese text in templates. |
| Heading ids for Chinese | Studio `gfmId` keeps `\p{L}\p{M}\p{N}\p{Pc}` (`render.js:15`); kramdown-parser-gfm 1.1.0 keeps `\p{Word}` (`NON_WORD_RE = /[^\p{Word}\- \t]/`, verified in the installed gem). Same result for Chinese headings. |
| Unknown **tags** (`{% seo %}`, `{% feed_meta %}`, `{% highlight %}`, `{% link %}`, `{% post_url %}`, `{% include_relative %}`, `{% include_cached %}`) | Parse error; in a layout or include the page cannot open in Studio. Do not use. |
| Unknown filters (`smartify`, `scssify`, `strip_index`) | Pass the value through silently (preview differs from the live build). |
| `site.data` | yml/yaml/json only (no CSV/TSV). |
| `site.posts`, `site.collections`, `site.categories`, `paginator`, `page.date/excerpt`, `jekyll.*`, `site.github` | Not available. Use `_data` + pages. |
| `_config.yml` `defaults:`, `permalink:` pattern | Ignored. Every page carries its own `layout:` and `permalink:`. |
| `exclude` / `include` | Honoured; `include: [_pages]` is needed. |
| SCSS | Not compiled: ship plain `assets/css/main.css`. |
| Plugins | Not run (they still work on GitHub Pages). |
| Markdown | kramdown-GFM look-alike. Not supported: `{: .class}`, `{::comment}`, `markdown="1"`, footnotes, abbreviations. An **edited** markdown block is saved as HTML. Author pages as HTML sections. |
| Jekyll version | Locally installed `github-pages` 223 pins Jekyll 3.9.0, kramdown 2.3.1 (A1 infers 3.10.x for production: [UNVERIFIED]). Exclude semantics identical on 3.9.0 and 4.4.1 (section 7). |

---

## 3. What is editable, and what each requested item needs

### 3.1 Content-type matrix

| Content | How | Notes |
|---|---|---|
| Page text | Double-click in the canvas; save rebuilds only changed elements, the rest stays byte-identical. | |
| Liquid in pages | Locked blocks / chips; "Edit code". | A `for` loop marks its smallest enclosing element `data-studio-locked`. |
| YAML data lists | Data-list dialog (`panels/data.js`): search, add, duplicate, up/down, delete; `replaceSeq` keeps untouched items exact. Opened from Site -> Site data, Insert -> Add to data, or the locked block on the page (+Add, Edit, Delete buttons from profile `block`/`item`). | File must be a **top-level list of maps**; undeclared fields are kept. |
| `_config.yml` fields | "Profile details" dialog from `config[]`. | |
| Navigation | Menu dialog: label, link (page/section picker), one level of sub-items. | Only `title`/`url` editable (`nav.js:30`). |
| Header/footer/sidebar | "Site parts". | |
| Images | Picker, drag-drop, replace, alt text, caption, gallery, drag-resize, hero banner (`hero_image`, `hero_crop`). Browser downsizes > 2400 px, server converts to AVIF or JPEG. HEIC refused. | |
| Videos | mp4/webm/m4v/mov files; YouTube, LinkedIn, Vimeo, Google Maps, any https iframe. | Bilibili/Youku only as generic iframe. |
| PDFs/documents | pdf, docx, pptx, xlsx, zip, txt, csv to `assets/files`; PDFs recompressed at 72 dpi. | Lossy for papers (risk list). |
| Theme colours, fonts, widths | Design dialogs; only differences stored in `_data/theme.yml`, printed by `_includes/theme-vars.html`. | Needs the theme hook (A1 8.5 item 4). |
| New/rename/delete page | `_pages/<slug>.md` from `newPage`. | Chinese title needs a slug field (3.6). |

### 3.2 Images (today vs new)

Works today with **profile only**: upload (drag-drop or picker, folder choice, search), replace, alt text field for body images, `figure` captions, drag-resize, gallery grid, banner by front matter, `image`-type fields in data forms (people/news/media thumbnails), whole-site "Make files smaller".
Gaps:
- **EXIF/GPS is not guaranteed to be removed.** The optimizer re-encodes with sharp (which drops metadata) but **keeps the original when the new file is not at least 10 % smaller** (`optimize.js`: `best[1].length > before * KEEP` -> `kept`). A browser-side canvas re-encode (`assets.js:8-17`) strips it only for photos over 2400 px. Needed for `rev_IMG_0635.JPG` (camera and lens serial numbers, retouching-app tag, date). A3 (chat 12:45) confirms the risk: 4 of the 9 Wix originals carry GPS tags, `sips` resizing keeps EXIF, and `jpegtran -copy none -optimize -progressive` strips it. **New code, about 10 lines**: when an image is kept, still rewrite it through `sharp(buf).rotate()` without metadata. Recommended as required.
- No crop, rotate or focal-point tool beyond the `hero_crop` presets (`page.js:6`). Crop before upload (A3 section 12 has crop recipes) or new code (cropper dialog, about 150 lines, optional).
- No provenance/licence record per image. Add `credit`, `license`, `source_url` text fields to every image-bearing collection (profile only). Images placed directly in page HTML only have alt/title.
- No thumbnail variants (one file up to 2400 px). Size with CSS, or optional new code (second resized file, about 30 lines).
- `alt` for data-driven images exists only if an `alt` field is declared (profile only).

### 3.3 Publication data, and how kwanminlee builds its publications

**Trace (read-only):**
- `profkwanminlee.github.io/.gitignore` lines 10-12: `assets/*.docx`, `assets/~$*`, `assets/pubs.md`.
- Present locally and untracked: `assets/LeeKwanMin_CV2026_Ex.docx` (119,113 bytes, 2026-11-19, mode 0600) and `assets/pubs.md` (14,963 bytes, 2026-11-22): plain text "Journal Articles" numbered list copied from the CV, still carrying CV markers (`§ ##`, `[Top Tier Publication - (Impact Factor = 4.5; WKWSCI Journal List ...)]`, "(under review)").
- No `scripts/`, no workflow (`.github/workflows` is empty), no publications file in `_data` (only `hero_images.yml`, `linkedin_posts.yml`, `navigation.yml`).
- The live list is `_pages/highly-cited.md`: markdown bullets, own name `**Lee, K. M.**`, journals `*italic*`, `<a href="https://doi.org/..." ...>DOI</a>`. Commit `487ba7b` "Highly Cited: journal articles with DOIs ...". Its CHECKLIST says "assets/pubs.md is empty, so the CV .docx is the source", bold name in 67/67 citations, DOI links on 59 of 61 papers checked against Crossref/doi.org.
- **Conclusion: a manual, one-off CV -> page conversion done by an AI agent. No pipeline exists.** The ignored `.docx`/`pubs.md` are local scratch (the CV contains personal data). Do not copy this approach. After the conversion the list is plain page HTML: Studio edits each citation as text, there is no structured data, no sorting, no search index, no Chinese field.

**Chen Lou:** A3 (section 5) already produced structured YAML for 49 publications (`number, status, authors, venue, raw, doi, link, student_coauthor_marker`, 45 journal + 3 chapters + 1 invited). Use `_data/publications.yml` plus a Liquid loop and register it as a collection.
Works today (profile only): full CRUD in the dialog, search over all fields, reorder, duplicate, bilingual `title_zh`/`venue_zh` fields (just declare them), `url` fields for DOI, `textarea` for abstracts, `multi` for themes, per-item Edit/Delete/+Add on the page.
Gaps (optional new code): (a) **no import** (DOI/BibTeX/CSV/Word): one-time conversion is a script outside Studio; an in-Studio "Add from DOI" via Crossref is about 100 lines (route + dialog), optional; (b) no `file` field type to attach a PDF/preprint to an entry: `data.js:41-46` only has the image picker, add `type:'file'` (about 6 lines using `pickAsset({kind:'file'})`); (c) `year`/`date` are plain text: `type:'date'|'number'` is 3 lines each in `data.js:40`; (d) the dialog has search but no filter by year; order is the file order, sort at render with `| sort: 'year' | reverse`; (e) the author's own name in bold and italic venue come from the template (Liquid `replace` or a flag), not from the data form.

### 3.4 News cuttings
Model as `_data/news.yml` (A3 section 4 proposes `date, title, text, image, url`; media items `date, outlet, title, url`). Add `outlet`, `image`, `alt`, `caption`, `credit`, `title_zh`. Works today with profile only: add/edit/delete/reorder, image picker with AVIF/JPEG optimisation, link-out field for rights-unclear items, thumbnail shown by the Liquid template. Alternative with no data model: KSL-style "cards" (`.news-entry-card`), where "Add item" clones existing markup. Gaps: date is text (optional `date` type), no auto-sort (sort in Liquid), no automatic thumbnails (CSS sizing; optional 30 lines), rights are a field, not enforcement.

### 3.5 Graphs
A3 found **no charts and no metrics** in the Wix export; the only derivable numbers are journal articles per year (2014:1, 2015:1, 2016:2, 2018:2, 2019:9, 2020:5, 2021:5, 2022:10, 2023:5) computed from the lists. Studio has **no chart feature**; options:
1. **Derived chart, no data entry (recommended default):** Liquid over `publications.yml` (`group_by: "year"`, bars as inline SVG or CSS widths). Updates itself when a publication is edited. Studio code: none. Remember `.items.size` and float division (2.4). The canvas shows it as a locked block with computed SVG; it is previewed correctly.
2. **Sourced metrics:** `_data/metrics.yml` rows `{label, value, source_url, retrieved, note}` rendered by Liquid; edited with the generic dialog (profile only). A4 must supply each number with URL and date. Optional `number` field type.
3. A chart exported as an image: editable only as an image.
4. A JS chart library: **not shown in the editing canvas** (scripts are stripped and become "script kept as is" placeholders); only Explore/Preview render it. Avoid.
No new Studio code is needed for 1 and 2.

### 3.6 "Frontend only?" verdict: edits beyond the frontend
None of these change how editing works.

| # | Edit | File:line | Size | Needed? |
|---|---|---|---|---|
| 1 | Chinese fonts in theme dropdown | `server/theme.js:7` | 1 line | Required |
| 2 | Isolation: cookie, app-data dir, hub port | `server/http.js:5`, `server/config.js:10-14,30` | 4 lines | Required |
| 3 | Remove self-update | `server/update.js` (delete), `api.js:10,130-131`, `app.js:81,101-122`, `index.html:37` | -60 lines | Required |
| 4 | Local-only mode ("Publish off") | `api.js:160-168`, `app.js:73,80-82,925-933`, `index.html:31` | about 20 lines | Required (5.5) |
| 5 | Git identity fallback | `git.js:123,216` | 2 lines | Required |
| 6 | Slug field for Chinese page titles | `app.js:694-700` (server already accepts `b.slug`) | 4 lines | Required |
| 7 | Always strip EXIF | `optimize.js` (`best` branch) | about 10 lines | Recommended |
| 8 | `title_zh` input in nav dialog | `nav.js:30` | 3 lines | If the nav is bilingual |
| 9 | `file` / `date` / `number` field types | `data.js:40-46` | about 12 lines | Optional |
| 10 | DOI/BibTeX import, thumbnails, cropper | new | 100 / 30 / 150 lines | Optional |
| 11 | Per-collection singular label | `app.js:268` | 3 lines | Required for Chinese |
| 12 | `googleFontsUrl` weights and default font | `panels/theme.js:116-120` | 5 lines | Required if Google fonts used |

---

## 4. Conventions the site must keep so Studio can edit it
The site-side contract is `01-reference-jekyll-sites.md` section 8.5 (13 items). Additions and corrections from this analysis:
- `_config.yml` must have `exclude: [studio/]` (and `_planning/`), `include: [_pages]`, `url`, `baseurl: ""`.
- Every page: `---` on line 1, explicit `layout`, `permalink`, `title`.
- Layout: `{{ content }}` alone inside one container element; CSS via `<link rel="stylesheet">` (scripts are stripped in the canvas); semantic `<header>`, `<nav>`, `<footer>`, a class containing `hero`; `<html lang="{{ page.lang | default: 'en' }}">`.
- Chinese bullets must be CSS `::before` on a class listed in profile `bullets.class`: Studio recognises that kind (`lists.js` `listKind` = `'class'` when `li::before` has content) and offers it as "Site bullet"; the `<span>` glyph kind only accepts `• · ▪ ◦ ■ ○ ●` (`GLYPH_RE`). Add `content: "字" / ""` so screen readers skip it.
- Theme hook (`_includes/theme-vars.html` verbatim, `{% include theme-vars.html %}` after the stylesheet), tokens as top-level custom properties in `assets/css/main.css`, font tokens named `--font-*`.
- Charts: `group_by` with `.items.size`, float division, no `{% highlight %}`.
- No `{% seo %}`, `feed_meta`, `include_cached`, `include_relative`, `link`, `post_url`.

---

## 5. Git / GitHub: what runs by itself, who is the author

### 5.1 Inventory (searched every caller of `git/push|publish|pull|fetch|branch/delete`)

| Activity | Trigger | Effect |
|---|---|---|
| `git fetch` | Studio open, every 5 min (`app.js:80-82,87-98`), "Check GitHub" | read only; fails silently without `origin` |
| `git pull` (merge, `--autostash`) | automatic only when behind **and** nothing local pending **and** no unsaved edit (`app.js:92-96`); or "Get them now" | read only, fast-forward in the automatic case, no merge commit |
| Studio self-update fetch/merge | boot (`app.js:81`) | in the studio folder; **delete** |
| Draft autosave | every 2.5 s while dirty | writes only to app-data, never to the repo |
| Commit | Publish dialog, Changes tab ("Commit", "Commit & push"), revert, merge, stash | local; message typed by the user (default "Update <page>" / "Update website content") |
| **Push** `HEAD:refs/heads/<branch>` | Publish (`git/publish`), ribbon "Send (push)", Changes -> Push, "Commit & push", "Create pull request" (pushes first), delete remote branch | writes to GitHub; **only on a click** |
| Files Studio writes in the repo | page edits, `_data/*.yml`, `_config.yml` fields, `_data/theme.yml`, uploads, `.studio-optimized.json` (dotfile manifest; already present in the target as `{"version":1,"files":{}}`) | working tree only |

No timer, startup hook or save action ever pushes or commits.

### 5.2 Author and co-author
- `git.js:43-49 identityArgs`: if repo/global `user.name` **and** `user.email` are set they are used; else the signed-in GitHub user (`name`, `<id>+<login>@users.noreply.github.com`, `github.js:15`); else error "Sign in with GitHub first".
- Fallback when neither exists, in `pull()` (`git.js:123`) and `merge()` (`git.js:216`): `Site Studio <site-studio@localhost>`. `revert` and `stash` use `identityArgs` (`git.js:252-256,273-276`).
- No `Co-Authored-By`, no `--author`, no "Generated with" anywhere in `server/` or `public/`. Unit test `logic.test.js:100` asserts commits carry no "claude/anthropic".
- Rule 4 for the Chen copy: set a **repo-local** identity (`git config --local user.name` / `user.email`) to the human the user names (their own, or the professor's GitHub noreply address). Change the two fallbacks to throw. Final scan: `git log --all --format='%an <%ae>%n%cn <%ce>%n%B' | grep -iE 'claude|anthropic|co-authored-by|generated with'` must print nothing. The harness default of a `Co-Authored-By` trailer must not be used in this repo.

### 5.3 Sign-in
Three ways (`github.js`): pasted token (stored through `git credential approve`, `github.js:116`), reuse of existing git credentials (`probe()`, `github.js:46-53`; skipped when `<appData>/signed-out` exists), device flow (needs `githubClientId`; scope `public_repo`, `github.js:93`). **Danger on this Mac:** `probe()` would adopt Manan's Keychain token and sign in as him. Pre-create `signed-out` in the dev data folder. If the signed-in account has no push access the boot flow shows "No permission" and **logs out** (`app.js:146-149`).

### 5.4 Why Publish cannot simply "be off" today
`handleApi` calls `gh.requirePush(repo)` for **every non-GET** (`api.js:168`). Without a token with push access Studio cannot even save a page. `ensureSignedIn()` runs at boot (`app.js:73`).

### 5.5 Design: local-only mode (new, about 20 lines)
`config.json` key `"allowPublish": false` (default **false**). When false:
- `api.js:168` skips `requirePush` for non-git writes (page, data, upload, theme, nav);
- routes `git/push|publish|pull|fetch|branch/delete|github/pr|site/clone` and `auth/*` answer 403 "Publishing is switched off";
- `site/info` returns `allowPublish`; `app.js` skips `ensureSignedIn` (line 73) and `syncCheck` (80-82), hides Publish (`index.html:31`), the Git ribbon tab (`app.js:925-933`), sync banner and the status-bar branch items;
- Save writes files only. The user commits with their own git tool until they flip the flag.
Enabling = set `allowPublish: true`, add `origin`, sign in with the professor's token. This also gives the build team a safe way to test saves.

---

## 6. Isolation checklist for the Chen Lou copy

| # | Requirement | How (exact) | Acceptance check |
|---|---|---|---|
| 1 | Own folder, own code | rsync (7.3) **without** `.git`, `node_modules`, `reference`, `config.json`, `test/e2e`, `CHECKLIST.md`, `docs/banner.svg`, `sites/*.json` | `ls studio/.git` fails |
| 2 | No shared `node_modules` | `cd studio && npm ci --omit=dev`; never symlink or copy `site-studio/node_modules` | `readlink studio/node_modules` empty; `find studio/node_modules -maxdepth 0 -type l` empty |
| 3 | Own ports | default `hubPort` 4610 (`config.js:30`), profile `port` 4611; `index.html:17` hub link to 4610 | `grep -rn '460[0-3]' studio --exclude-dir=node_modules` empty |
| 4 | Own `config.json` | create `studio/config.json` (git-ignored) with `{"hubPort":4610,"openBrowser":true,"allowPublish":false,"githubClientId":""}`; not copied from Kwan | no `githubClientId` of the Kwan OAuth app |
| 5 | `sites/` holds only `1-chenlou.json` | delete the three Kwan profiles (`config.js:23` registers every `*.json`; a stray one would add a Kwan site able to push to a Kwan repo) | `ls studio/sites` shows one file; unit test asserts one profile and `repo` not starting with `profkwanminlee/` |
| 6 | Own cookie, app-data folder, token | `http.js:5` cookie `chenlou_studio`; `config.js:10-14` folder "Chen Lou Studio" / `chenlou-studio`; dev runs use `SITE_STUDIO_DATA` and a pre-created `signed-out` | two studios open at once do not log each other out |
| 7 | Cut the auto-update link to the Kwan upstream | no `.git` copied; delete `server/update.js`, import `api.js:10`, routes `api.js:130-131`, `app.js:81,101-122`, banner `index.html:37`; drop README text about `git pull` | `grep -rIn "profkwanminlee\|kwanminlee\|koreanstudies\|ksl\|hail\|site-studio" studio --exclude-dir=node_modules` shows nothing except allowed comments |
| 8 | Publish off until the user enables it | `allowPublish:false` (5.5); no `origin` remote in the site repo; dev `signed-out` flag | `curl -X POST .../git/publish` returns 403; `git remote -v` empty |
| 9 | Author is the user, never an AI | repo-local `user.name/email`; fallbacks at `git.js:123,216` throw; no trailers | scan command in 5.2 prints nothing |
| 10 | Studio cannot publish itself or touch itself | `studio/` git-ignored (7) so `git add -A` and the optimizer (`git ls-files --exclude-standard`) skip it; Jekyll `exclude: [studio/]` | `git status` shows no `studio/` paths; local `jekyll build` has no `_site/studio` |
| 11 | Nothing of the Kwan studio's data is shared | app-data folder differs; `localStorage` is per origin (port) | `~/Library/Application Support/Site Studio` untouched |

---

## 7. Where `studio/` lives

### 7.1 Evidence
Throwaway site built with Jekyll 3.9.0 (what the `github-pages` gem pins) and 4.4.1, files `studio/README.md`, `studio/server/a.js`, `studio/node_modules/x/b.js`, plus `studio-notes.md`, `studio-notes/n.md`:

| `_config.yml` | `_site` contains |
|---|---|
| nothing | `studio/README.md`, `studio/server/a.js`, **`studio/node_modules/x/b.js`**, and the two `studio-notes` files (default `node_modules` exclude is anchored at the root only) |
| `exclude: [studio]` | only `index.html` (**also drops `studio-notes*`**: prefix match) |
| `exclude: [studio/]` | `index.html`, `studio-notes.md`, `studio-notes/n.md` (**precise**) |
| no exclude + GitHub Pages default plugins (`jekyll-optional-front-matter`, `jekyll-readme-index`, `jekyll-titles-from-headings`) | additionally `studio/index.html` (from `studio/README.md`) and `studio-notes*.html` |

So: `exclude: [studio/]` is required whenever the folder exists, even if it is git-ignored, because Jekyll ignores `.gitignore` (local builds would copy 198 MB). If the folder is **tracked**, GitHub Pages would publish the editor source as static files.

### 7.2 Options

| | (a1) inside, **tracked** | (a2) inside, **git-ignored** | (b) sibling `Documents/chenlou-studio` |
|---|---|---|---|
| Allowed by the locked decision "work only in `profchenlou.github.io`" | yes | yes | **no** (agents cannot create it) |
| Studio source public on GitHub | yes (Pages repo is public) | no | no |
| `git add -A` in Publish includes studio edits | yes | no | no |
| Optimizer touches studio files | only with an extra filter | no (`--exclude-standard`) | no |
| Versioned / backed up | with the site repo | **no** (the folder was reset once) | own repo |
| One clone delivers site + editor | yes | no (separate delivery) | no |
| `folder` in the profile | `"."` | `"."` | `"profchenlou.github.io"` |
| Jekyll `exclude` | required | required (local builds) | not needed |
| "Nothing from the editor ends up in the website repo" (Studio README promise) | broken | kept | kept |

### 7.3 Recommendation: (a2)
Put the copy in `profchenlou.github.io/studio/`, **ignore the whole folder** and exclude it from Jekyll. It is the only option that is both inside the permitted folder and separate from the site repo. The existing `.gitignore` lines become redundant but harmless; add `studio/` and `_planning/` (supervisor P-4). Deliver the studio to the professor as a separate private repo or zip (create a nested `.git` inside `studio/` only when the user asks; the outer repo ignores it; keep `update.js` removed unless that repo is the update source). If the user wants one clone for everything, delete the `studio/` line: nothing else changes. To lift it out later: move the folder next to the site and set `"folder": "profchenlou.github.io"`.
Steps:
```sh
SRC=/Users/manan/Documents/site-studio ; DST=/Users/manan/Documents/profchenlou.github.io/studio
mkdir -p "$DST"
rsync -a --exclude='.git' --exclude='node_modules' --exclude='reference' --exclude='config.json' \
  --exclude='.DS_Store' --exclude='test-results' --exclude='CHECKLIST.md' --exclude='docs/banner.svg' \
  --exclude='sites/*.json' --exclude='test/e2e' "$SRC"/ "$DST"/
mv "$DST/Start Site Studio.command" "$DST/Start Chen Lou Studio.command"   # keep mode 755
rm "$DST/server/update.js"
```
then the edits in section 6 and 3.6, `npm ci --omit=dev`, `_config.yml` `exclude: [studio/, _planning/, README.md]`, `.gitignore` `studio/` and `_planning/`.

### 7.4 `studio/sites/1-chenlou.json` skeleton (fields mirror A3's YAML keys; confirm names with A3/A1 before building)
```json
{
  "id": "chenlou", "name": "Chen Lou", "domain": "profchenlou.github.io", "color": "#b3261e",
  "accent": {"light": "<cinnabar from 05-design-system>", "dark": "<light cinnabar>"},
  "tagline": "Research, publications, teaching and news.",
  "repo": "profchenlou/profchenlou.github.io", "folder": ".", "port": 4611, "logo": "/images/<logo>",
  "nav": {"file": "_data/navigation.yml", "path": ["main"]},
  "parts": [{"file": "_includes/header.html", "label": "Header"}, {"file": "_includes/sidebar.html", "label": "Sidebar"}, {"file": "_includes/footer.html", "label": "Footer"}],
  "theme": {"css": "assets/css/main.css", "selectors": [":root", "html[data-theme=\"night\"]"], "file": "_data/theme.yml",
            "layout": [{"var": "--container-max", "label": "Page width", "min": 900, "max": 1800, "step": 10}]},
  "frontMatter": [{"key": "title", "label": "Page title"}, {"key": "title_zh", "label": "Page title (Chinese)"},
                  {"key": "description", "label": "Search description", "type": "textarea"},
                  {"key": "hero_image", "label": "Banner image", "type": "image"}, {"key": "hero_crop", "label": "Banner focus", "type": "crop"}],
  "uploads": {"image": "images", "video": "videos", "file": "assets/files"},
  "bullets": {"class": "<site bullet class>", "classes": ["<site bullet class>"]},
  "cards": [{"id": "news", "label": "News item", "icon": "newspaper", "selector": ".<news card class>", "insert": "first"}],
  "collections": [
    {"id": "publications", "label": "Publications", "file": "_data/publications.yml", "title": "title",
     "fields": [{"key": "title", "label": "Title", "required": true}, {"key": "title_zh", "label": "Title (Chinese)"}, {"key": "authors", "label": "Authors"},
                {"key": "venue", "label": "Journal / venue"}, {"key": "year", "label": "Year"}, {"key": "status", "label": "Status"},
                {"key": "doi", "label": "DOI link", "type": "url"}, {"key": "abstract", "label": "Abstract", "type": "textarea"}],
     "block": ".publication-list", "item": {"selector": ".publication-list > li", "title": ".pub-title"}},
    {"id": "news", "label": "News", "file": "_data/news.yml", "title": "title",
     "fields": [{"key": "date", "label": "Date"}, {"key": "title", "label": "Title", "required": true}, {"key": "outlet", "label": "Outlet"},
                {"key": "url", "label": "Link", "type": "url"}, {"key": "image", "label": "Image", "type": "image"}, {"key": "alt", "label": "Image description"},
                {"key": "caption", "label": "Caption"}, {"key": "credit", "label": "Image credit / licence"}]},
    {"id": "metrics", "label": "Numbers for charts", "file": "_data/metrics.yml", "title": "label",
     "fields": [{"key": "label", "label": "Label", "required": true}, {"key": "value", "label": "Value"}, {"key": "source_url", "label": "Source link", "type": "url"}, {"key": "retrieved", "label": "Date retrieved"}]}
  ],
  "config": [{"path": ["author", "name"], "label": "Name"}, {"path": ["author", "email"], "label": "Email"}, {"path": ["author", "avatar"], "label": "Photo", "type": "image"}],
  "newPage": {"front": {"layout": "page", "description": ""}, "body": "<section class=\"section\">\n  <h2>{{title}}</h2>\n  <p>Write your text here.</p>\n</section>\n"}
}
```

---

## 8. Frontend redesign scope

### 8.1 Files

| File | Lines | UI it holds |
|---|---|---|
| `public/index.html` | 88 | Shell: title bar (brand SVG + "Site Studio", site link to the hub **hard-coded `http://127.0.0.1:4600/`** at line 17, page switcher, branch warning, save state, panel toggles, Explore/Preview/Save/Publish, account), ribbon, two banners (`#studio-update`, `#sync-banner`), left side (Pages/Insert/Layers), canvas + busy overlay, right side (Selected/Style/Page), status bar. `<html lang="en">`. |
| `public/studio.css` | 426 | All styling: tokens `:root` lines 2-26, dark block 27-34, title bar, ribbon, panes, forms, dialogs, menus, toasts, panels, GrapesJS recolour overrides, responsive rules. |
| `public/hub.css` | 36 | Hub page, own token set. |
| `public/logo.svg` | 8 | Favicon/brand mark (`#18181b` square, white line icon, `#e0dcc7` pen). |
| `public/js/app.js` | 985 | Boot, layout toggles, bars, sign-in gate, page list, selection panel, save/draft/publish, Explore, devices, **ribbon definition lines 842-945**. 291 strings. |
| `js/ribbon.js` 98, `ui.js` 137, `editor.js` 210, `blocks.js` 112, `structure.js` 170, `lists.js` 440, `rte.js` 281, `embeds.js` 61, `serialize.js` 103, `api.js` 29, `types/index.js` 118 | | Ribbon renderer + colour swatches (lines 5-6); helpers, dialogs, toasts; GrapesJS init, `DEVICES`, `NAMES`, `CANVAS_CSS` (hard-coded blue/indigo, lines 23-43), `STYLE_SECTORS`; insertable blocks; page structure helpers; list logic; formatting; embeds; save tree; fetch wrapper; component types. |
| `js/panels/` assets 178, auth 60, data 133, dialogs 62, git 202, nav 63, page 42, theme 159 | | File picker/Add files/optimizer, GitHub sign-in, data-list editor, link/embed/code dialogs, Git panel + Publish dialog, navigation editor, page settings, theme + layout editors. |
| `server/index.js:48-73` | | Hub page HTML rendered on the server. |

### 8.2 Strings
Exact list: `02-site-studio-strings.md`. Summary: 739 entries in `public/js` (app.js 291, git.js 141, assets.js 46, theme.js 37, structure.js 32, editor.js 30, data.js 26, auth.js 24, dialogs.js 24, blocks.js 23, nav.js 18, other 47), 39 in `index.html`, about 75 server messages, 15 hub strings, about 100 GrapesJS keys, about 30 profile labels. Roughly 20 entries are **page content placeholders** that must not follow the UI language.

### 8.3 i18n plan: EN + 简体中文, editor behaviour unchanged
1. `public/js/i18n.js`: `LANG` from `localStorage 'studio.lang'`, else profile `uiLang`, else browser; `t(en, vars)` looks up the English source string in `public/js/i18n/zh.js` and falls back to English; `{name}` interpolation; node-aware variant `tn()` for sentences around an element (`auth.js:19,53`, `git.js:31-33`). Missing keys `console.warn` in dev; `npm run i18n:check` lists visible strings not wrapped in `t()`.
2. **Wrap literals at the call site**, file by file (explicit, searchable, cannot translate user data). Helpers that only ever receive labels translate internally: `ui.js` (`OK`, `Cancel`, `Close`, "is required", `timeAgo`), `menu` item labels, `Ribbon` labels/hints/titles, `renderBlocks` labels, `toast` of fixed messages.
3. **Do not translate generically inside `h()`**: it also receives user text (`h('textarea', {}, value)`, code dialog HTML, the default commit message "Update website content" at `git.js:25`, `app.js:733`). A generic sink would translate or commit translated text.
4. `index.html`: `data-i18n`, `data-i18n-title`, `data-i18n-placeholder`, `data-i18n-aria-label`; one `applyStatic()` at boot; `<html lang>` set to `zh-Hans`.
5. **Toggle**: "EN | 中文" in the title bar; stores `studio.lang`, flushes the draft and reloads (drafts survive reloads, `beforeunload` at `app.js:467`). No live re-render.
6. Server: `ApiError` messages through `t()` (`api.js:5`, exact keys, a few regex patterns for messages with paths); hub page 15-key dictionary chosen by profile `uiLang`/cookie; git's own output stays English.
7. GrapesJS: `grapesjs.init({ i18n: { locale, messages: { zh: {...} } } })` at `editor.js:60` (no `zh` locale ships; start from `ko.mjs`); also translate `NAMES`, `DEVICES`, `STYLE_SECTORS`, block categories.
8. Profile labels through `t()` (the Chen list is small); `app.js:268` plural hack replaced by an optional `singular` per collection.
9. Content vs UI: strings inserted into pages (`blocks.js`, `structure.js:142-146`, `PLACEHOLDER`, `newPage.body`) follow a profile `contentLang` (default English), not the UI language.
10. Locale: `timeAgo` and date formatting use `zh-CN` when `LANG=zh`.
11. Tests run with `studio.lang=en` forced; default for Chen is `zh` with the toggle.
Effort: 1 day wiring and wrapping, 1-1.5 days dictionary, 0.5 day native review. Rejected for production: a MutationObserver that rewrites DOM text (breaks the block lookup by label at `app.js:499`, flickers on ribbon `update()`, mistranslates user data, breaks English test selectors).

### 8.4 Chinese-friendly checklist
- Fonts: `studio.css:24` and `hub.css:4` add `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Noto Sans SC"`, drop `"Apple SD Gothic Neo"`; base 14 px and `line-height: 1.5` under `html:lang(zh)`. Ribbon `FONTS` (`app.js:22`): replace the Korean entry with 宋体/Songti SC, 黑体/PingFang SC, 楷体/Kaiti SC, Noto Sans SC, Noto Serif SC. Theme `FONTS` (`theme.js:7`): replace Noto Sans/Serif KR, Nanum Myeongjo, Gowun Batang with Noto Sans SC, Noto Serif SC.
- **Verify** `googleFontsUrl()` (`panels/theme.js:116-120`) hard-codes `:wght@400;500;600;700` for every family and skips `Plus Jakarta Sans` (assumes it is already loaded). Single-weight families probably make the whole CSS request fail [UNVERIFIED]. Use variable fonts only, and prefer a system CJK stack or self-hosted subsets (Google Fonts is slow or blocked in mainland China; supervisor G-6). The URL validator at `theme.js:72` only allows `fonts.googleapis.com`, so self-hosting means setting `font-family` tokens, not `font_url`.
- IME: safe. `rte.js:231` returns on `isComposing`/`keyCode 229`; text inputs use `oninput`; filters use `includes`; U+3000 and Hanzi pass `encodeText` untouched (only U+00A0 becomes `&nbsp;`). Add a manual Pinyin test: paragraph, list item, heading, nav label, data form, page filter, commit message, paste from WeChat/Word.
- New page with a Chinese title fails (`api.js:40-41`): add the slug field (3.6 #6). Chinese upload names become `file.ext` (`assets.js:12`): keep, or fall back to `upload-<date>-<n>`.
- Ribbon labels wrap per character at `.rbtn.lg .rtxt` (max 72 px): check at 1280 and 1440 px.

### 8.5 Branding locations
"Site Studio": `index.html:6,15`, `app.js:65`, `server/index.js:61,63`, `package.json`, `config.js:12-14`, `github.js:28`, `git.js:123,216,274`, `auth.js:5`, launchers, README. Logo: `public/logo.svg`, inline copies at `index.html:15` and `server/index.js:63`. Kwan/KSL specifics to remove: Korean fonts (`theme.js:7`, `app.js:22`, `studio.css:24`), example "Add KABS event photo" (`git.js:98`), "Engaging Korea Volume 5" comment (`assets.js:80`), "KSL" comments, `index.html:17` hub URL.

### 8.6 Re-theming: CSS variables and motifs (design direction of 2026-12-03)
Variables: `studio.css:2-26` `--accent --accent-hover --accent-soft --title-bg --title-fg --bg --surface --surface-2 --field --border --border-strong --text --muted --hover --pressed --danger --ok --warn --canvas --shadow --radius --font`, plus `--on-accent`; dark block `studio.css:27-34` under `prefers-color-scheme`. `data-theme="light"` is never set by code, so day/night follows the OS; for a manual switch add `:root[data-theme="dark"]` (duplicate the dark block) and a title-bar toggle. Hub: `hub.css:1-2`.
Role mapping (hex values come from `05-design-system.md`, not invented here): `--accent`/`--title-bg` cinnabar; hover deeper vermilion; `--warn`/dirty dot gold; `--ok` bamboo green; `--muted` tea brown; `--text` ink black; `--bg` warm paper; imperial yellow and orange for highlights (`.banner`, `.add-row.ask`). Check WCAG AA of each token in day and night (supervisor G-7).
**Hard-coded colours to turn into tokens:** `studio.css` `#ffd76a` (dirty dot, branch warning), `#e3a600` (draft dot), `#f5a524` (publish dot), `.banner` amber set and its dark twin, `#c19c00`, `#e8f1fb`; `editor.js:23-43` `CANVAS_CSS` (`#0f6cbd`, `#115ea3`, `#c42b1c`, `#6366f1`, `#0e7490`, matching rgba); `ribbon.js:5-6,58,73` swatches and default `#a62b2b` (replace with the Chinese palette).
Motifs, CSS only, in the Studio chrome and never inside the canvas or page content: **crenellation (Great Wall battlements)** as the title-bar bottom edge and dialog header rule, e.g. `.titlebar{position:relative}` `.titlebar::after{content:"";position:absolute;left:0;right:0;bottom:-8px;height:8px;background:linear-gradient(90deg,var(--title-bg) 0 8px,transparent 8px 16px) 0 0/16px 8px repeat-x}`; **gate tower** in the logo mark (`logo.svg`, `index.html:15`, `server/index.js:63`); **Chinese characters as bullets** for Studio lists (`.page-list`, `.pane-label`) via `::before { content: "字" / "" }` (empty alt keeps screen readers quiet), characters and meanings sourced by A5. Keep `prefers-reduced-motion` respected (no animation is added).

---

## 9. Risks

| # | Risk | Mitigation |
|---|---|---|
| 1 | Two studios on one Mac clash (cookie, data folder, ports) | Section 6 rows 3, 6 |
| 2 | Studio signs in as Manan through the Keychain probe | `signed-out` flag, `allowPublish:false`, no `origin` |
| 3 | Self-update would pull Kwan's studio | Delete the feature; no `.git` copied |
| 4 | No offline mode: every save needs a push-capable token | Local-only mode (5.5) |
| 5 | Unsupported Liquid tag in a layout makes pages fail to open | Unit test rendering every layout/include/page with `render.js` |
| 6 | Preview differs from the live build (`group_by` size, integer `divided_by`, `slugify` on CJK, unknown filters) | Section 2.4; run a real Jekyll build before delivery |
| 7 | Editing a markdown block turns it into HTML | Author pages as HTML sections |
| 8 | Chinese page title cannot create a page; Chinese upload names collapse | Slug field; naming fallback |
| 9 | EXIF/GPS survives when the optimizer keeps the original | Always strip (3.2) |
| 10 | PDFs (papers) recompressed to 72 dpi on upload and by "Make files smaller" (`api.js:104`) | Skip PDFs in the optimizer for Chen (one condition) |
| 11 | AVIF uploads may not show in old WeChat/Android browsers | `avif=false` for the Chen profile if needed |
| 12 | HEIC rejected | Export JPEG; sharp prebuilds cannot read HEIC |
| 13 | `googleFontsUrl` weights/default font; Google Fonts blocked in China | Variable CJK fonts, system stack |
| 14 | If `studio/` is not ignored: public editor source, `git add -A` noise, Pages publishes it | Section 7 |
| 15 | Studio folder not backed up (repo was reset once) | Separate private repo or an approved backup location (open question) |
| 16 | `.studio-optimized.json` and `.jekyll-cache/` already exist in the target | Dotfiles; Jekyll ignores them; keep `.jekyll-cache/` in `.gitignore` |
| 17 | The target folder has no `.git` | `git status`, optimizer (`git ls-files`) and Publish need a repo: user decision (supervisor P-2) before Phase 5 |
| 18 | Node < 20.11 or missing git; ffmpeg/sharp need network at install and platform binaries | Launcher checks; `npm ci --omit=dev` on her machine |
| 19 | Default branch other than `main` breaks live-site warnings and PR base (`app.js:382`, `github.js:129`) | Use `main` |

---

## 10. Task list for "Chen Lou Studio"

**Phase A - copy and isolate (0.5 day).** rsync (7.3); delete update feature; isolation edits (section 6 rows 2-7); `studio/sites/1-chenlou.json`; `.gitignore` and `exclude`; `npm ci --omit=dev`; open the hub on the new site.
**Phase B - local-only mode (0.5 day).** `allowPublish` (5.5), identity fallbacks (5.2), unit tests for 403 on git routes and for the one-profile rule.
**Phase C - data model with the site team (0.5 day).** Register publications, news, media, students, courses, grants, metrics collections to match A3's keys; Liquid loops with unique wrapper classes; verify the +Add/Edit/Delete buttons appear.
**Phase D - tests (0.5 day).** Re-point `test/helpers/sites.js` (`../../..` is the repo root when `studio/` is inside; it reads root pages and `_pages`), rewrite `yaml-edit.test.js:9-10,47,55` to fixtures (`test/fixtures/publications.yml` exists), add a test that renders every page/layout/include, add i18n key coverage; drop e2e (hard-wired to the three Kwan sites). `npm test` is safe (temp dirs).
**Phase E - Chinese and CJK (2 days).** i18n (8.3), GrapesJS messages, fonts (8.4), slug field, EXIF strip, `singular` labels, optional field types, native review, Pinyin test, screenshots at 1280/1440/1920.
**Phase F - visual redesign (1.5-2 days).** Tokens, hard-coded colours, logo, crenellation/gate/character motifs, hub page (single-site redirect), day/night.
**Phase G - verify (0.5 day).** Round-trip every `_data` file and page through Studio; local `jekyll build` with the `github-pages` gem; scroll test; read-only check script; the author scan in 5.2; run Studio on a clean unpack with `allowPublish:false` and confirm Publish is gone.

---

## 11. Open questions for the user
1. Who is the commit author name/email for this repo (the user's own, or the professor's GitHub noreply)?
2. Studio delivery: separate private repo, zip, or tracked in the site repo after all (delete one `.gitignore` line)? The approved backup (`chenlou-site/_planning-backup/`) covers `_planning/` only; the git-ignored `studio/` folder has no backup yet.
3. Answered by the user (chat 12:00): repo `profchenlou/profchenlou.github.io` exists, empty, branch `main`; it goes into `repo` in the profile. Still open: when the local `.git` is created (supervisor P-2); it must exist before Phase 5 because `git status`, the optimizer (`git ls-files`) and Publish need it.
4. Bilingual model: curated `*_zh` fields (works with the generic dialog) or parallel `/zh/` pages (needs the nav dialog change)? Chinese UI default or follow browser language?
5. Keep PDF recompression and AVIF for her uploads, or switch to conservative defaults?
6. Studio dark mode: follow the OS (today) or add a manual day/night switch like the site?

## Appendix - `ksl-archive/editing-tools` (history only, not reused)
`visual-editor.html/.css/.js` (58 KB / 50 KB / 124 KB) was an editor injected into the **live** Jekyll site (floating launcher, Word-style ribbon, device canvas, heritage motif blocks) talking to a local bridge `tools/editor-service.js` on `127.0.0.1:4005` (CORS `*`, runs `git` in the repo). `admin/config.yml` configured a Sveltia/Decap CMS (GitHub backend `profkwanminlee/ksl`). `builder.html` + `builder-demo.md` is a `sections:` front-matter block builder (`include blocks/{{ block.type }}.html`). Lessons that shaped Site Studio: editing inside the production page pollutes the site and needs an open git bridge; a front-matter block builder pushes authors away from normal text. Studio keeps the site clean, binds to loopback with a token and round-trips ordinary HTML/markdown byte-exactly. Nothing from the archive belongs in Chen's site or studio.

## Not verified
A live run of Studio; a real `github-pages` production build (only Jekyll 3.9.0/4.4.1 builds of a toy site); Google Fonts weights for single-weight families; which GrapesJS select-option labels read from i18n; browser handling of newlines between Hanzi; production `github-pages` version (local gem 223 = Jekyll 3.9.0).
