# 01 - Reference sites analysis (Agent A1)

Rewritten 2026-12-03 after the repo folder reset. Design direction applied (from `AGENT-CHAT.md`, 2026-12-03): **look = KSL, structure = kwanminlee + wenjunzhu, Chinese colours and motifs**.

Sites analysed (read-only):
- `profkwanminlee.github.io` = **KML** (Jekyll, professor site, closest on structure).
- `koreanstudieslab` = **KSL** (Jekyll, lab site, closest on look).
- `hail` = **HAIL** (Jekyll, lab site, leanest).
- `wenjunzhu` = **WZ**. NOT a Jekyll repo: it is a folder of saved **Quarto** (Bootstrap 5) HTML pages plus their `_files` dirs. Used for page structure only (section 2.5).

Studio files read for context only: `site-studio/sites/{1-kwanminlee,2-ksl,3-hail}.json`, `server/{theme,optimize,render}.js`, `public/js/panels/theme.js`.
All line refs are `file:line` inside the named site (checked against the files on 2026-12-02/03).

---------------------------------------------------------------------

## 0. Key findings (read this first)

1. KML, KSL and HAIL are **plain GitHub Pages "deploy from branch" sites**: no Gemfile, no `remote_theme`, no `plugins:`, no `.github/workflows` (KML has an empty `.github/workflows/` dir). Layouts, CSS and JS are 100% hand-written. The `github-pages` gem (223) pins **Jekyll 3.9.0** (kramdown + GFM). Do not use Jekyll 4-only features.
2. **Only KML has dark/light toggle and the sidebar profile card.** KSL/HAIL have the better navbar (dropdown submenus + mobile accordion) and a front-matter-driven hero (`hero_image`, `hero_crop`, `hero_subtitle`). WZ has a persistent left profile column and a quiet title band on every page.
3. **Site search: none in KML/KSL/HAIL** (WZ has Quarto's fuse.js autocomplete overlay). **Translation button: none anywhere**; WZ solves bilingual with a parallel `/zh/` page set and a "中文" nav link. **Analytics: none. `prefers-color-scheme`: not used anywhere** (KML hard-defaults to dark).
4. **Every reference navbar is `position: fixed`** (KML `main.css:282-284`, KSL `main.css:195-196`, HAIL `main.css:139-140`, WZ Quarto `fixed-top headroom`). The new site's navbar must **never be sticky** (locked decision), so all the compensating offsets must go (list in 8.1a).
5. **KSL Korean motif system is mostly gone.** What survives: a 48 px red title underline include, an inline-SVG lattice `<pattern>` in hero banners (hard-coded colours), a 3 px gradient footer rule, CSS `::before` round bullets coloured by a token, Korean fonts. A 330-line `korean-motifs-library.html` (13 inline-SVG motifs, token fills with fallbacks) lives only in git (`7674e79`..`88a088a^`), was **never included by any page**, and was deleted in `88a088a`. The reusable idea is the mechanism (SVG/CSS painted from CSS variables, applied in layout), not the art.
6. **Site Studio couples to a site through conventions** (section 8.5): nav schema, `theme-vars.html` + `_data/theme.yml`, CSS custom properties in named top-level selectors, front-matter keys, class names for cards/bullets, include names for header/footer/sidebar, `_pages/` + `include: [_pages]`, upload folders, liquidjs-safe Liquid.
7. Bugs/traps to avoid: KSL `hero_crop` front matter is overridden by `object-position ... !important` (`koreanstudieslab/assets/css/main.css:662`); KSL layouts include non-existent `blocks/*.html`; KML/HAIL have no `--font*` variable so Studio's font picker cannot change their fonts; HAIL loads fonts/icons twice; heavy inline styles (KSL 162).

---------------------------------------------------------------------

## 1. Framework and build

| | KML | KSL | HAIL |
|---|---|---|---|
| Theme / Gemfile | none / none | none / none (`exclude` lists Gemfile but none exists) | none / none |
| Markdown | `markdown: kramdown`, `highlighter: rouge` | `kramdown.input: GFM`, `hard_wrap: false`, `syntax_highlighter: rouge` | `markdown: kramdown`, `highlighter: rouge` |
| `permalink` | `/:title/` | `/:title/` | `pretty` |
| `include:` | `_pages` | `_pages` | `_pages` |
| `exclude:` | `assets/*.docx`, `assets/~$*`, `assets/pubs.md` | Gemfile*, README.md, vendor, caches, `Copy of *.pdf`, `ksl_spec_full.txt` | none |
| `defaults:` | none (each page sets `layout: default`) | none (each page sets `layout: page`/`home`) | `scope.path "" -> layout: default` |
| `collections:` / `plugins:` | none / none (sitemap hand-rolled) | none / none | none / none |
| Workflows | none | none | none |
| Domain (CNAME) | `kwanminlee.com` | `ksl.kwanminlee.com` | `hail.kwanminlee.com` |
| Remote | `profkwanminlee/profkwanminlee.github.io` | `profkwanminlee/ksl` | `profkwanminlee/hail` |
| Git history | 3 commits | 9 commits | 3 commits |

Shared boilerplate, identical in all three (copy as-is):
- `sitemap.xml` (387 B), `layout: null`, loops `site.pages`, skips `sitemap:false`, `noindex`, `canonical_url`, and any url containing `.` (this also drops `/404.html`):
  ```liquid
  {% for p in site.pages %}{% unless p.sitemap == false or p.noindex or p.canonical_url or p.url contains '.' %}  <url><loc>{{ p.url | absolute_url }}</loc><lastmod>{{ site.time | date: "%Y-%m-%d" }}</lastmod></url>
  {% endunless %}{% endfor %}
  ```
- `robots.txt`: `User-agent: * / Allow: / / Sitemap: https://<domain>/sitemap.xml`.
- `404`: `_pages/404.md` with `permalink: /404.html`, centred inline-styled message (HAIL adds `hero: false`).
- `_config.yml` carries `google_site_verification: ""` and `bing_site_verification: ""`; layouts print the meta tags only if non-blank.
- `.gitignore`: `_site/ .sass-cache/ .jekyll-cache/ .jekyll-metadata .DS_Store .claude/ *.studio-tmp node_modules/` (the new repo's `.gitignore` has these plus only `studio/node_modules/`, `studio/config.json`, `studio/test-results/` and `studio/.DS_Store`; **`studio/` as a whole is NOT ignored yet**: the plan is to ignore the whole `studio/` folder and set `exclude: [studio/]` in `_config.yml`).
- `CNAME`: one line, no trailing newline.
- Favicons: KML `images/favicon.ico` (`_layouts/default.html:33`); KSL root `favicon.ico` + `images/ntu.png` as PNG icons (`_includes/meta.html:32-35`); HAIL root `favicon.ico` + `images/favicon-16x16.png`, `-32x32.png`, `apple-touch-icon.png` (`_layouts/default.html:36-40`).
- Cache-busting: CSS/JS linked as `main.css?v={{ site.time | date: '%s' }}`. Every head also has `<meta http-equiv="Cache-Control|Pragma|Expires">` (ignored by browsers; drop it).

### `.studio-optimized.json`
Written by **Site Studio's optimizer** (`site-studio/server/optimize.js:1-20`); a dotfile so Jekyll never publishes it. Format:
```json
{ "version": 1, "files": { "images/hero/home.jpg": "<sha256 of the file as last checked>", ... } }
```
Meaning: "already checked/shrunk, do not re-encode" (also across machines). Rules (`optimize.js` header + `referenceIndex`): jpg/jpeg/png -> AVIF or JPEG, whichever is smaller, only if >=10% saving, max side 2400 px; mp4 -> H.264 1920 px fast-start; PDFs -> photos downsampled to 72 dpi. **Where an image is referenced decides its format**: mentioned in YAML/front matter ("data") -> may become JPEG, never AVIF (social previews); mentioned in `_layouts/*` or files matching `(head|meta|seo)*.html` -> format and name untouched; anywhere else (page bodies, `masthead.html`, `footer.html`) -> may become `.avif` and the references are rewritten. Evidence: HAIL masthead logos are `.avif`; KSL hero images (front matter) stay `.jpg`. The new repo already contains `{"version":1,"files":{}}`.

---------------------------------------------------------------------

## 2. Structure per site

### 2.1 KML (closest on page structure: professor site)

```
_config.yml           1.0 KB  site + author: map (name, korean_name, title, employer, email, googlescholar, orcid, linkedin, ntu_profile, avatar)
index.md              2.9 KB  layout: default, permalink: /, slug: home (bio paragraphs as raw <p>)
_layouts/default.html 4.4 KB  the ONLY layout: head+SEO+JSON-LD, masthead, hero, sidebar, article, footer, floating buttons
_includes/            masthead.html footer.html sidebar.html theme-toggle.html(theme + back-to-top buttons) theme-vars.html
_data/                navigation.yml hero_images.yml linkedin_posts.yml(unused)
_pages/               appointments awards deep-thought-innovation highly-cited(22 KB) keynotes labs patents press services 404
assets/css/main.css   28.7 KB (1280 lines, single file)   assets/js/app.js 6.4 KB
assets/               LeeKwanMin_CV2026_Ex.docx (excluded), pubs.md (excluded source text)
images/               favicon.ico, profkwanportrait.jpeg (18 KB), banner png (668 KB), img2.webp (unused)
```
Every page's front matter: `layout, title, permalink, slug` (`slug` is the key into `_data/hero_images.yml`).
```yaml
# _data/navigation.yml                      # _data/hero_images.yml (slug -> file in /images/)
main:                                       home: "kwan-min-lee-ntu-academic-banner.png"
  - title: "Appointments"                   awards: "kwan-min-lee-ntu-academic-banner.png"
    url: "/appointments/"
    slug: "appointments"
```
`_config.yml` `author:` is read by `_includes/sidebar.html` and the JSON-LD (`_layouts/default.html:30-32`). Studio's "site details" form edits these exact paths (`sites/1-kwanminlee.json` `config[]`: `author.name|korean_name|title|employer|email|avatar|googlescholar|orcid|linkedin|ntu_profile`).
Page body shape (`_pages/awards.md`): `<h1 class="page__title">Awards</h1>` then plain Markdown (`##` headings, `*` bullets, nested bullets).

### 2.2 KSL (closest on look: richest CSS)

```
_config.yml  (no index.md; home is _pages/home.md with permalink: /)
_layouts/default.html (1.1 KB shell) home.html page.html
_includes/header.html(navbar+mobile overlay) hero-banner.html home-hero.html meta.html(head/SEO) footer.html korean-title-underline.html theme-vars.html
_data/navigation.yml theme.yml director.yml(unused)
_pages/ about association contact home links news(duplicate of programs-events) people programs-events publications research 404
assets/css/main.css 35.6 KB (1587 lines)  assets/js/main.js 6.2 KB  assets/ebooks/*.pdf (4 files, 9-21 MB each, 66 MB total)
images/hero/<page>.jpg  images/people/<name>.avif  images/events/*.avif  images/ksl-logo.png ntu-logo.png ntu.png kwanminlee.jpg
videos/KFpresidentVisit.mp4 (7.6 MB)   README.md (stale)
```
Front matter keys: `layout (page|home), title, permalink, hero_image, hero_crop, hero_tag, hero_subtitle, description` (+ `sitemap:false, noindex:true, canonical_url` on the `/news/` mirror). Layout logic: `_layouts/page.html:7` `{% unless page.hero == false %}{% include hero-banner.html %}{% endunless %}`; `hero-banner.html:3-12` reads `page.title`, `page.hero_subtitle | default: page.description`, `page.hero_image | default: '/images/hero/home.jpg'`, `page.hero_crop | default: 'center 32%'`.
```yaml
# _data/navigation.yml (children one level only; anchors allowed)
main:
  - title: "Research"
    url: "/research/"
    children:
      - { title: "Computational Korean Studies", url: "/research/#computational-korean-studies" }
# _data/theme.yml (written by Site Studio)
active_palette: dancheong     # no `palettes:` key -> theme-vars.html prints nothing (no-op)
base_font_size: 16px
```
Image folders: `images/hero/<page>.jpg`, `images/people/<name>.avif`, `images/events/<slug>.avif`; logos at `images/` root.

### 2.3 HAIL (leanest)

```
_config.yml (+ lab: map, defaults)   index.md (layout default, is_home: true)
_layouts/default.html 5.9 KB (head + inline hero + main + footer + jump-to-top + JS)
_includes/masthead.html footer.html theme-vars.html
_data/navigation.yml projects.yml alumni.yml
_pages/ about contact events people publications research 404
assets/css/main.css 27.8 KB   assets/js/main.js 3.2 KB
images/hero/*.jpg (7 files, names with SPACES and an en dash)   images/people/*.{avif,jpg}   logos .avif   favicons
```
```yaml
# _data/projects.yml (_pages/research.md:57)        # _data/alumni.yml (_pages/people.md:144)
- id: '01'                                           - name: "Dr. Kyung-Won Cho"
  title: LLM-Driven Inclusive UX Design ...            role: "Postdoctoral Fellow & Research Associate"
  description: Although several everyday ...           image: "/images/people/drkyungwoncho.jpg"
  members: Kwan M. Lee · Tang Kaiyuan · ...
```
Front matter: `layout, title, permalink, hero_title, hero_subtitle, hero_image, hero_crop, description, is_home, hero: false`.

### 2.4 CSS/JS architecture (KML/KSL/HAIL)
- One monolithic `main.css`, one small JS file, no build step, no preprocessor, no bundler. Tokens are CSS custom properties at the top (KML 125 vars, KSL ~38, HAIL ~37).
- KML tokens: `main.css:5-82` (`:root, html.dark-mode`), `:84-153` (`html.light-mode`); layout vars `--masthead-height`, `--max-width`, `--sidebar-width` (`:79-81`).
- KSL tokens `main.css:12-78` (`--color-*`, `--font-family`, `--font-kr`, `--container-max`, `--header-height`); sections commented 1-9 (tokens, reset, header, hero, heritage details, sections, page content, footer, responsive).
- HAIL tokens `main.css:7-54` (`--ntu-red`, `--ntu-navy`, `--bg-*`, `--text-*`, `--navbar-height`, `--max-width`).
- Breakpoints: 980 px (nav collapses: KML `main.css:855`, KSL `main.js:98`, HAIL `main.js:44`), 768 px (floating buttons shrink), 640 px.
- Studio edits only variables in the selectors listed in the profile (`theme.selectors`): KML `[":root, html.dark-mode", "html.light-mode"]`, KSL/HAIL `[":root"]`.

### 2.5 WZ (saved Quarto pages; structure reference only)
Not Jekyll: Quarto + Bootstrap 5 + bootstrap-icons, custom CSS (`site.css`, `shared-profile.css`, `title-bands.css`, `news-cards.css`, `paper-layout.css`, `research.css`, `chinese-light.css`), `fuse.js` search, `headroom.js`. Only HTML/CSS are saved (no source `.qmd`), so there is nothing to copy 1:1; copy the *layout rules*.
- **Nav (7 items + language)**: Home, CV, Publications, Working Papers, Research, Teaching, Miscellaneous, `中文`. Brand = school logo + name (`navbar-brand-container`). Search = Quarto detached autocomplete button in the navbar (`#quarto-search`).
- **Bilingual**: the language link goes to a **parallel page set** `/zh/` (`<html lang="zh-Hans">`, Chinese title "朱文君 | 南洋理工大学南洋商学院"); profile text class `.zh-profile`, `chinese-light.css` lightens CJK weight (`font-weight: 300`). No machine translation.
- **Persistent left profile column** on every page (`shared-profile.css:2-11`): `body.shared-profile-page main.content{display:grid;grid-template-columns:260px minmax(0,1fr);column-gap:48px}`; column contents (home markup): `figure.home-portrait` (portrait), `h2` name + credentials, `ul.profile-roles` (3 role lines), `.profile-links` (Scholar / University homepage / SSRN / ResearchGate / LinkedIn with bootstrap-icons), `address.profile-address` (pin icon + map link, top rule). Tablet 220 px column; **mobile: profile shows in full on Home only and is hidden on other pages**, which start at their title (`shared-profile.css:26-37`).
- **Title band** on every page (`title-bands.css`): `#title-block-header{padding:30px 32px;background:var(--title-band-bg);border-left:3px solid var(--title-band-edge)}`, h1 in accent colour, serif heading font.
- **Home order**: title band -> profile column + About (3-4 paragraphs) -> **News**: heading + "All news" link, then `.news-scroll` (a keyboard-focusable scroll region) of `article.news-entry` = `<time>` + `.news-category` chip (Talk / Award / Paper) + optional `.upcoming` flag + `h3.news-title` + `p.news-description` with a link (`news-cards.css`).
- **Research page**: "Research interest" lead paragraph, 4 themed items (bold lead + one-line description), then **Grants** as one line per grant (`title (role; funder; years; amount)`).
- **Teaching page**: one table, columns Course / Program / Semester (academic year) / Latest evaluation.
- **CV page**: appointments grouped by institution (`.cv-institution h3` + `ul.cv-appointments`).
- **Publications/Working papers**: numbered entries (`.paper-entry` with `.paper-number`), optional figure column (`.paper-entry-layout.has-figure` = grid `1fr | 190-250px`, collapses <=1100 px) with carousel controls for multiple figures.
- **Tokens** (`site.css:2-7`): `--accent #5e2d65 --ink --muted --rule --surface --content-max:1080px`, `--font-heading: Georgia, ... "Songti SC", SimSun` and `--font-body: ... "PingFang SC", "Microsoft YaHei"` (CJK fallbacks named in the stacks).
- No dark-mode toggle (only `light-content/dark-content` logo classes); navbar `headroom fixed-top` (hide on scroll down); print stylesheet rules present.

---------------------------------------------------------------------

## 3. How content is authored

| Content | KML | KSL | HAIL |
|---|---|---|---|
| Page body | Markdown with raw `<h1 class="page__title">` + `##` headings | Markdown mixed with raw HTML blocks (cards, inline-styled `<ul>`) | Raw HTML inside `<div class="editorial-prose">` |
| Long lists (awards, keynotes, press, patents, publications) | **Markdown bullets** (`* **Oct 26, 2025**: **Title** (Keynote). Venue.`), nested bullets, links as inline `<a ... style="text-decoration: underline;">` | `<ul class="pub-bullet-list">` / `pub-bib-list` / `useful-links-list` with `<li>` per item | `<ul class="clean-bullet-list">` |
| People | none | `<div class="people-list-container"><div class="person-list-row">` hand-written per person (`people.md:30-60`) | same HTML for current members; **alumni via YAML + Liquid loop** (`people.md:144`) |
| Events / news | none (LinkedIn feed removed) | `<div class="event-item">` (3 variants: text, with image `.event-side-by-side`, with `<video>`) and `<article class="news-entry-card">` (`news.md:116`) | "To be updated." placeholders |
| Projects | none | none | `_data/projects.yml` + loop (`research.md:57`) |
| Nav | `_data/navigation.yml` | same (+children) | same (+children, +slug) |
| Per-page banner | `_data/hero_images.yml` keyed by `page.slug` | front matter `hero_image`, `hero_crop`, `hero_subtitle` | front matter, same keys + `hero_title` |
| Site identity | `_config.yml` `author:` | `_config.yml` top level | `_config.yml` `lab:` |

Easiest to edit (and what Studio is built around):
1. **Markdown bullets** (KML): zero markup, one line per item, rich-text friendly. Weakness: inline `<a style=...>` repeated 59x in `highly-cited.md`.
2. **Classed `<li>` lists** (`pub-bib-list`, `useful-links-list`, `clean-bullet-list`): Studio's `bullets.class/classes` and `cards[].selector` (e.g. `.pub-bib-list > li, .pub-bullet-list > li`) can add/remove items from a CSS selector alone.
3. **YAML data + Liquid loop** (HAIL projects/alumni): Studio `collections[]` gives a form UI (`fields`, `block` + `item.selector` for live preview). Best for repeatable records with fixed fields; page body stays untouched.
4. **Hand-built card HTML** (KSL events/people): works via `cards[].selector` but duplicates 10-20 lines per item and is where most inline styles live (KSL 162 `style="` occurrences, KML 76, HAIL 7).

Studio per-site profile fields that depend on these conventions (`sites/*.json`): `nav{file,path}`, `parts[]` (header/footer/sidebar include files), `theme{css,selectors,file,layout[],modes}`, `frontMatter[]` (key, label, type: text|textarea|image|crop), `hero{file,key,dir}` (KML only), `config[]` (YAML paths), `uploads{image,video,file}`, `cards[]`, `bullets{class,classes}`, `collections[]`, `mirrors[]`, `newPage{front,body}`, `logo`.

---------------------------------------------------------------------

## 4. UI features and how they are implemented

Legend: Y = present, - = absent. WZ column from the saved HTML.

| Feature | KML | KSL | HAIL | WZ (Quarto) |
|---|---|---|---|---|
| Header / navbar | Y, `position: fixed` glass bar, brand = name text (`_includes/masthead.html:1-25`, `main.css:282-296`) | Y, fixed glass bar, brand = NTU logo + divider + KSL logo (`_includes/header.html:1-12`, `main.css:195-212`) | Y, same as KSL (`_includes/masthead.html:1-12`, `main.css:139-157`) | Y, `fixed-top headroom` (hides on scroll down), logo + name centre-left |
| Sticky | fixed always | fixed always | fixed + `.navbar--scrolled` past 30 px (`main.js:6-18`, `main.css:158`) | fixed, auto-hide |
| Desktop dropdown submenus | - (flat 9 links) | Y, `has-dropdown`, hover + `:focus-within` (`header.html:24-43`, `main.css:337-339`) | Y, same markup | - (flat) |
| Mobile hamburger | Y, 3-span icon morphs to X (`masthead.html:16-22`, `main.css:427-469`), full-width blurred overlay (`main.css:471-518`), JS `app.js:9-57` | Y, same visuals + `aria-expanded`/`aria-controls` + submenu accordion (`header.html:49-55,60-109`, `main.js:14-102`) | Y, same (`main.js:20-81`) | Y, Bootstrap collapse |
| Sidebar profile card | **Y**: sticky 250 px left card with avatar, name, native-script name, title, link list; <=980 px it collapses to a row with a "Connect" button that expands the links (`sidebar.html:1-62`, `app.js:59-67`, `main.css:633-740, 855-990`) | - | - | **Y**: persistent 260 px left column on every page, hidden on mobile except Home (2.5) |
| Footer | Y, 2-column text, hard-coded (`footer.html:1-10`) | Y, dark footer + 3 px gradient rule (`footer.html:1-13`, `main.css:1390-1425`) | Y, same pattern, navy (`footer.html`, `main.css:1023-1040`) | Y, Quarto page footer |
| Dark/light toggle | **Y** (below) | - | - | - |
| Back-to-top | Y `#jump-to-top` squircle, after 80 px (`theme-toggle.html:1-7`, `app.js:98-118`, `main.css:993-1050`) | Y `#jumpToTopBtn`, after 320 px (`_layouts/default.html:27-31`, `main.js:155-174`, `main.css:1532-1585`) | Y same as KSL (`default.html:97-101`, `main.js:83-100`, `main.css:1074-1120`) | - |
| Hero banner | Y data-driven `.page-hero` + overlay, min-height 320/240/180 (`default.html:57-67`, `main.css:1231-1272`) | Y front-matter driven, parallax layers + lattice + scrim (`hero-banner.html`, `home-hero.html`, `main.css:620-770`) | Y inline in layout, no parallax (`default.html:56-91`) | - (title band instead) |
| Slider/carousel | - | - | - | figure carousel on paper entries |
| Image gallery | - (dead feed switcher `app.js:120-181`) | avatars; event image beside text (`main.css:1221-1245`) | avatars | portrait + paper figures |
| Video embedding | - | native `<video controls preload="auto" playsinline>` + `<source>` (`news.md:97-98`, `.event-media-fit` `main.css:1238-1241`) | - | - |
| PDF links | CV `.docx` excluded from build (`_config.yml` exclude), not downloadable | `<a href="{{ '/assets/ebooks/X.pdf' \| relative_url }}" target="_blank" rel="noopener noreferrer">` in `.pub-bullet-list` (`publications.md:39-42`) | - | plain links (award ebook PDF) |
| Site search | - | - | - | **Y** Quarto autocomplete + fuse.js, button in navbar |
| Translation | - | - | - | **Y** as separate `/zh/` pages (`lang="zh-Hans"`), "中文" nav link |
| Skip link | - | Y (`default.html:11`, `main.css:151-170`) | - | Quarto default |
| JSON-LD | Person (`default.html:30-32`) | ResearchOrganization (`meta.html:26-28`) | ResearchOrganization (`default.html:31-33`) | - |
| OpenGraph/Twitter | Y (`default.html:20-29`) | Y (`meta.html:16-25`) | Y (`default.html:21-30`) | Quarto |
| Analytics | - | - | - | - |

### Dark / light theme (KML only; the mechanism to reuse)
- **Class on `<html>`** (`dark-mode` / `light-mode`), variables redefined per class, persisted in `localStorage['site_theme']` (plus a redundant `'theme'` key, `app.js:85-86,90-91`).
- Flash prevention: inline script in `<head>` runs before paint (`_layouts/default.html:38-51`):
  ```html
  <html lang="en" class="dark-mode">   <!-- line 2: dark is the hard default -->
  <script>(function(){try{var t=localStorage.getItem('site_theme');
    if(t==='light'){document.documentElement.classList.remove('dark-mode');document.documentElement.classList.add('light-mode');}
    else{...dark...}}catch(e){}})();</script>
  ```
- Toggle button `_includes/theme-toggle.html:8-25` (inline sun + moon SVG, `stroke` from variables); JS `app.js:69-96` flips classes and swaps `.visible` on the icons.
- CSS: `:root, html.dark-mode {125 vars}` (`main.css:5`), `html.light-mode {...}` (`main.css:84`). Studio profile maps it with `theme.selectors` + `theme.modes {dark:"dark-mode", light:"light-mode"}`.
- Gaps: no `prefers-color-scheme`; no `aria-pressed`; `theme-color` meta not updated.

### Hamburger / mobile menu (KSL/HAIL version to reuse)
- Button `#mobileNavToggle.masthead__toggle-btn` + overlay `#mobileNavOverlay.mobile-nav-overlay > .mobile-nav-body > ul.mobile-nav-list`, both generated from the same `site.data.navigation.main` loop (Studio's nav editor updates desktop and mobile together).
- Active state: `page.url == item.url` or `page.url contains item.url` (`header.html:19-23`).
- Overlay CSS `position: fixed; top: var(--header-height); height: calc(100dvh - ...)`, fade via opacity/visibility (`main.css:483-520`); `body.style.overflow='hidden'` while open (`main.js:23`); closes on Esc, link click, resize above 980 px.

---------------------------------------------------------------------

## 5. KSL decorative motif system (what exists, how it is wired)

### 5.1 What is live today
1. **Title underline**, one include used once (`_pages/home.md:21`):
   ```html
   <!-- _includes/korean-title-underline.html -->
   <div class="korean-title-underline" aria-hidden="true"><span class="title-underline-normal"></span></div>
   ```
   ```css
   /* assets/css/main.css:804-815 */
   .korean-title-underline { margin: 8px 0 18px 0; display: flex; align-items: center; }
   .title-underline-normal { display:block; width:48px; height:1.5px; background-color: var(--color-red); border-radius:1px; }
   ```
2. **Hero lattice (Changhosal window lattice)**: inline SVG `<pattern>` layered between photo and scrim, parallaxed at the opposite speed (`_includes/hero-banner.html:19-32`; duplicated with another id in `home-hero.html:14-27`):
   ```html
   <div class="hero-layer hero-lattice-layer" data-speed="-0.08" aria-hidden="true">
     <svg class="lattice-pattern-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
       <defs><pattern id="pageLatticePattern" width="60" height="60" patternUnits="userSpaceOnUse">
         <rect x="0" y="0" width="60" height="60" fill="none" stroke="rgba(224,169,56,0.10)" stroke-width="0.8"/>
         <path d="M0 30H60 M30 0V60" stroke="rgba(224,169,56,0.06)" stroke-width="0.6"/>
         <rect x="15" y="15" width="30" height="30" fill="none" stroke="rgba(166,43,43,0.08)" stroke-width="0.7"/>
         <circle cx="30" cy="30" r="3" fill="none" stroke="rgba(78,52,46,0.12)" stroke-width="0.7"/>
       </pattern></defs>
       <rect width="100%" height="100%" fill="url(#pageLatticePattern)"/>
     </svg>
   </div>
   ```
   `.hero-lattice-layer { z-index:2; opacity:.45 }` (`main.css:666-669`); stack: img z1 / lattice z2 / scrim z3 / text z4. The stroke colours are hard-coded rgba, **not** variables, so Studio theming does not recolour the lattice.
3. **Footer rule**, gradient from three palette tokens (`main.css:1397-1400`): `.footer-top-rule{height:3px;background:linear-gradient(to right,var(--color-red),var(--color-yellow-gold) 50%,var(--color-brown-deep))}`.
4. **Round bullets** drawn with `::before`, token-coloured, vertically centred by a line-height formula (`main.css:1199-1210`):
   ```css
   .pub-bullet-list > li::before, .pub-bib-list > li::before, .useful-links-list > li::before {
     content:""; position:absolute; left:0; width:.45rem; height:.45rem; border-radius:50%;
     background: var(--color-primary);
     top: calc(var(--lh) * 1.05rem / 2 - 0.225rem + 0.09rem); }
   ```
   (`li { position:relative; padding-left:1.1rem; --lh:1.7 }`, `main.css:1168-1173`.) This is the exact hook for **Chinese-character bullets**: replace `content:""` + background with `content: var(--bullet-char)` and `font-family: var(--font-zh)`.
5. **Nav accent**: `.navbar__link::after` grows to 100% width in `--color-red` (`main.css:281-296`); header bottom border `2px solid var(--color-red)` (`:208`).
6. **Fonts**: `--font-family` (Plus Jakarta Sans) and `--font-kr: 'Noto Serif KR','Noto Sans KR', var(--font-family)` (`main.css:17-18`), loaded in `_includes/meta.html:38-40`.

### 5.2 Colour wiring (theme-vars include + theme.yml)
- Default look = `:root` tokens `main.css:12-78`: `--color-primary:#A62B2B; --color-red:#A62B2B; --color-red-deep:#851F1F; --color-yellow-gold:#E5B842; --color-brown-deep:#4A2E1B; --color-canvas:#FAF8F5; --color-ink:#141517; ...`
- Override path: Studio writes `_data/theme.yml`:
  ```yaml
  active_palette: gold-night
  palettes:
    gold-night:
      label: "Gold night"
      font_url: "https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600;700&display=swap"
      vars:
        ":root": { --color-primary: "#C8102E", --font-family: "'Lora', sans-serif" }
  ```
  `_includes/theme-vars.html` (identical in all three sites; literal copy of `INCLUDE`, `site-studio/server/theme.js:84-98`) prints it **after** `main.css` in `<head>`:
  ```liquid
  {%- assign studio_theme = site.data.theme.palettes[site.data.theme.active_palette] -%}
  {%- if studio_theme.font_url %}<link rel="stylesheet" href="{{ studio_theme.font_url }}">{% endif %}
  {%- if studio_theme.vars %}<style id="studio-theme">{% for rule in studio_theme.vars %}{{ rule[0] }} { {% for v in rule[1] %}{{ v[0] }}: {{ v[1] }}; {% endfor %}}{% endfor %}</style>{% endif %}
  ```
  Included at `_includes/meta.html:53` (KSL), `_layouts/default.html:37` (KML), `:51` (HAIL).
- Studio's theme panel lists the variables found in the profile's `theme.selectors`: colours by value, fonts by name matching `/font/i` and not `size|weight` (`public/js/panels/theme.js:6`), everything else under "Other settings". Value regex `^[^;{}<>]{0,300}$` allows quoted strings, so `--bullet-char: "之"` is editable.
- Consequence: **every colour a motif uses must be a CSS variable or `currentColor`** for Studio theming to reach it.

### 5.3 Historical motif library (git only; design reference, do not copy the art)
`git show 88a088a^:_includes/korean-motifs-library.html` (330 lines): one include, switch on `include.motif`, raw inline SVG with token fills and fallbacks, inline `style=` sizing:
```liquid
{% include korean-motifs-library.html motif="flower_divider" %}   <!-- invocation shape; never used on any page -->
{% if include.motif == 'maehwa_blossom' %}
<div class="korean-motif-render korean-motif-blossom" style="display:inline-flex;...">
  <svg viewBox="0 0 120 120" style="width: {{ include.width | default: '48px' }}; height:auto;" aria-label="Maehwa Plum Blossom">
    <circle cx="60" cy="28" r="20" fill="var(--color-red, #A62B2B)"/>
    <circle cx="60" cy="28" r="14" stroke="var(--color-yellow-gold, #E5B842)" stroke-width="1.4" fill="none" opacity="0.85"/>
```
Motifs: `maehwa_blossom`, `flower_divider` (540x44 hairline-vine-blossom-vine-hairline, 100% wide), `hanok_roof`, `title_underline`, `cloud_unmun`, `pavilion`, `dancheong_corner`, `korean_fan`, `seigaiha_wave`, `palace_lantern`, `shippo_lattice`, `cloud_bars`, `korean_seal`. Removed in the same commit: `korean-divider.html` (`<hr class="section-divider-line">` only), `korean-hero-accent.html` ("Underline removed per design specifications"), `korean-pavilion.html` ("Pavilion motif removed per design requirements"), `blocks/ornament.html`, `blocks/{text_block,card_grid,callout_box,cta_banner,director_card,media_block}.html`.
Lesson: the client trimmed ornament to almost nothing. Chinese motifs must be **restrained, token-coloured, low-contrast and layout/CSS-driven**.

### 5.4 Why the Chinese motifs must be CSS/layout-driven
- Studio edits page *bodies* as HTML blocks; an `{% include motif.html %}` inside a body is Liquid and fragile in a WYSIWYG editor (Studio renders Liquid with `liquidjs`, `server/render.js:128-156`; registered Jekyll filters: `relative_url, absolute_url, markdownify, jsonify, slugify, xml_escape, number_of_words` + stock liquidjs). The design direction also says motifs are **never inside page content**.
- So motifs are attached by the layouts/includes and by CSS selectors on structural elements (`h2::after`, `.page-title-band::after`, `.site-footer::before`, `.hero::after`, `li::before`), never authored into `_pages/*.md`.

---------------------------------------------------------------------

## 6. External dependencies

| Dependency | KML | KSL | HAIL |
|---|---|---|---|
| Google Fonts (Plus Jakarta Sans; KSL + Noto Serif/Sans KR) | **No** `<link>`: CSS names the font but never loads it, so system sans is used unless a Studio `font_url` is set | `<link>` in `meta.html:38-40` | `@import` in `main.css:1` **and** `<link>` in `default.html:45` (double) |
| Font Awesome 6.5.1 (cdnjs, full CSS ~100 KB) | Y `default.html:34` (chevron, building, pin, socials) | - | Y `default.html:46` **and** `@import` `main.css:2` |
| Academicons (jsdelivr `jpswalsh/academicons@1`) | Y `default.html:35` (Scholar, ORCID) | - | Y `default.html:47` **and** `@import` `main.css:3` (nothing visible uses it) |
| JS libraries | none | none | none |
| Inline SVG icons | sun/moon, up-arrow, hamburger | up-arrow, chevrons | same |
| Analytics / cookie banner | none | none | none |
| Embeds | LinkedIn iframes (page removed; data+JS+CSS remain) | none | none |
WZ uses Bootstrap 5 CSS/JS, bootstrap-icons, fuse.js, autocomplete.js, headroom.js, tippy/popper (Quarto defaults) - none to adopt.
For the new site: pin exact versions or, better, inline the 6-8 SVG icons needed (scholar, orcid, linkedin, mail, pin, university, search, translate) in one `icons.html` sprite and avoid FA/Academicons entirely.

---------------------------------------------------------------------

## 7. Quality issues / do NOT copy

**Bugs / dead code**
- KSL `main.css:662` `object-position: center 32% !important;` beats the inline `style="object-position: {{ page.hero_crop }}"` (`hero-banner.html:12`, `home-hero.html:10`). Studio's "Banner focus" crop control (`sites/2-ksl.json` `hero_crop`) has no visible effect. HAIL has no such override.
- KSL `_layouts/home.html:16` and `_layouts/page.html:15` `{% include blocks/{{ block.type }}.html block=block %}`: `_includes/blocks/` was deleted in `88a088a`; any page with `sections:` would error.
- KSL `_layouts/default.html:7-8` wrappers `#cksl-canvas-viewport.device-desktop` / `#cksl-page-frame` are leftovers of an old in-browser editor. `_data/director.yml` is unused (still says "Editable via Sveltia CMS"). `_data/theme.yml` has `active_palette: dancheong` with no palettes (no-op). `README.md` is stale.
- KSL `main.js:105,107` skips JS parallax when `animation-timeline` is supported, but `main.css` has no `animation-timeline` rule, so parallax silently does nothing in Chromium/Safari.
- KSL has `font-weight: 1000` (invalid) in inline styles (`_pages/research.md:13,46,56`, `publications.md`); 32 `!important`s (KML 39, HAIL 33), e.g. `html { font-family: ... !important }` defeats font overrides.
- KML dead feed code: `app.js:120-181`, `main.css:1140-1175`, `_data/linkedin_posts.yml` (84 lines, read by nothing), `images/img2.webp` unused; `.studio-optimized.json` lists `img1.avif`/`img3.avif` that no longer exist.
- KML CV `.docx` sits in `assets/` but is excluded and gitignored: no downloadable CV as built.

**Hard-coded content in templates (should come from config/data)**
- KML `sidebar.html:13` hard-codes the school and "Ph.D., Stanford University"; `sidebar.html:26` hard-codes the ntu.edu.sg URL; `footer.html:4,7` hard-codes school and "(c) 2026"; `default.html:31` JSON-LD hard-codes `https://kwanminlee.com`, image path and university name; `masthead.html:4` inline `style="font-size: 24px;"`.
- KSL `footer.html:7` and `meta.html:27` hard-code lab names/URLs; HAIL `footer.html:7` likewise; HAIL `default.html:15,60,74` default hero is a file name with spaces.
- All footers print `Last updated {{ site.time }}` = **build time**, not content time (misleading).

**Duplication / bloat**
- KSL `_pages/news.md` is a full copy of `programs-events.md` kept in sync by Studio (`mirrors` in `sites/2-ksl.json`). Avoid: one page, one URL.
- Lattice SVG duplicated in `hero-banner.html` and `home-hero.html`; the nav loop is duplicated desktop/mobile in each header include (acceptable, keep short).
- Inline styles everywhere: KSL 162, KML 76, HAIL 7. KSL `about.md:22-44` fakes bullet lists with inline-styled `<ul style="list-style:none...">` + `<span>&bull;</span>` instead of the existing `pub-bullet-list` class; KSL `news.md` event cards repeat ~6 inline style attributes per item. Inline styles defeat variables and make Studio edits noisy.
- KML `main.css` defines every colour twice (dark+light, 125 vars) and misnames them (`--accent-red: #e0dcc7` is ivory; `--accent-blue: #ffffff`). KSL/HAIL CSS are 1.3-1.6k lines with many one-off page selectors.
- HAIL loads fonts/FA/academicons twice (CSS `@import` + layout `<link>`); `@import` is render-blocking.
- KSL ships 66 MB of ebook PDFs and a 7.6 MB mp4 in git (GitHub hard limit 100 MB/file); Studio's optimizer exists for this.
- All three: `<meta http-equiv="Cache-Control|Pragma|Expires">`; `?v={{ site.time | date: '%s' }}` busts cache on every build.

**Accessibility**
- KML: no skip link; `#mobileNavToggle` static `aria-label="Open Menu"` and no `aria-expanded` (`masthead.html:16`); no focus trap/return in the overlay; theme toggle has no `aria-pressed`; only 1 `:focus-visible` rule in 1280 lines; `<div id="main" role="main">` instead of `<main>`.
- KSL: has skip link, `aria-expanded`, `aria-controls`, `aria-current`; but `.jump-to-top-btn{outline:none}` (`main.css:1553`) removes the focus ring.
- All: hero `<img alt="{{ title }} banner">` duplicates the `<h1>`; hero text relies on heavy `text-shadow` rather than a scrim only; HAIL hero filenames with spaces and an en dash (`Futuristic Human–AI Brainstorming Lab-2.jpg`) need URL-encoding in `src` and `og:image`.

---------------------------------------------------------------------

## 8. RECOMMENDATION for profchenlou.github.io

Direction (from `AGENT-CHAT.md`, user 2026-12-03): **look = KSL; page structure and format = KML + WZ; Chinese colours (cinnabar, vermilion, gold, imperial yellow, orange, bamboo green, tea brown, ink black), day and night themes; motifs = Great Wall crenellations (separators + heading accents), city-gate towers, Chinese characters as bullets/markers, subtle, in layout and CSS only, never in page content.** Locked: navbar never sticky; no separate Home page (brand top-left = Home); pages Home(+News), CV, Research(+Publications), Teaching, Grants & Awards, Team, Engagement, Miscellaneous; floating buttons search, translate to Chinese, theme switch, jump to top; Studio keeps working as-is.

### 8.1 What to keep from where

**LOOK (take from KSL)**
| Keep | KSL source | Change |
|---|---|---|
| Warm canvas + token system: `--color-canvas/surface/ink/primary/...`, `--font-family`, `--font-kr` (becomes `--font-zh`), `--container-max`, `--header-height`, radius/shadow/transition tokens | `main.css:12-78` | rename palette to Chinese colours (8.4); keep ~35-45 vars; define a night set under `html.dark-mode` |
| Glass navbar look: translucent gradient, 2px accent bottom border, animated underline on links, caret dropdown with `:focus-within` | `main.css:195-345` | **`position: relative`, not fixed**; drop `body padding-top` (`:114`) and `scroll-padding-top` (`:93`) |
| Mobile overlay look + accordion | `header.html:49-109`, `main.js:14-102`, `main.css:483-620` | overlay `position: absolute; top: 100%` under the (static) header, not `fixed` |
| Hero banner with parallax layers + pattern layer + scrim + title/subtitle, one include, front-matter driven | `hero-banner.html` (merge `home-hero.html` into it via `page.is_home`) | **delete `!important` at `main.css:662`**; replace the lattice with a Chinese window-lattice (回-wen / ice-ray 冰裂纹) whose strokes are `var(--motif-stroke)`; define the pattern once |
| Footer: dark gradient + 3 px top rule | `footer.html`, `main.css:1390-1425` | rule colours from tokens; crenellation line + gate silhouette added in CSS (8.4); text from `site.author` |
| Content components: `.person-list-row` (people), `.news-entry-card` (news), `.event-item`, `.useful-links-list`, `.pub-bib-list`, `.pub-bullet-list` | `main.css:1058-1120, 1158-1300` | keep class names (Studio `cards[]` selectors); drop their inline-style siblings |
| Bullet recipe (`position:relative; padding-left:1.1rem; li::before`) | `main.css:1168-1210` | Chinese characters as bullets (8.4) |
| Skip link, `aria-expanded/controls/current`, `prefers-reduced-motion` | `default.html:11`, `main.css:151-170, 770` | keep; restore focus ring on floating buttons |
| Floating buttons look (squircle) | `main.css:1532-1585` (or KML `theme-toggle` at `main.css:993-1110`) | stack 4 buttons: search, translate, theme, jump-to-top; shared `.fab` class |

**STRUCTURE (take from KML and WZ)**
| Keep | Source | Change |
|---|---|---|
| Persistent left **profile sidebar**: portrait, name, titles, links, address; sticky inside the page (not the navbar) | KML `sidebar.html`, `main.css:633-740`; WZ `shared-profile.css:2-37` (260 px column, 48 px gap, tablet 220 px) | read everything from `site.author` (no hard-coded school/degree); use WZ's `profile-roles` list + `profile-links` (inline SVG icons, not FA) + `address.profile-address`; **mobile rule from WZ: full profile on Home only, other pages collapse/hide** (or KML's "Connect" row) |
| Page title band on every page | WZ `title-bands.css` | `h1` in accent colour with 3 px left border in `--color-primary`; this is where the crenellation heading accent attaches |
| Home = About paragraphs + **News** list below, "All news" link | WZ home order; KML `index.md` bio block | News as `article.news-entry` (WZ: date, category chip, "Upcoming" flag, title, description + link) rendered from `_data/news.yml`; scrollable region (`tabindex=0`, `aria-label`) |
| Research page: interest lead + 4 themed items + Publications section | WZ Research; KML `highly-cited.md` for list style | Publications from `_data/publications.yml` (numbered, optional figure column, WZ `paper-layout.css`); Grants on **Grants & Awards** page |
| Teaching: one table (Course / Program / Semester / Evaluation) | WZ Teaching | `_data/teaching.yml` + loop |
| CV: appointments grouped by institution | WZ CV, KML `appointments.md` | `_data/cv.yml` or Markdown `###` per institution + bullets |
| Awards, keynotes, press: plain Markdown bullet lists | KML `awards.md`, `keynotes.md`, `press.md` | one line per item, no inline style |
| `author:` map in `_config.yml`, flat nav list, `page__title`-style page head | KML `_config.yml`, `navigation.yml` | add Chen Lou keys; nav = CV, Research (children = Publications anchors), Teaching, Grants & Awards, Team, Engagement, Miscellaneous (7 items; no Home item) |
| Dark/light mechanism: inline head script before paint, `localStorage`, toggle button (Kwan sets `html.dark-mode`/`html.light-mode` classes) | KML `default.html:38-51`, `app.js:69-96`, `theme-toggle.html:8-25` | **use A5's attribute scheme instead**: `<html data-theme="light|dark">` set in `<head>` (key `cl_theme`, system preference first, light on failure) and `data-lang="zh"` + `lang="zh-Hans"` for the translate toggle (key `cl_lang`); tokens in `:root` and `:root[data-theme="dark"]`; `aria-pressed`; update `theme-color` meta |
| Bilingual model | WZ `/zh/` parallel pages and `lang="zh-Hans"`, `.zh-profile` light weight | decision pending (open question in `00-PLAN.md`); see 8.6 |

### 8.1a Making the navbar never sticky (every reference is fixed)
Remove these compensations when porting:
- KSL `body.site-body{padding-top:var(--header-height)}` (`main.css:114`), `html{scroll-padding-top:calc(var(--header-height) + 16px)}` (`:93`), `.navbar{position:fixed;top:0;width:100%}` (`:195-197`), `.mobile-nav-overlay{position:fixed;top:var(--header-height)}` (`:483-485`).
- KML `.masthead{position:fixed}` (`main.css:282-284`), `#main{padding-top:calc(var(--masthead-height) + 2.5rem)}` (`:623`, mobile `:868`), `.sidebar.sticky{top:calc(var(--masthead-height) + 2.5rem)}` (`:641`), `.page-hero{margin-top:var(--masthead-height)}` (`:1239`), `.mobile-nav-overlay{top:var(--masthead-height)}` (`:473`).
- HAIL `.navbar--scrolled` JS (`main.js:6-18`) is unnecessary.
- The profile sidebar may stay `position: sticky; top: 1.5rem` (it is not the navbar) - confirm with the user whether a sticky sidebar also counts as "sticky".
- Consequence: the hamburger is only reachable at the top of the page; the always-visible jump-to-top button covers returning there.

### 8.2 Proposed file tree

```
profchenlou.github.io/
├── CNAME                         # domain TBD (one line, no newline)
├── _config.yml
├── index.md                      # layout: home, permalink: /  (About + News); no Home nav item, brand links to /
├── robots.txt  sitemap.xml       # copy from KSL
├── favicon.ico                   # root (+ images/apple-touch-icon.png, favicon-32x32.png)
├── .gitignore                    # exists; add a `studio/` line (today only studio/node_modules, config.json, test-results, .DS_Store are ignored)
├── .studio-optimized.json        # exists: {"version":1,"files":{}}; Studio maintains it
├── _data/
│   ├── navigation.yml            # main: [{title,url,slug,children:[{title,url}]}]  (KSL schema)
│   ├── news.yml                  # date, category, upcoming, title, description, link  (WZ news-entry fields)
│   ├── publications.yml          # number/year/authors/title/venue/links/figure (WZ paper entry fields)
│   ├── grants.yml  teaching.yml  team.yml  press.yml  (as needed; flat scalars only)
│   └── theme.yml                 # created by Studio on first theme save; do not hand-edit
├── _includes/
│   ├── meta.html                 # <head>: SEO/OG/JSON-LD(Person)/icons/fonts/css/head script + {% include theme-vars.html %}   (name matches Studio's "head" rule)
│   ├── theme-vars.html           # verbatim Studio include
│   ├── header.html               # static navbar + mobile overlay (nav loop); brand = name + `陈楼` (`translate="no"`, `class="notranslate"`)
│   ├── sidebar.html              # profile column from site.author.*
│   ├── hero-banner.html          # one include; is_home variant; lattice pattern defined once
│   ├── footer.html
│   ├── floating-buttons.html     # search, translate, theme, jump-to-top
│   ├── search-overlay.html       # modal + input (JS fills results from /search.json)
│   └── icons.html                # inline SVG sprite
├── _layouts/
│   ├── default.html              # skeleton: meta, skip link, header, <main>, footer, buttons, script
│   ├── home.html                 # default + hero + sidebar + about + news
│   └── page.html                 # default + title band (or hero) + sidebar + content wrapper
├── _pages/                       # include: [_pages]; each has layout/title/permalink/description (+hero_*)
│   ├── cv.md  research.md  teaching.md  grants-awards.md  team.md  engagement.md  miscellaneous.md  404.md
├── search.json                   # layout: null; Liquid over site.pages + data (client-side search)
├── assets/
│   ├── css/main.css              # tokens (:root, :root[data-theme="dark"]) + base + layout + components   (Studio theme.css points here)
│   ├── css/motifs.css            # Chinese motifs; consumes tokens only
│   ├── js/main.js                # nav drawer, theme, back-to-top, search, translate; one file, no libs
│   └── files/                    # PDFs/CV uploaded by Studio (uploads.file)
├── images/
│   ├── hero/<page-slug>.jpg      # front-matter images stay JPEG
│   ├── people/<first-last>.avif
│   ├── news/<yyyy-mm-slug>.avif
│   └── profile.jpg  logo.png  favicon-*.png  apple-touch-icon.png   # head/layout-referenced: not converted
├── videos/                       # mp4 only (uploads.video)
├── studio/                       # separate Chen Lou Studio copy; NOT yet git-ignored as a whole (plan: ignore it + `exclude: [studio/]`); agent A2 owns
└── _planning/                    # add to `exclude:` (or delete) before launch
```
Naming: lowercase, hyphens, ASCII, no spaces (HAIL's hero names are the counter-example). The photo `profile.png` (8.9 MB) is **not in the repo any more**; location is an open question in `00-PLAN.md`.

`_config.yml` skeleton (keys other pieces depend on):
```yaml
title: "Chen Lou"                    # Chinese name is user-supplied (陈楼); citations stay "Lou, C."
name: "Chen Lou"
chinese_name: "陈楼"                  # user-supplied; always render with translate="no" / class="notranslate"
description: "..."
url: "https://<domain>"
baseurl: ""
markdown: kramdown
kramdown: { input: GFM, hard_wrap: false, syntax_highlighter: rouge }
permalink: /:title/
include: [_pages]
exclude: [README.md, _planning, studio/, Gemfile, Gemfile.lock, vendor]
author:                              # KML schema -> Studio "site details" form
  name: ...  chinese_name: "陈楼"  title: "Associate Professor"   # mark notranslate where printed
  employer: "Wee Kim Wee School of Communication and Information, NTU Singapore"  employer_url: ...
  avatar: "profile.jpg"  email: ...  googlescholar: ...  orcid: ...  linkedin: ...  ntu_profile: ...  address: ...
google_site_verification: ""
bing_site_verification: ""
```

### 8.3 Content-authoring choice (what Studio edits best)
- **Prose pages**: Markdown + classed HTML (KSL style); no inline `style=`.
- **Repeatable records** (news, publications, grants, teaching, team, press): `_data/*.yml` + Liquid loop with a Studio `collections[]` form (HAIL projects/alumni pattern). This also feeds `search.json`, makes images and news cuttings easy to swap (image field = `type: image`), and supports "graphs" as data-backed blocks. Each loop wrapper needs a unique selector for the Studio `block`/`item.selector`.
- **Short prose lists** (awards, keynotes): Markdown bullets (KML).
- **Banners**: front-matter `hero_image`, `hero_crop`, `hero_subtitle` (KSL/HAIL), not `hero_images.yml`.

### 8.4 Chinese motif plan (KSL mechanics, layout/CSS-only)
Palette as tokens (names, not final values; A5 sets the values): `--cinnabar` (朱砂), `--vermilion` (朱红), `--gold`, `--imperial-yellow` (明黄), `--orange`, `--bamboo` (竹青), `--tea` (茶褐), `--ink` (墨), plus day/night mappings to `--color-primary`, `--color-accent`, `--color-canvas`, `--color-ink`; motif tokens `--motif-stroke`, `--motif-opacity`, `--bullet-char`, `--font-zh`.
1. **Great Wall crenellation separator** drawn by CSS only (no authored markup), colour from a token. Attach it to structure, not content: `.site-footer::before`, `.page-title-band::after`, `main > section + section::before`, `h2::after`. Sketch (untested):
   ```css
   .crenel { height: 12px; background: var(--motif-stroke); opacity: var(--motif-opacity, .8);
     -webkit-mask: var(--crenel-svg) repeat-x 0 100% / 32px 12px; mask: var(--crenel-svg) repeat-x 0 100% / 32px 12px; }
   :root { --crenel-svg: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 12'%3E%3Cpath d='M0 12V0h20v6h12v6z'/%3E%3C/svg%3E"); }
   h2::after { content:""; display:block; width:96px; height:8px; margin-top:.35em; background:var(--color-primary);
     -webkit-mask: var(--crenel-svg) repeat-x 0 100% / 24px 8px; mask: var(--crenel-svg) repeat-x 0 100% / 24px 8px; }
   ```
2. **City-gate tower (城楼)** as one inline-SVG partial (`fill="currentColor"`, `aria-hidden`) included from `footer.html` and optionally `hero-banner.html` as a low-opacity layer (same z-stack as KSL's lattice layer). Never in `_pages`.
3. **Chinese-character bullets**: reuse the KSL recipe on the same Studio-known classes (`pub-bullet-list`, `pub-bib-list`, `useful-links-list`) with `li::before { content: var(--bullet-char) / ""; font-family: var(--font-zh); color: var(--color-primary); }` (and a second marker set, e.g. 壹 贰 叁 for numbered lists via CSS counters). The default bullet is **之** (`--bullet-char: "之"`); the marker set (简 研 新 文 历 学 职 课 奖 资 荣 同 媒 ...) and the excluded characters are A5's list in `05-design-system.md` section 4.6 (福 is banned there). A1 does not choose characters.
4. **Title/heading accents**: replace `korean-title-underline.html` with the `h2::after` crenellation above, so headings created in Studio get it automatically.
5. **Hero lattice**: window-lattice `<pattern>` defined once; strokes `var(--motif-stroke)` (KSL hard-codes rgba, do not copy that).
6. Respect `prefers-reduced-motion`; all motifs `aria-hidden`; keep opacity low (the KSL client removed loud ornaments); night theme lowers contrast further.

### 8.5 Conventions the new site MUST keep so Site Studio can edit it
(From `site-studio/sites/*.json`, `server/theme.js`, `server/optimize.js`, `server/render.js`. A2 owns Studio detail; this is the site-side contract.)
1. **Pages** are `_pages/*.md` (or `.html`) whose front matter starts on line 1 (`---`), with `include: [_pages]`, explicit `permalink:`, `layout:` and `title:`. Home = `index.md` with `permalink: /`. 404 at `permalink: /404.html`.
2. **Nav**: `_data/navigation.yml` -> `main:` list of `{title, url, children?:[{title,url}], slug?}`; header include loops exactly that; profile `nav: {file, path:["main"]}`.
3. **Chrome includes with stable names** (profile `parts[]`): `_includes/header.html` (or `masthead.html`), `_includes/footer.html`, `_includes/sidebar.html`. Keep them plain HTML + Liquid variables.
4. **Theme hook**: `_includes/theme-vars.html` verbatim, included from a layout or include (`hooked()` scans `_layouts/*.html` and `_includes/*.html` for the string `theme-vars.html`); CSS tokens as custom properties in **top-level** selector blocks (no nesting; comments ok) in the one file named by profile `theme.css` (`assets/css/main.css`); the selectors in `theme.selectors` must match the CSS text after whitespace normalisation (A5: `:root` + `:root[data-theme="dark"]`; Kwan's own are `:root, html.dark-mode` + `html.light-mode`); expose layout vars for sliders (`--container-max`/`--max-width`, `--header-height`, `--sidebar-width`). Font variables must contain `font` in the name (`--font-family`, `--font-zh`) **and be used** by `body`/headings (KML/HAIL fail this). No `!important` on `font-family`; no hard-coded colour where a token exists. Theme data file `_data/theme.yml` is Studio-created.
5. **Front-matter fields Studio exposes** (profile `frontMatter[]`): `title`, `hero_subtitle`, `hero_image`, `hero_crop` (CSS `object-position` string, e.g. `center 30%`), `description`, optionally `hero_title`. The hero include must honour them with the inline `style="object-position: {{ page.hero_crop }}"` and **no CSS override**. Profile `newPage` template creates pages with `layout: page` + these keys.
6. **Site-level fields** (profile `config[]`): dotted scalar paths in `_config.yml` (`author.name`, `author.email`, `author.avatar`, `author.googlescholar`, ...).
7. **Cards / repeatable blocks identified purely by CSS selector** (profile `cards[]`, `bullets`): keep stable class names (KSL: `.person-list-row`, `.news-entry-card`, `.event-item`, `.useful-links-list > li`, `.pub-bib-list > li`, `.pub-bullet-list > li`; bullets classes `pub-bullet-list`, `pub-bib-list`, `useful-links-list`). Each card is self-contained HTML (no Liquid) so it can be cloned.
8. **YAML data collections** (profile `collections[]`): a list file in `_data/` rendered by a `for` loop inside a wrapper with a unique selector (HAIL: `.project-bullet-list`, `.people-list-container[data-studio-locked]`); fields are flat scalars; `data-studio-locked` marks blocks that must not be edited as free HTML.
9. **Liquid compatibility**: Studio renders with `liquidjs` plus 7 Jekyll filters (`relative_url, absolute_url, markdownify, jsonify, slugify, xml_escape, number_of_words`), Jekyll-style `include` and a patched `for`. Avoid `where_exp`, `group_by_exp`, `sort_natural`, `{% highlight %}`, `{% link %}`, `jekyll-seo-tag`, plugins, collections and dynamic includes (`{% include blocks/{{ x }}.html %}`).
10. **Uploads / media** (profile `uploads`): images `images/`, video `videos/`, files `assets/files/`. Reference images from bodies with `{{ '/images/...' | relative_url }}`. Head/layout-referenced images keep their format; front-matter/YAML-referenced images become JPEG not AVIF; body images may become `.avif`, so never rely on a fixed extension for those.
11. **No mirrors**: do not keep two pages with the same body (KSL `news.md`).
12. **Deploy**: default-branch GitHub Pages build (no Actions); Studio's git panel commits/pushes the working folder.
13. The new site needs its own Studio profile (`folder: "profchenlou.github.io"`, `theme`, `frontMatter`, `cards`, `collections`, `newPage`, `logo`); A2 owns it. Studio's `FONTS` array (`server/theme.js:7`) has Korean fonts only: Chinese fonts (e.g. Noto Serif SC, Noto Sans SC) must be added to the Chen Lou Studio copy for the CJK font picker.

### 8.6 Features absent from KML/KSL/HAIL (new work, flag as risk)
- **Search**: build-time `search.json` (root file with front matter, `layout: null`, Liquid over `site.pages` + data) and a ~60-line client script with an overlay opened by the floating button (WZ's UX is the model: button -> modal -> results). No plugin; works on plain GitHub Pages.
- **Translate to Chinese**: no precedent in KSL/KML/HAIL. WZ = curated parallel `/zh/` pages. Options: (1) curated Chinese fields in the data/front matter (`title_zh`, `<div lang="zh-Hans">`) toggled by a body class + `localStorage`, editable in Studio (best quality; WZ-style); (2) Google Translate widget (third-party script, privacy, not Studio-friendly, poor on academic text); (3) both (translate button switches to curated Chinese where it exists, falls back to widget). Decision pending in `00-PLAN.md`.
- **`prefers-color-scheme` default** and `aria-pressed`; **accessible dropdown** (`aria-expanded` on parent link; KSL has `:focus-within`).
- **CJK fonts**: Noto Serif SC / Noto Sans SC subsets are large; request only needed weights, use `&text=` for decorative characters, or ship a tiny WOFF2 subset for bullets/headings; keep CJK fallbacks in the stack (`"Songti SC", SimSun`, `"PingFang SC", "Microsoft YaHei"` as WZ does).

### 8.7 Open decisions for the user
Domain/CNAME; Chinese name is now user-supplied (陈楼; notranslate; citations stay "Lou, C."); where the profile photo now is; translate approach (curated / widget / both); whether the sticky profile sidebar counts as "sticky"; sidebar behaviour on mobile (WZ: Home only vs KML "Connect" row); publication presentation (numbered list with figures vs plain); which Chinese bullet characters.
