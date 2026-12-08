# 05 Design system (A5, design lead)

Status: complete draft for supervisor review. Date: 2026-12-03. Author: A5. Nothing here is built yet.
Inputs read: KSL (`koreanstudieslab`, live and `ksl-archive` git history), kwanminlee, wenjunzhu, Site Studio, `profile.jpg`, `01-reference-jekyll-sites.md` (A1), `03-content-inventory.md` (A3), `04-web-research.md` (A4 headings only), `06-supervisor-review.md` (G-2, G-4 to G-8), `AGENT-CHAT.md` (design direction of 2026-12-03 and user decisions of 12:00).

How to read this file. Every rule is meant to be implemented as written. Code blocks marked **tested** were built or rendered during this session (Chromium screenshots via Playwright for CSS and SVG; Jekyll 4.4.1 builds for Liquid). Blocks marked **untested** are sketches. The prototype pages and screenshots live in the session scratchpad, not in the repo.

---

## 0. Decisions in one page

| # | Decision | Why |
|---|---|---|
| D1 | **Look = KSL.** Same token names (`--color-canvas`, `--color-primary`, `--container-max`, ...), same header/hero/footer anatomy, same restraint of decoration. | User direction 2026-12-03. Site Studio's theme panel already edits those names. |
| D2 | **Structure = kwanminlee + wenjunzhu.** A 260 px profile column on every page (desktop), a banner hero on every page, Home = About then News, CV with a PDF button, Publications with search and filter chips, Teaching as a table, Miscellaneous as run-in labelled short lists. | Same direction. |
| D3 | **Palette = Chinese, warm.** 宣纸 rice-paper day theme and 墨 ink night theme. Cinnabar 朱砂 is the one primary; gold, imperial yellow, persimmon, bamboo and tea brown are supporting. Every text pair passes WCAG AA in both themes (section 2.5). | Brief. |
| D4 | **Motifs are CSS only.** Great Wall tile, watchtower, city gate, heading accent, corner ornament are SVG paths stored once as CSS custom properties and drawn with `mask-image`, coloured by tokens. Page content stays plain Markdown (`---` becomes the wall). Five placements only (section 4.1). | Brief, KSL director's 2026 removal of heavy motifs, A1 recommendation. |
| D5 | **Chinese characters are decoration, in CSS, `aria-hidden` by construction.** Default bullet 之. Section markers 研 新 文 课 奖 ... Meanings sourced from Unicode Unihan; characters with religious or inauspicious senses are excluded (section 4.6). | Supervisor G-7. |
| D6 | **Translate = curated `*_zh` fields, in-place swap, no Google widget.** The widget is not dependable from mainland China, rewrites names and titles, and fights the editor. Section 8. | Supervisor G-4. Decided first because it shapes every data file. |
| D7 | **Navbar is never sticky or fixed.** Brand (her name: `Chen Lou` with `陈楼` beside it) is Home, plus seven items. Desktop has KSL-style dropdowns. The hamburger breakpoint is one setting (`nav_breakpoint` in `_data/theme.yml`, default 980 px; a phone-only 640 px option is described in 5.1). The only `position: fixed` elements are the four floating buttons (open modal dialogs are top-layer overlays, listed as the one exception). | User decisions 2026-12-03, supervisor G-8. |
| D8 | **Fonts are self-hosted.** Plus Jakarta Sans (Latin, variable, subset). Chinese body text uses system CJK fonts, nothing downloaded. A 30-code-point Noto Serif SC subset (family `CL Hanzi`: 28 decorative characters plus 陈 and 楼) draws the decorative characters and her Chinese name. No Google Fonts request at runtime. | Supervisor G-6: CJK web fonts are MB-sized, Google Fonts is slow or blocked in mainland China. |
| D9 | **Charts are inline SVG made by Liquid at build time** from YAML. No JS, no CDN, no build step, accessible data table under each chart. | Supervisor G-2. |
| D11 | **Her Chinese name is 陈楼** (supplied by the user). It shows beside `Chen Lou` in the header (`.brand-zh`), the sidebar (`.profile-zh`) and as the two-character stacked seal; always `translate="no"`. Citations keep `Lou, C.`; JSON-LD uses `name` (and `alternateName`), never `givenName` or `familyName` (section 8.3). | User; supervisor B-14. |
| D12 | **The NTU logo is optional and off by default** (`brand.show_ntu_logo: false`). Reason: using the university logo on a personal site usually needs permission, and no logo file was supplied. | Supervisor B-11. |
| D13 | **One attribute contract**: `<html data-theme="light\|dark" data-lang="zh" lang>`; CSS selectors exactly `:root` and `:root[data-theme="dark"]` (Studio's `theme.selectors` must match the text). No class-based theme variants. | Supervisor B-5. |
| D10 | **Search = Liquid `search.json` plus ~60 lines of own JS** (substring match, works for Chinese, keyboard-first `<dialog>`). | Supervisor G-5. |

Open items that need the owner or the user are collected in section 11.3.

---

## 1. Inspiration findings

### 1.1 KSL as it is now (the look to match)

| What | Where | Technique | Take |
|---|---|---|---|
| Tokens | `assets/css/main.css:11-65` | `:root` custom properties: `--color-canvas #FAF8F5`, `--color-surface`, `--color-surface-warm`, `--color-ink #141517`, `--color-primary/--color-red #A62B2B`, `--color-yellow-gold #E5B842`, `--color-brown-*`, `--color-border*`, `--container-max 1320px`, `--header-height 76px`, `--radius-*`, `--shadow-*`, `--transition-*` | Keep every name, change values (section 2.3). |
| Palette plumbing | `_includes/theme-vars.html`, `_data/theme.yml` (`active_palette`) | Liquid prints only the palette values that differ into `<style id="studio-theme">`; optional `font_url` | Keep; add a dark selector (section 2.4). |
| Header | `_includes/header.html`, CSS 195-372 | NTU logo, 1.5 px divider, own logo; links weight 650 with a width-animated 2.5 px underline; glass gradient bar with `border-bottom: 2px solid var(--color-red)`; dropdowns on `:hover` and `:focus-within`; `position: fixed` | Keep anatomy; make it static; the NTU logo becomes optional and off by default (D12); swap the underline for the crenel accent. |
| Mobile menu | header.html + `main.js` | `#mobileNavToggle` (`aria-expanded`), full-screen `.mobile-nav-overlay`, accordion rows with `aria-expanded`, "Overview: X" first sub-link | Keep accordion; panel becomes `position: absolute` under the static header; no body scroll lock. |
| Hero | `_includes/hero-banner.html`, `home-hero.html`, CSS 619-770 | Layers: photo, inline-SVG lattice pattern (`<pattern>` 60x60: gold .10 rect, gold .06 cross, red .08 inner square, brown .12 circle) at layer opacity .45, scrim, white title with heavy text-shadow; `data-speed` parallax; `prefers-reduced-motion` disables | Keep layers and front matter keys (`hero_image`, `hero_crop`, `hero_tag`, `hero_subtitle`); replace lattice pattern and add a crenellated bottom edge; raise the scrim so contrast is guaranteed (section 5.3). Do not copy the `!important` on `object-position` (A1: it breaks `hero_crop`). |
| Title underline | `_includes/korean-title-underline.html`, CSS 804-815 | `<div class="korean-title-underline" aria-hidden><span class="title-underline-normal">` = 48 x 1.5 px red bar | Same role, new shape: the crenel accent (4.2). |
| Footer | `_includes/footer.html`, CSS 1389-1430 | Dark gradient footer (`#2f251e` to `#171412`), 3 px `.footer-top-rule` gradient red, gold, brown-deep, two-column text | Keep exactly; add the gate and a wall run (4.4). Dark in both themes. |
| Bullets | CSS 1158-1215 | `li::before` round dot, `var(--color-primary)`, position computed from line-height | Same technique, character glyph instead of a dot. |
| Jump to top | CSS 1532+ | 48 px, radius 16, ink background, appears after scroll | Same shape for all four floating buttons. |

### 1.2 KSL as it was (older ornament versions, read from `ksl-archive/git-backups/koreanstudieslab.git`, read-only `git show`)

- Commit `599f2e6` (2026-10-20): `korean-divider.html` (flex row: hairline, inline-SVG plum-blossom emblem, hairline), `korean-hero-accent.html` (hanok roof crest under the hero title), `korean-pavilion.html` (76x62 pavilion badge next to the H1), `korean-title-underline.html` (140x22 vine and blossom). All were full-colour inline SVG using `var(--color-*)` fills and dark outlines, dropped into page bodies.
- Commit `acb0d5c`: `korean-motifs-library.html`, 13 motifs behind one include (`{% include korean-motifs-library.html motif='maehwa_blossom' width='48px' %}`), and `_data/theme.yml` ornament switches (`show_hero_roof_accent`, `show_flower_dividers`, `show_title_underlines`, `show_hero_lattice_pattern`) plus `effects` (`enable_parallax`, `hero_scrim_opacity 0.52`).
- The client's reference sheets are in that commit as `v1.png` (a red Chinese-style sheet: corner brackets, plum flowers, auspicious clouds, scale discs, lanterns) and `v2.png` (Korean pavilion icons).
- `ksl-archive/large-source-files/CHANGELOG_ARCHITECTURE.md` section 2.1: the director then ordered all flower graphics, the roof crest and the pavilion badge removed; the divider became a 1 px hairline and the underline a flat 2 px rule.

**Lesson.** What the client accepted: a lattice at 6 to 12 % opacity, flat rules, a gradient footer rule. What was rejected: multi-colour cartoon-like icons placed in page content. So the Chinese motifs here are single-colour line art or silhouettes, 55 to 90 % opacity of a muted token, never in page bodies, each placement switchable in `_data/theme.yml`. The ornament switch idea from `acb0d5c` is reused, the include-in-content idea is not.

**KSL technique to Chinese motif**

| KSL | Chinese version here |
|---|---|
| 48 px red underline include | `.title-underline`: 72 x 8 px three-step crenel line in `--motif-stroke` |
| Inline-SVG lattice in hero | Inline-SVG `<pattern>` of a 窗棂 window lattice with nested 回-fret squares, same opacity range |
| 3 px gradient footer rule | Same rule, Chinese colours (cinnabar, gold, tea brown) |
| Round CSS bullets | CSS glyph bullets (之) with `content: ... / ""` |
| Old divider (hairline, emblem, hairline) | `<hr>`: Great Wall run with a watchtower in the middle |
| Old hero roof crest | Hero bottom edge cut into battlements; footer city-gate silhouette |
| Old pavilion badge | Not used. The seal (印章) mark in the header takes its place at 28 px |

### 1.3 kwanminlee (`profkwanminlee.github.io`)

- `_includes/sidebar.html` and CSS 625-760: flex page, sidebar `--sidebar-width: 250px`, gap 3 rem, sticky; avatar 175 px; name; alternate-language name line (`author__korean`); title lines; a "Connect" button that collapses the link list on mobile; icon links (Scholar, ORCID, profile, LinkedIn). **Take**: sidebar content model and the mobile collapse.
- `_data/hero_images.yml`: one banner per page slug, home included. **Take**: per-page banner map, plus front matter override.
- `_includes/theme-toggle.html`, `app.js`: `html.dark-mode` or `light-mode` class, `localStorage('site_theme')`, set in `<head>` before paint. **Take**: the pattern, with a `data-theme` attribute instead of classes and the system preference as the first default.
- Floating theme toggle (58 px) and jump-to-top. **Take**: the idea; our four buttons are one stack.
- Avoid: `position: fixed` masthead, `no-cache` meta tags, dark as the unconditional default.

### 1.4 wenjunzhu (saved Quarto pages, structure only)

- Nav order: Home, CV, Publications, Working Papers, Research, Teaching, Miscellaneous, 中文. A language item sits in the nav; we move it to a floating button.
- `shared-profile.css`: a 260 px profile column on every page, 48 px gap; on mobile only Home keeps the full profile. Portrait circle 200 px, name, role list, icon links, address with a map pin.
- `title-bands.css`: every page starts with a tinted band, 3 px left border, serif H1. We replace the band with the KSL banner hero.
- Home (`.home-main`, `.news-section`): About then News with an "All News" link. The news list is a 16 rem scroll box in the original. **Avoid** the nested scroll area; we use a short list plus a `<details>` for older items.
- CV: a line "My complete CV [PDF]", `<hr>`, uppercase section headings, dates floated right (`.cv-date`), appointments as nested lists. We keep the order and use a CSS grid for dates.
- Publications: search box and Reset, topic filter chips with counts (`aria-pressed`), `role="status"` count, entries `[n]` title, authors (own name bold), venue italic, summary, resource links `DOI · SSRN · PDF`, topic chips, optional figure to the right with a caption.
- Research: "Research Interest" then bullet areas, then grants as lists. Teaching: one table, columns Course, Program, Semester, Latest Evaluation, in a keyboard-focusable scroll region (`tabindex="0" role="region"`).
- **MISCELLANEOUS** (`MISCELLANEOUS – Wenjun Zhu.html`): no cards and no images. A run of bold-italic run-in labels (Programming Languages, Hobbies, Favorite Books, Idol, Favorite TV Series), each followed by a short bullet list; items carry a Wikipedia link; one quotation (a classical poem) is set as plain paragraphs after an item. Date of birth appears there; **we leave that out** (privacy, supervisor G-9). Our Miscellaneous page keeps this shape (section 5.12).
- Chinese page `/zh/`: `lang="zh-Hans"`, body 1.04 to 1.06 rem, line-height 1.65 to 1.95, weight 300 lightened to 400, headings weight 500. **Take**: CJK line-height and weight. **Avoid**: a second copy of every page (we swap in place, section 8).
- Fonts: Pragati Narrow and Roboto self-hosted, CJK from the system stack (`PingFang SC`, `Microsoft YaHei`). **Take**: the system-CJK approach.

### 1.5 Site Studio (summary of what the design must respect; A2 owns the details)

- Per-site JSON gives `accent {light, dark}`, `theme.layout` (CSS variables with min and max, e.g. `--container-max`, `--header-height`), `theme.selectors`, `theme.file`, `frontMatter` fields (including `hero_image` and `hero_crop`), `cards` (a CSS selector per insertable card such as news, person, publication) and `bullets` (list classes whose style is reused). Studio renders the site's own CSS in its canvas, so CSS-only motifs show in the editor at no cost, and anything baked into page content would be edited by hand. This is why motifs are in CSS.
- Class names in this spec that Studio `cards` and `bullets` entries should reference: `.news-item`, `.news-cutting`, `.pub`, `.media-card`, `.person-card`, `.timeline__item`, `.misc-group`, `ul:not([class])` (bare Markdown lists get the bullet).

---

## 2. Colour

### 2.1 Concept

- **Day, 宣纸 (xuānzhǐ) rice paper.** Warm off-white canvas `#FBF6EA`, white-warm cards `#FFFCF5`, sand bands `#F5EEDD`. Ink text is warm black `#261C16`.
- **Night, 墨 (mò) ink.** Brown-black canvas `#16110E`, cards `#221A15`. Text is parchment `#F0E6D2`. Accent colours are lightened versions (coral cinnabar `#F07A67`, lamp-gold `#E2B24A`) because dark red fails on a dark ground.
- **One primary.** Cinnabar 朱砂 for links, active states, hanzi chips, buttons. Gold 金 for rules, frames and motifs (decoration). Imperial yellow 明黄 for selection highlight. Persimmon 柿橙, bamboo 竹青 and tea 茶褐 only for category chips, charts' secondary series and timeline marks. Yellow-green 柳黄 is a decoration colour for the palette strip and a single accent in the hero lattice; it never carries text.
- **Spectrum used for chips and tags** (red to yellow-green): 朱砂 cinnabar, 柿橙 persimmon, 金 gold, 柳黄/竹青 bamboo, 茶褐 tea brown.

**Why this flatters the portrait** (`profile.jpg`, 991 x 1200 as viewed): cool silver-blue studio backdrop, navy blazer, black hair, warm peach skin, rose lips, pearl earrings. The palette keeps blue and green out of large areas, so the navy and silver in the photo are the only cool note on the page and the eye lands on her. Cinnabar sits next to the rose of the lips and is the complement of the navy blazer. Gold frames the pearls and skin tone. The photo sits in an arch-shaped frame (a city-gate arch, pure CSS `border-radius: 999px 999px 4px 4px`) with a gold hairline ring on a warm card, so the grey backdrop reads as a deliberate window. Rendered with the real photo in the sidebar card on 2026-12-03 (day theme, Chromium screenshot): the arch crop, gold ring and cinnabar chips sit well with it. The night theme was not rendered with the photo; start with `filter: brightness(.94)` on `.avatar` in dark and check by eye.

### 2.2 Palette

| Name | Chinese | Token (day / night) | Role |
|---|---|---|---|
| Rice paper | 宣纸 | `--color-canvas` `#FBF6EA` / `#16110E` | page background |
| Card | 素笺 | `--color-surface` `#FFFCF5` / `#221A15` | cards, inputs, dropdowns |
| Sand band | 米色 | `--color-surface-warm` `#F5EEDD` / `#1B1410` | sidebar wells, table heads, quote background |
| Tint | 浅驼 | `--color-surface-tint` `#ECE1C8` / `#2C221B` | hover rows, avatar placeholder |
| Ink | 墨 | `--color-ink` `#261C16` / `#F0E6D2` | body text, headings |
| Cinnabar | 朱砂 | `--color-primary` `#A3261B` / `#F07A67` | links, active nav, buttons, chips, seal |
| Deep cinnabar | 绛 | `--color-red-deep` `#7F1D14` / `#FF9A88` | hover, focus ring (day) |
| Imperial yellow | 明黄 | `--color-imperial` `#F0C03A` / `#F5CD52` | selection background, kicker on dark; decoration |
| Gold | 金 | `--color-yellow-gold` `#D9A521` / `#E2B24A` | rules, frames, motif strokes; decoration |
| Gold ink | 古金 | `--color-gold-ink` `#7A5A0A` / `#E2B24A` | gold used as text |
| Persimmon | 柿橙 | `--color-orange` `#A8460E` / `#F29A52` | text-safe orange |
| Bamboo | 竹青 | `--color-green` `#4E6A25` / `#A9C46A` | text-safe green |
| Willow | 柳黄 | `--color-willow` `#A7B84A` / `#B9CC6A` | decoration only |
| Tea brown | 茶褐 | `--color-brown-medium` `#6E4B35` / `#C9A27E` | outlet chips, grant marks |
| Wall | 墙 | `--motif-wall` `#8C6E4A` / `#C9A27E` | Great Wall and gate silhouettes |

### 2.3 Tokens (`assets/css/tokens.css`) **tested**

Names follow KSL. New names are `--color-on-primary`, `--color-imperial`, `--color-gold-ink`, `--color-orange`, `--color-green`, `--color-willow`, `--color-control-border`, `--color-focus`, `--motif-*`, `--scrim-rgb`, `--footer-*`, `--bullet-char`. Dark values live in one block so Studio's theme panel edits two selectors (`:root`, `:root[data-theme="dark"]`).

```css
/* tokens.css — KSL token names; day = 宣纸 rice paper, night = 墨 ink */
:root {
  color-scheme: light;
  /* surfaces */
  --color-canvas: #FBF6EA;        /* 宣纸 page background */
  --color-surface: #FFFCF5;       /* cards */
  --color-surface-warm: #F5EEDD;  /* bands, sidebar, table head */
  --color-surface-tint: #ECE1C8;  /* hover rows, chips on warm */
  /* ink */
  --color-ink: #261C16;           /* 墨 body text, headings */
  --color-ink-muted: #3E3028;     /* secondary text */
  --color-ink-faint: #66554A;     /* meta, dates, placeholders */
  --color-ink-inverse: #FBF6EA;
  /* primary: 朱砂 cinnabar */
  --color-primary: #A3261B;
  --color-red: #A3261B;
  --color-red-deep: #7F1D14;
  --color-red-soft: #FAEAE4;
  --color-red-border: rgba(163, 38, 27, 0.28);
  --color-on-primary: #FFF8EC;
  /* warm accents (kept under KSL names) */
  --color-yellow-gold: #D9A521;   /* 金 decorative strokes, rules */
  --color-yellow-light: #FAF0D0;
  --color-yellow-border: rgba(217, 165, 33, 0.38);
  --color-imperial: #F0C03A;      /* 明黄 highlight, selection, kicker on dark */
  --color-gold-ink: #7A5A0A;      /* gold usable as text */
  --color-orange: #A8460E;        /* 柿橙 text-safe persimmon (decor: #C8591A) */
  --color-green: #4E6A25;         /* 竹青 bamboo */
  --color-willow: #A7B84A;        /* 柳黄 yellow-green, decor only */
  --color-brown-deep: #4A2E1B;    /* 茶褐 */
  --color-brown-medium: #6E4B35;
  --color-brown-soft: #9A7B5C;
  --color-brown-tint: #F5EEE4;
  /* lines & controls */
  --color-border: #E2D5B8;
  --color-border-dark: #CDBB93;
  --color-border-subtle: #EBE0C8;
  --color-control-border: #8F7A62;
  --color-focus: #7F1D14;
  /* motif colours */
  --motif-stroke: var(--color-yellow-gold);
  --motif-wall: #8C6E4A;
  --motif-opacity: 1;
  /* selection */
  --color-selection-bg: #F0C03A; --color-selection-text: #261C16;
  /* scrim (hero) — rgb triplet so alpha can vary */
  --scrim-rgb: 22, 14, 10;
  --hero-scrim-opacity: 0.62;     /* >= .60 keeps white text >= 4.5:1 on a white photo */
  /* footer is dark in both themes (as KSL) */
  --footer-bg: linear-gradient(180deg, #2F251E 0%, #221A15 10%, #171412 24%, #171412 100%);
  --footer-text: #ECE8E3; --footer-link: #E2B24A;
  /* type */
  /* Latin: self-hosted Plus Jakarta Sans. CJK: system fonts only (no web CJK body font, nothing to download). */
  --font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
                 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Noto Sans SC', sans-serif;
  /* Decorative hanzi (markers, ghost glyph, seal): ~30-glyph self-hosted subset, then system serif CJK */
  --font-zh: 'CL Hanzi', 'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Noto Serif SC', 'SimSun', serif;
  --bullet-char: "之";
  /* layout (Site Studio theme panel edits these) */
  --container-max: 1240px; --header-height: 76px; --sidebar-width: 260px;
  --radius-xs: 3px; --radius-sm: 4px; --radius-md: 6px;
  --shadow-subtle: 0 1px 4px rgba(60, 40, 20, .06);
  --shadow-card: 0 2px 8px rgba(60, 40, 20, .08);
  --shadow-hover: 0 4px 16px rgba(60, 40, 20, .12);
  --transition-fast: .18s ease; --transition-smooth: .28s cubic-bezier(.16, 1, .3, 1);
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --color-canvas: #16110E; --color-surface: #221A15; --color-surface-warm: #1B1410; --color-surface-tint: #2C221B;
  --color-ink: #F0E6D2; --color-ink-muted: #DCCFB8; --color-ink-faint: #B9AA95; --color-ink-inverse: #16110E;
  --color-primary: #F07A67; --color-red: #F07A67; --color-red-deep: #FF9A88; --color-red-soft: #33201B; --color-red-border: rgba(240,122,103,.35);
  --color-on-primary: #1A100C;
  --color-yellow-gold: #E2B24A; --color-yellow-light: #2D2415; --color-yellow-border: rgba(226,178,74,.4);
  --color-imperial: #F5CD52; --color-gold-ink: #E2B24A; --color-orange: #F29A52; --color-green: #A9C46A; --color-willow: #B9CC6A;
  --color-brown-deep: #E0C9A6; --color-brown-medium: #C9A27E; --color-brown-soft: #9C7E62; --color-brown-tint: #2A2018;
  --color-border: #3A2E26; --color-border-dark: #54443A; --color-border-subtle: #2E241D; --color-control-border: #8A7868; --color-focus: #F5CD52;
  --motif-wall: #C9A27E; --motif-opacity: .8;
  --color-selection-bg: #E2B24A; --color-selection-text: #16110E;
  --scrim-rgb: 10, 7, 5; --hero-scrim-opacity: 0.66;
  --footer-bg: linear-gradient(180deg, #221A15 0%, #17120F 10%, #100C0A 24%, #100C0A 100%);
  --shadow-subtle: 0 1px 4px rgba(0,0,0,.4); --shadow-card: 0 2px 8px rgba(0,0,0,.45); --shadow-hover: 0 4px 16px rgba(0,0,0,.55);
}
```

Theme switching (`<head>`, before the stylesheet; **untested sketch**):

```html
<script>
  (function () {
    try {
      var t = localStorage.getItem('cl_theme');
      if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', t);
      var l = localStorage.getItem('cl_lang') || new URLSearchParams(location.search).get('lang');
      if (l === 'zh') { document.documentElement.setAttribute('data-lang', 'zh'); document.documentElement.lang = 'zh-Hans'; }
    } catch (e) { document.documentElement.setAttribute('data-theme', 'light'); }
  })();
</script>
```

**Attribute contract (the same text in every report and in Studio's skeleton).** `<html lang="en" data-theme="light">` or `data-theme="dark"`; the language switch adds `data-lang="zh"` and sets `lang="zh-Hans"`. Selectors are exactly `:root` and `:root[data-theme="dark"]`. Not used: `html.dark-mode`, `data-theme="night"`, or any class-based variant.

Without JavaScript, and inside Studio's canvas (which may not run the head script), the page must still follow the operating system. So `tokens.css` carries the dark values a second time, verbatim, inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }` directly after the `:root[data-theme="dark"]` block (a Sass mixin would avoid the duplicate; plain CSS is the default here). A QA step diffs the two blocks (section 10, item 11). Studio's theme panel lists both selectors.

### 2.4 `_data/theme.yml` (KSL mechanism plus ornament switches) **untested**

```yaml
active_palette: cinnabar          # cinnabar | bamboo | persimmon  (Studio theme panel switches this)
base_font_size: 16px
ornaments:                        # KSL acb0d5c idea: each placement can be switched off
  level: subtle                   # none | subtle | full  (full = footer gate and clouds on 404 too)
  header_rule: true               # 2 px cinnabar bottom border of the navbar
  hero_lattice: true
  hero_battlement_edge: true
  heading_accent: true
  wall_separators: true           # <hr> becomes the Great Wall
  hanzi_markers: true             # section chips, glyph bullets
  corner_ornaments: true          # profile card corners
  footer_gate: true
  hanzi_font: subset              # subset (CL Hanzi webfont) | system
effects:
  enable_parallax: false          # KSL default true; subtle sites read better without it
  hero_scrim_opacity: 0.62        # never below 0.60 (see contrast table)
palettes:
  cinnabar: {}                    # defaults in tokens.css
  bamboo:
    vars:
      ":root": {"--color-primary": "#4E6A25", "--color-red": "#4E6A25", "--color-red-deep": "#35491A", "--color-focus": "#35491A"}
      ":root[data-theme=\"dark\"]": {"--color-primary": "#A9C46A", "--color-red": "#A9C46A", "--color-red-deep": "#C5DB8A"}
  persimmon:
    vars:
      ":root": {"--color-primary": "#A8460E", "--color-red": "#A8460E", "--color-red-deep": "#7C3309", "--color-focus": "#7C3309"}
      ":root[data-theme=\"dark\"]": {"--color-primary": "#F29A52", "--color-red": "#F29A52", "--color-red-deep": "#FFB878"}
```

`theme-vars.html` emits `<body class="orn-wall orn-hanzi ...">` from `ornaments`, and the CSS gates each motif on those classes (e.g. `.orn-wall hr`). The alternate palettes' primaries pass AA (section 2.5, "Shared surfaces").

### 2.5 WCAG 2.2 AA contrast

Method: relative luminance per WCAG 2; text needs 4.5:1 (3:1 for 24 px+ or 19 px bold+), non-text UI and focus indicators 3:1. Ratios computed with a Python script on 2026-12-03 (tint backgrounds computed as `color-mix(in srgb, colour 10%, surface)`, channel-wise in gamma space, as the CSS does). **No FAIL rows remain.** Day and night values are separate tokens by design: the last column of the first table shows that one hex cannot serve both themes.

**Every palette colour on its own theme's surfaces, and why the tokens differ by theme**

| Token | Day hex | Day: canvas / surface / warm / tint | Night hex | Night: canvas / surface / warm / tint | Text-safe | Same hex on the other theme's canvas |
|---|---|---|---|---|---|---|
| `--color-ink` | `#261C16` | 15.45 / 16.26 / 14.41 / 12.83 | `#F0E6D2` | 15.13 / 13.82 / 14.69 / 12.54 | yes (all >= 4.5) | day hex on night canvas 1.12; night hex on day canvas 1.15 |
| `--color-ink-muted` | `#3E3028` | 11.74 / 12.36 / 10.95 / 9.75 | `#DCCFB8` | 12.19 / 11.14 / 11.84 / 10.11 | yes (all >= 4.5) | day hex on night canvas 1.48; night hex on day canvas 1.43 |
| `--color-ink-faint` | `#66554A` | 6.57 / 6.92 / 6.13 / 5.46 | `#B9AA95` | 8.25 / 7.54 / 8.01 / 6.84 | yes (all >= 4.5) | day hex on night canvas 2.64; night hex on day canvas 2.11 |
| `--color-primary / --color-red (cinnabar 朱砂)` | `#A3261B` | 6.83 / 7.19 / 6.37 / 5.67 | `#F07A67` | 6.86 / 6.27 / 6.66 / 5.69 | yes (all >= 4.5) | day hex on night canvas 2.54; night hex on day canvas 2.53 |
| `--color-red-deep (hover)` | `#7F1D14` | 9.32 / 9.81 / 8.69 / 7.74 | `#FF9A88` | 9.13 / 8.34 / 8.86 / 7.57 | yes (all >= 4.5) | day hex on night canvas 1.86; night hex on day canvas 1.90 |
| `--color-orange (柿橙, text-safe)` | `#A8460E` | 5.49 / 5.78 / 5.12 / 4.56 | `#F29A52` | 8.49 / 7.76 / 8.25 / 7.04 | yes (all >= 4.5) | day hex on night canvas 3.17; night hex on day canvas 2.05 |
| `--color-gold-ink (金, text-safe)` | `#7A5A0A` | 5.91 / 6.22 / 5.51 / 4.91 | `#E2B24A` | 9.55 / 8.72 / 9.27 / 7.92 | yes (all >= 4.5) | day hex on night canvas 2.94; night hex on day canvas 1.82 |
| `--color-green (竹青 bamboo)` | `#4E6A25` | 5.71 / 6.01 / 5.32 / 4.74 | `#A9C46A` | 9.63 / 8.80 / 9.35 / 7.98 | yes (all >= 4.5) | day hex on night canvas 3.04; night hex on day canvas 1.80 |
| `--color-brown-medium (茶褐)` | `#6E4B35` | 7.16 / 7.53 / 6.67 / 5.94 | `#C9A27E` | 7.99 / 7.30 / 7.76 / 6.62 | yes (all >= 4.5) | day hex on night canvas 2.43; night hex on day canvas 2.17 |
| `--color-brown-deep` | `#4A2E1B` | 11.47 / 12.07 / 10.69 / 9.52 | `#E0C9A6` | 11.67 / 10.66 / 11.33 / 9.67 | yes (all >= 4.5) | day hex on night canvas 1.52; night hex on day canvas 1.49 |
| `--color-yellow-gold (金, decor)` | `#D9A521` | 2.08 / 2.19 / 1.94 / 1.73 | `#E2B24A` | 9.55 / 8.72 / 9.27 / 7.92 | NO: decorative only | day hex on night canvas 8.35; night hex on day canvas 1.82 |
| `--color-imperial (明黄, decor)` | `#F0C03A` | 1.58 / 1.67 / 1.48 / 1.31 | `#F5CD52` | 12.26 / 11.20 / 11.90 / 10.16 | NO: decorative only | day hex on night canvas 10.98; night hex on day canvas 1.42 |
| `--color-willow (柳黄, decor)` | `#A7B84A` | 2.03 / 2.14 / 1.89 / 1.68 | `#B9CC6A` | 10.63 / 9.71 / 10.32 / 8.81 | NO: decorative only | day hex on night canvas 8.56; night hex on day canvas 1.64 |
| `--motif-wall (墙, decor)` | `#8C6E4A` | 4.38 / 4.61 / 4.09 / 3.64 | `#C9A27E` | 7.99 / 7.30 / 7.76 / 6.62 | NO: decorative only | day hex on night canvas 3.97; night hex on day canvas 2.17 |

**Day: text pairs**

| Pair (foreground on background) | Hex | Ratio | Needs | Result |
|---|---|---|---|---|
| ink on canvas | `#261C16` on `#FBF6EA` | 15.45 | 4.5 | PASS |
| ink-muted on canvas | `#3E3028` on `#FBF6EA` | 11.74 | 4.5 | PASS |
| ink-faint on canvas | `#66554A` on `#FBF6EA` | 6.57 | 4.5 | PASS |
| primary (links, active nav) on canvas | `#A3261B` on `#FBF6EA` | 6.83 | 4.5 | PASS |
| red-deep (link hover) on canvas | `#7F1D14` on `#FBF6EA` | 9.32 | 4.5 | PASS |
| ink on surface | `#261C16` on `#FFFCF5` | 16.26 | 4.5 | PASS |
| ink-muted on surface | `#3E3028` on `#FFFCF5` | 12.36 | 4.5 | PASS |
| ink-faint on surface | `#66554A` on `#FFFCF5` | 6.92 | 4.5 | PASS |
| primary (links, active nav) on surface | `#A3261B` on `#FFFCF5` | 7.19 | 4.5 | PASS |
| red-deep (link hover) on surface | `#7F1D14` on `#FFFCF5` | 9.81 | 4.5 | PASS |
| ink on surface-warm | `#261C16` on `#F5EEDD` | 14.41 | 4.5 | PASS |
| ink-muted on surface-warm | `#3E3028` on `#F5EEDD` | 10.95 | 4.5 | PASS |
| ink-faint on surface-warm | `#66554A` on `#F5EEDD` | 6.13 | 4.5 | PASS |
| primary (links, active nav) on surface-warm | `#A3261B` on `#F5EEDD` | 6.37 | 4.5 | PASS |
| red-deep (link hover) on surface-warm | `#7F1D14` on `#F5EEDD` | 8.69 | 4.5 | PASS |
| ink on surface-tint | `#261C16` on `#ECE1C8` | 12.83 | 4.5 | PASS |
| ink-muted on surface-tint | `#3E3028` on `#ECE1C8` | 9.75 | 4.5 | PASS |
| ink-faint on surface-tint | `#66554A` on `#ECE1C8` | 5.46 | 4.5 | PASS |
| primary (links, active nav) on surface-tint | `#A3261B` on `#ECE1C8` | 5.67 | 4.5 | PASS |
| red-deep (link hover) on surface-tint | `#7F1D14` on `#ECE1C8` | 7.74 | 4.5 | PASS |
| orange (text-safe) on canvas | `#A8460E` on `#FBF6EA` | 5.49 | 4.5 | PASS |
| gold-ink on canvas | `#7A5A0A` on `#FBF6EA` | 5.91 | 4.5 | PASS |
| green on canvas | `#4E6A25` on `#FBF6EA` | 5.71 | 4.5 | PASS |
| brown-medium on canvas | `#6E4B35` on `#FBF6EA` | 7.16 | 4.5 | PASS |
| orange (text-safe) on surface | `#A8460E` on `#FFFCF5` | 5.78 | 4.5 | PASS |
| gold-ink on surface | `#7A5A0A` on `#FFFCF5` | 6.22 | 4.5 | PASS |
| green on surface | `#4E6A25` on `#FFFCF5` | 6.01 | 4.5 | PASS |
| brown-medium on surface | `#6E4B35` on `#FFFCF5` | 7.53 | 4.5 | PASS |
| green on surface-tint | `#4E6A25` on `#ECE1C8` | 4.74 | 4.5 | PASS |

**Day: components and UI**

| Pair (foreground on background) | Hex | Ratio | Needs | Result |
|---|---|---|---|---|
| on-primary on primary (buttons, seal, 新 tag, hanzi chip) | `#FFF8EC` on `#A3261B` | 6.98 | 4.5 | PASS |
| on-primary on red-deep (button hover) | `#FFF8EC` on `#7F1D14` | 9.52 | 4.5 | PASS |
| red chip text on its 10% tint over surface | `#A3261B` on `#F6E7DF` | 6.11 | 4.5 | PASS |
| orange chip text on its 10% tint over surface | `#A8460E` on `#F6EADE` | 5.00 | 4.5 | PASS |
| gold chip text on its 10% tint over surface | `#7A5A0A` on `#FBF3E0` | 5.77 | 4.5 | PASS |
| green chip text on its 10% tint over surface | `#4E6A25` on `#EDEDE0` | 5.21 | 4.5 | PASS |
| brown chip text on its 10% tint over surface | `#6E4B35` on `#F0EAE2` | 6.46 | 4.5 | PASS |
| selection text on selection bg | `#261C16` on `#F0C03A` | 9.77 | 4.5 | PASS |
| control border on canvas (UI, 3:1) | `#8F7A62` on `#FBF6EA` | 3.80 | 3 | PASS |
| control border on surface (UI, 3:1) | `#8F7A62` on `#FFFCF5` | 4.00 | 3 | PASS |
| focus ring on canvas (3:1) | `#7F1D14` on `#FBF6EA` | 9.32 | 3 | PASS |
| focus ring on surface (3:1) | `#7F1D14` on `#FFFCF5` | 9.81 | 3 | PASS |
| focus ring on surface-warm (3:1) | `#7F1D14` on `#F5EEDD` | 8.69 | 3 | PASS |

**Night: text pairs**

| Pair (foreground on background) | Hex | Ratio | Needs | Result |
|---|---|---|---|---|
| ink on canvas | `#F0E6D2` on `#16110E` | 15.13 | 4.5 | PASS |
| ink-muted on canvas | `#DCCFB8` on `#16110E` | 12.19 | 4.5 | PASS |
| ink-faint on canvas | `#B9AA95` on `#16110E` | 8.25 | 4.5 | PASS |
| primary (links, active nav) on canvas | `#F07A67` on `#16110E` | 6.86 | 4.5 | PASS |
| red-deep (link hover) on canvas | `#FF9A88` on `#16110E` | 9.13 | 4.5 | PASS |
| ink on surface | `#F0E6D2` on `#221A15` | 13.82 | 4.5 | PASS |
| ink-muted on surface | `#DCCFB8` on `#221A15` | 11.14 | 4.5 | PASS |
| ink-faint on surface | `#B9AA95` on `#221A15` | 7.54 | 4.5 | PASS |
| primary (links, active nav) on surface | `#F07A67` on `#221A15` | 6.27 | 4.5 | PASS |
| red-deep (link hover) on surface | `#FF9A88` on `#221A15` | 8.34 | 4.5 | PASS |
| ink on surface-warm | `#F0E6D2` on `#1B1410` | 14.69 | 4.5 | PASS |
| ink-muted on surface-warm | `#DCCFB8` on `#1B1410` | 11.84 | 4.5 | PASS |
| ink-faint on surface-warm | `#B9AA95` on `#1B1410` | 8.01 | 4.5 | PASS |
| primary (links, active nav) on surface-warm | `#F07A67` on `#1B1410` | 6.66 | 4.5 | PASS |
| red-deep (link hover) on surface-warm | `#FF9A88` on `#1B1410` | 8.86 | 4.5 | PASS |
| ink on surface-tint | `#F0E6D2` on `#2C221B` | 12.54 | 4.5 | PASS |
| ink-muted on surface-tint | `#DCCFB8` on `#2C221B` | 10.11 | 4.5 | PASS |
| ink-faint on surface-tint | `#B9AA95` on `#2C221B` | 6.84 | 4.5 | PASS |
| primary (links, active nav) on surface-tint | `#F07A67` on `#2C221B` | 5.69 | 4.5 | PASS |
| red-deep (link hover) on surface-tint | `#FF9A88` on `#2C221B` | 7.57 | 4.5 | PASS |
| orange (text-safe) on canvas | `#F29A52` on `#16110E` | 8.49 | 4.5 | PASS |
| gold-ink on canvas | `#E2B24A` on `#16110E` | 9.55 | 4.5 | PASS |
| green on canvas | `#A9C46A` on `#16110E` | 9.63 | 4.5 | PASS |
| brown-medium on canvas | `#C9A27E` on `#16110E` | 7.99 | 4.5 | PASS |
| orange (text-safe) on surface | `#F29A52` on `#221A15` | 7.76 | 4.5 | PASS |
| gold-ink on surface | `#E2B24A` on `#221A15` | 8.72 | 4.5 | PASS |
| green on surface | `#A9C46A` on `#221A15` | 8.80 | 4.5 | PASS |
| brown-medium on surface | `#C9A27E` on `#221A15` | 7.30 | 4.5 | PASS |
| green on surface-tint | `#A9C46A` on `#2C221B` | 7.98 | 4.5 | PASS |

**Night: components and UI**

| Pair (foreground on background) | Hex | Ratio | Needs | Result |
|---|---|---|---|---|
| on-primary on primary (buttons, seal, 新 tag, hanzi chip) | `#1A100C` on `#F07A67` | 6.84 | 4.5 | PASS |
| on-primary on red-deep (button hover; red-deep is the lighter coral #FF9A88) | `#1A100C` on `#FF9A88` | 9.11 | 4.5 | PASS |
| red chip text on its 10% tint over surface | `#F07A67` on `#37241D` | 5.36 | 4.5 | PASS |
| orange chip text on its 10% tint over surface | `#F29A52` on `#37271B` | 6.48 | 4.5 | PASS |
| gold chip text on its 10% tint over surface | `#E2B24A` on `#35291A` | 7.21 | 4.5 | PASS |
| green chip text on its 10% tint over surface | `#A9C46A` on `#302B1E` | 7.24 | 4.5 | PASS |
| brown chip text on its 10% tint over surface | `#C9A27E` on `#332820` | 6.11 | 4.5 | PASS |
| selection text on selection bg | `#16110E` on `#E2B24A` | 9.55 | 4.5 | PASS |
| control border on canvas (UI, 3:1) | `#8A7868` on `#16110E` | 4.43 | 3 | PASS |
| control border on surface (UI, 3:1) | `#8A7868` on `#221A15` | 4.05 | 3 | PASS |
| focus ring on canvas (3:1) | `#F5CD52` on `#16110E` | 12.26 | 3 | PASS |
| focus ring on surface (3:1) | `#F5CD52` on `#221A15` | 11.20 | 3 | PASS |
| focus ring on surface-warm (3:1) | `#F5CD52` on `#1B1410` | 11.90 | 3 | PASS |

**Shared surfaces (hero, footer, floating buttons, alternate palettes)**

| Pair (foreground on background) | Hex | Ratio | Needs | Result |
|---|---|---|---|---|
| hero: white title on scrim .62 over a pure-white photo (worst case) | `#FFFFFF` on `#6F6A67` | 5.34 | 4.5 | PASS |
| hero: white on scrim .60 over pure white (minimum allowed) | `#FFFFFF` on `#736E6C` | 5.03 | 4.5 | PASS |
| hero: kicker #FFF8EC on scrim .62 over white | `#FFF8EC` on `#6F6A67` | 5.06 | 4.5 | PASS |
| hero night scrim .66 (10,7,5) white title over white photo | `#FFFFFF` on `#5D5B5A` | 6.75 | 4.5 | PASS |
| footer text #ECE8E3 on #171412 | `#ECE8E3` on `#171412` | 15.03 | 4.5 | PASS |
| footer link #E2B24A on #171412 | `#E2B24A` on `#171412` | 9.34 | 4.5 | PASS |
| footer muted #B9AA95 on #171412 | `#B9AA95` on `#171412` | 8.07 | 4.5 | PASS |
| FAB day: icon #FBF6EA on ink #261C16 | `#FBF6EA` on `#261C16` | 15.45 | 3 | PASS |
| FAB night: icon gold #E2B24A on surface #221A15 | `#E2B24A` on `#221A15` | 8.72 | 3 | PASS |
| FAB hover night: on-primary on coral | `#1A100C` on `#F07A67` | 6.84 | 3 | PASS |
| tooltip day: canvas text on ink | `#FBF6EA` on `#261C16` | 15.45 | 4.5 | PASS |
| tooltip night: ink-inverse #16110E on ink #F0E6D2 | `#16110E` on `#F0E6D2` | 15.13 | 4.5 | PASS |
| alt palette bamboo (day): on-primary #FFF8EC on #4E6A25 | `#FFF8EC` on `#4E6A25` | 5.83 | 4.5 | PASS |
| alt palette bamboo (day): #4E6A25 on canvas | `#4E6A25` on `#FBF6EA` | 5.71 | 4.5 | PASS |
| alt palette persimmon (day): on-primary on #A8460E | `#FFF8EC` on `#A8460E` | 5.61 | 4.5 | PASS |
| alt palette persimmon (day): #A8460E on canvas | `#A8460E` on `#FBF6EA` | 5.49 | 4.5 | PASS |
| alt palette bamboo (night): #A9C46A on canvas #16110E | `#A9C46A` on `#16110E` | 9.63 | 4.5 | PASS |
| alt palette persimmon (night): #F29A52 on canvas #16110E | `#F29A52` on `#16110E` | 8.49 | 4.5 | PASS |

Component pairs added by the final component set:

| Pair | Hex | Ratio | Needs | Result |
|---|---|---|---|---|
| Day: outlet chip text (brown-medium on brown-tint) | `#6E4B35` on `#F5EEE4` | 6.70 | 4.5 | PASS |
| Day: quote text (ink-muted on surface-warm) | `#3E3028` on `#F5EEDD` | 10.95 | 4.5 | PASS |
| Day: dropdown link (ink on surface) | `#261C16` on `#FFFCF5` | 16.26 | 4.5 | PASS |
| Day: dropdown hover (primary on surface-warm) | `#A3261B` on `#F5EEDD` | 6.37 | 4.5 | PASS |
| Day: news date / meta (ink-faint on canvas) | `#66554A` on `#FBF6EA` | 6.57 | 4.5 | PASS |
| Day: timeline grant mark glyph (on-primary on brown-medium) | `#FFF8EC` on `#6E4B35` | 7.31 | 4.5 | PASS |
| Night: outlet chip text (brown-medium on brown-tint) | `#C9A27E` on `#2A2018` | 6.79 | 4.5 | PASS |
| Night: quote text (ink-muted on surface-warm) | `#DCCFB8` on `#1B1410` | 11.84 | 4.5 | PASS |
| Night: dropdown link (ink on surface) | `#F0E6D2` on `#221A15` | 13.82 | 4.5 | PASS |
| Night: dropdown hover (primary on surface-warm) | `#F07A67` on `#1B1410` | 6.66 | 4.5 | PASS |
| Night: news date / meta (ink-faint on canvas) | `#B9AA95` on `#16110E` | 8.25 | 4.5 | PASS |
| Night: timeline grant mark glyph (#16110E on gold) | `#16110E` on `#E2B24A` | 9.55 | 4.5 | PASS |

**Decorative colours** (exempt from contrast; they never carry information alone):

| Decorative colour | Day on canvas | Night on canvas |
|---|---|---|
| --color-yellow-gold (rules, frames) | `#D9A521` 2.08 | `#E2B24A` 9.55 |
| --color-imperial | `#F0C03A` 1.58 | `#F5CD52` 12.26 |
| --color-willow | `#A7B84A` 2.03 | `#B9CC6A` 10.63 |
| --motif-wall | `#8C6E4A` 4.38 | `#C9A27E` 7.99 |
| --color-border | `#E2D5B8` 1.35 | `#3A2E26` 1.43 |

Rules that make the table true:

1. Gold, imperial yellow, willow and wall colours are only used for rules, frames, motifs and the hero lattice. A gold *label* uses `--color-gold-ink`.
2. Focus rings use `outline: 3px solid var(--color-focus); outline-offset: 3px`. The offset puts the ring on the page, not on a filled button (focus ring on primary fails at 1.4 to 1.8:1, so never `outline-offset: 0` on filled controls).
3. Hero text: white on a scrim of at least 0.60 alpha keeps 5.03:1 even over a pure-white photo. KSL's lighter scrim (0.12 to 0.34 plus text-shadow) cannot guarantee this. The scrim is a left-to-right gradient (0.62 at the text, 0.28 at the far right) so the image stays visible on the right.
4. Placeholder text uses `--color-ink-faint` (6.9:1 day, 7.5:1 night on surface).
5. Links are underlined (1 px, 2 px on hover) in body text, so colour is not the only cue. Nav links are not underlined; the active page gets the crenel accent plus `aria-current="page"`.
6. Chips never rely on hue alone: each has a text label (and a hanzi marker where it adds meaning).

---

## 3. Typography and fonts

### 3.1 Families (KSL uses one sans for everything; we keep that and add Chinese)

| Role | Latin | Chinese | Source |
|---|---|---|---|
| UI, body, headings | **Plus Jakarta Sans** (KSL's font), weights 400 to 800, italic 400 to 600 | **System CJK**: PingFang SC (Apple), Hiragino Sans GB, Microsoft YaHei (Windows), Noto Sans CJK SC (Android, Linux) | Latin self-hosted; CJK nothing to download |
| Decorative hanzi (section chips, ghost glyph, bullets, seal, `壹贰叁`) | n/a | **`CL Hanzi`**: a self-hosted subset of **Noto Serif SC** Bold containing only the 30 code points listed in section 4.6 (28 decorative characters plus 陈 and 楼), then system serif CJK (Songti SC, STSong, Noto Serif CJK SC, SimSun) | Subset built once, committed |
| Her Chinese name 陈楼 (header, sidebar, seal) | n/a | `CL Hanzi` first (the subset includes 陈 and 楼), then the system serif list in `--font-zh` | n/a |

Why not web CJK body fonts: a full Noto Sans SC is several MB; Google serves it as roughly a hundred `unicode-range` slices, which is fine for Western networks but slow or unreliable from mainland China, and every Chinese page would pull several slices. System fonts cover Mac, iOS, Windows, Android and most Linux with zero requests (supervisor G-6). A `font-display: swap` webfont for Latin only keeps first paint fast.

### 3.2 Self-hosting

Files (all OFL; keep each licence text next to the font in `assets/fonts/`):

```
assets/fonts/PlusJakartaSans-latin-wght.woff2          (variable, latin subset, ~30-45 KB, estimate)
assets/fonts/PlusJakartaSans-Italic-latin-wght.woff2   (optional; used for venue names)
assets/fonts/NotoSerifSC-Bold-hanzi-subset.woff2       (30 glyphs, roughly 10-25 KB, estimate, not measured)
assets/fonts/OFL-PlusJakartaSans.txt, OFL-NotoSerifSC.txt
```

Where from: download the families once from Google Fonts (`fonts.google.com/specimen/Plus+Jakarta+Sans`, `.../Noto+Serif+SC`, "Get font") or the npm package `@fontsource-variable/plus-jakarta-sans`. [UNVERIFIED: exact file names inside those downloads; check on download.] Build the subset once with fonttools (`pip install fonttools brotli`; `pyftsubset` exists on the author's Mac at `/opt/homebrew/bin/pyftsubset`, not run here because no Noto SC source file is on disk):

```bash
# 1. pin the bold weight of the variable font
fonttools varLib.instancer "NotoSerifSC[wght].ttf" wght=700 -o NotoSerifSC-Bold.ttf
# 2. keep only the glyphs in section 4.6 (file hanzi.txt = the 28 decorative characters plus 陈楼, on one line)
pyftsubset NotoSerifSC-Bold.ttf --text-file=hanzi.txt --flavor=woff2 \
  --layout-features='*' --no-hinting --output-file=assets/fonts/NotoSerifSC-Bold-hanzi-subset.woff2
```

```css
/* assets/css/fonts.css */
@font-face { font-family: 'Plus Jakarta Sans'; font-style: normal; font-weight: 400 800; font-display: swap;
  src: url('../fonts/PlusJakartaSans-latin-wght.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'Plus Jakarta Sans'; font-style: italic; font-weight: 400 600; font-display: swap;
  src: url('../fonts/PlusJakartaSans-Italic-latin-wght.woff2') format('woff2'); unicode-range: U+0000-00FF, U+2000-206F; }
/* decorative hanzi only: unicode-range lists exactly the shipped glyphs, so any other Chinese text falls through to system fonts */
@font-face { font-family: 'CL Hanzi'; font-weight: 700; font-display: swap;
  src: local('Noto Serif SC Bold'), url('../fonts/NotoSerifSC-Bold-hanzi-subset.woff2') format('woff2');
  unicode-range: U+4E4B, U+7B80, U+7814, U+65B0, U+6587, U+5386, U+5B66, U+804C, U+8BFE, U+5956, U+8D44, U+8363, U+540C, U+5A92, U+8BBF, U+8BB2, U+8BC4, U+6742, U+520A, U+4F1A, U+4E66, U+7A3F, U+62A5, U+5E08, U+53CB, U+58F9, U+8D30, U+53C1, U+9648, U+697C; }
```

Strategy: Latin and hanzi subset are `<link rel="preload" as="font" type="font/woff2" crossorigin>` only for the Latin file. `font-display: swap` for both. The custom family name `CL Hanzi` avoids a pitfall: if the subset were declared as `Noto Serif SC`, it would shadow the system and Google families for every Chinese glyph (a later `@font-face` with no narrower `unicode-range` wins) and blank out Chinese text that is not in the subset. Set `ornaments.hanzi_font: system` to skip the webfont entirely. Fallback if the subset file is missing: the system serif list in `--font-zh`.

If the user prefers the Google Fonts CDN anyway (their original brief), the same stack works with
`https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400..800;1,400..600&display=swap` set as `font_url` in `theme.yml` (KSL `theme-vars.html` supports it). Not recommended: slow or blocked in mainland China, a third-party request on every page.

### 3.3 Scale (KSL values) and mixed Latin/CJK rules

| Use | Size | Weight | Line-height |
|---|---|---|---|
| Body | 1 rem (16 px) | 400 | 1.65 (Chinese 1.85) |
| Hero title | `clamp(2.2rem, 4.2vw, 3.2rem)`; Home `clamp(2.6rem, 5.5vw, 4.1rem)` | 800 | 1.16, letter-spacing -.02em |
| Hero subtitle | `clamp(1.05rem, 1.9vw, 1.25rem)` | 600 | 1.6 |
| Section title (h2) | `clamp(1.6rem, 3vw, 2.1rem)` | 800 | 1.2 |
| h3 (entry titles) | 1.05 to 1.25 rem | 700 | 1.35 |
| Meta (dates, venues) | .84 to .94 rem | 400 to 500 | 1.5 |
| Nav | 1 rem, weight 650 | | |
| Chips | .72 to .78 rem | 700 | 1 |

Rules for Chinese in a Latin-first layout:

1. `:lang(zh) { line-height: 1.85 }`; headings in Chinese: `letter-spacing: 0` (KSL's `-.02em` crushes CJK), weight 700.
2. Never synthesise italics for Chinese: `:lang(zh) em, :lang(zh) i, :lang(zh) cite { font-style: normal; font-weight: 600 }`; set `font-synthesis: none` on `:lang(zh)`.
3. Measure: Latin paragraphs `max-width: 72ch`; Chinese paragraphs `max-width: 38em` (about 38 characters).
4. `line-break: strict; overflow-wrap: anywhere` on long URLs; do not use `word-break: break-all`.
5. Progressive: `text-autospace: normal` (adds a thin space between Chinese and Latin where supported). No JS for spacing.
6. Publication titles, journal names and author names stay Latin and are never translated (`translate="no"`).
7. Numerals: Plus Jakarta Sans tabular figures (`font-variant-numeric: tabular-nums`) in dates, counts and charts.

---

## 4. Motif library (CSS only, subtle, respectful)

### 4.1 Budget: five placements and nothing else

| # | Placement | Motif | Strength |
|---|---|---|---|
| 1 | Hero banner | 窗棂 lattice pattern (inline SVG layer, as KSL) and a battlement-cut bottom edge | lattice 14 to 26 % stroke alpha at layer opacity .55; battlement is the canvas colour |
| 2 | Headings | 72 x 8 px crenel accent under every h2 and under the page title; hanzi chip before h2 where a section has one | gold, flat |
| 3 | Between text bodies | Markdown `---` (`<hr>`) = Great Wall run with a watchtower in the middle | wall token at 85 % opacity (day), 68 % (night) |
| 4 | Cards and footer | Corner ornament on the profile card (2 corners); city-gate silhouette and wall run in the footer | 85 % gold on card; 22 to 28 % on the dark footer |
| 5 | Lists | Glyph bullet 之 (and per-component hanzi markers) | cinnabar, .74 em |

Not used: flowers, lanterns, dragons, clouds in page content, any multi-colour art, any character with religious or inauspicious meaning. The cloud (祥云) and fret band (回纹) SVGs are in the library for the 404 page and the search dialog top edge only (`ornaments.level: full`).

All motifs are drawn once as SVG paths, stored in `motif-masks.css` as `--m-*` custom properties holding `data:` URIs, and painted with `mask-image` over a `background-color` token. Changing a token recolours them in both themes; Studio never sees them. Rendered and checked in Chromium on 2026-12-03 (light and dark): wall run, tower, accent, gate, corner, seal, cloud, fret.

### 4.2 SVG sources **tested**

Draw rules: 1 px strokes on a .5 grid so lines are crisp at 1x; solid silhouettes use nonzero fill with clockwise solids and counter-clockwise holes (the gate's windows and arches are holes). A mask only reads alpha, so the colour in the source does not matter.

**wall**: Great Wall tile (outline, 24x24, repeat-x)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1'><path d='M0 14.5V8.5H15.5V14.5H24M0 23.5H24M0 19.5H24M6 14.5V19.5M12 14.5V19.5M18 19.5V23.5'/></svg>
```

**battlement**: Battlement fill (solid, 24x10, hero bottom edge)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 10'><path d='M0 10V0H15V5H24V10Z'/></svg>
```

**tower**: Watchtower 敌楼 (solid silhouette, 30x36)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 36'><path d='M3 36V15H27V36ZM0 15Q4 15 7 10Q10 5 15 5Q20 5 23 10Q26 15 30 15Q26 16.5 22 16.5H8Q4 16.5 0 15ZM14 5V1H16V5ZM6.5 24H10.5V18a2 2 0 0 0-4 0ZM13 24H17V18a2 2 0 0 0-4 0ZM19.5 24H23.5V18a2 2 0 0 0-4 0Z'/></svg>
```

**accent**: Heading accent (72x8)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 72 8' fill='none' stroke='black' stroke-width='1'><path d='M0 7.5H6.5V2.5H12.5V7.5H18.5V2.5H24.5V7.5H72'/></svg>
```

**gate**: City gate tower 城楼 (solid, 120x84)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 84'><path d=' M19 18Q29 20 37 14L47 6H73L83 14Q91 20 101 18Q97 25 85 23.5H35Q23 25 19 18Z M47 6Q43 2 45 0Q49 2 50 6Z M73 6Q77 2 75 0Q71 2 70 6Z M58 6V2H62V6Z M32 22H88V33H32Z M3 43Q14 45 23 40L33 32H87L97 40Q106 45 117 43Q113 50 100 48.5H20Q7 50 3 43Z M14 47H106V59H14Z M2 84L5 57H115L118 84ZM21 55H27V51H21ZM33 55H39V51H33ZM45 55H51V51H45ZM57 55H63V51H57ZM69 55H75V51H69ZM81 55H87V51H81ZM93 55H99V51H93ZM37.5 30H42.5V25.5H37.5ZM47.5 30H52.5V25.5H47.5ZM57.5 30H62.5V25.5H57.5ZM67.5 30H72.5V25.5H67.5ZM77.5 30H82.5V25.5H77.5Z M52 84H68V72A8 8 0 0 0 52 72Z M22 84H32V74A5 5 0 0 0 22 74Z M88 84H98V74A5 5 0 0 0 88 74Z'/></svg>
```

**corner**: Corner ornament 窗棂/回纹 (32x32)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none' stroke='black' stroke-width='1.25'><path d='M1 31V1H31'/><path d='M5 27V5H27M9 23V9H23V19H13V13H19'/></svg>
```

**fret**: Fret band 回纹 (12x8, optional)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='black' stroke-width='1'><path d='M1.5 7.5V1.5H10.5V5.5H4.5V3.5H7.5'/></svg>
```

**cloud**: Auspicious cloud 祥云 (64x28, optional)

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 28' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'><path d='M2 24H20C20 24 11 24 11 18C11 13 17 11 20 14C20 9 27 7 30 11C31 7 39 6 41 11C45 10 49 13 47 17C46 20 43 21 41 20'/><path d='M20 24H40C48 24 56 22 60 15C61 12 58 11 57 13'/><path d='M16 19C16 17 19 16 20 18C21 20 18 21 17 20M29 16C29 14 32 13 33 15C34 17 31 18 30 17'/></svg>
```

### 4.3 CSS custom properties (generated) **tested**

```css
/* motif-masks.css  GENERATED from the SVG sources above. Do not hand-edit; regenerate when a motif changes. */
:root {
  --m-wall: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1'%3E%3Cpath d='M0 14.5V8.5H15.5V14.5H24M0 23.5H24M0 19.5H24M6 14.5V19.5M12 14.5V19.5M18 19.5V23.5'/%3E%3C/svg%3E");
  --m-battlement: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 10'%3E%3Cpath d='M0 10V0H15V5H24V10Z'/%3E%3C/svg%3E");
  --m-tower: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 36'%3E%3Cpath d='M3 36V15H27V36ZM0 15Q4 15 7 10Q10 5 15 5Q20 5 23 10Q26 15 30 15Q26 16.5 22 16.5H8Q4 16.5 0 15ZM14 5V1H16V5ZM6.5 24H10.5V18a2 2 0 0 0-4 0ZM13 24H17V18a2 2 0 0 0-4 0ZM19.5 24H23.5V18a2 2 0 0 0-4 0Z'/%3E%3C/svg%3E");
  --m-accent: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 72 8' fill='none' stroke='black' stroke-width='1'%3E%3Cpath d='M0 7.5H6.5V2.5H12.5V7.5H18.5V2.5H24.5V7.5H72'/%3E%3C/svg%3E");
  --m-gate: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 84'%3E%3Cpath d=' M19 18Q29 20 37 14L47 6H73L83 14Q91 20 101 18Q97 25 85 23.5H35Q23 25 19 18Z M47 6Q43 2 45 0Q49 2 50 6Z M73 6Q77 2 75 0Q71 2 70 6Z M58 6V2H62V6Z M32 22H88V33H32Z M3 43Q14 45 23 40L33 32H87L97 40Q106 45 117 43Q113 50 100 48.5H20Q7 50 3 43Z M14 47H106V59H14Z M2 84L5 57H115L118 84ZM21 55H27V51H21ZM33 55H39V51H33ZM45 55H51V51H45ZM57 55H63V51H57ZM69 55H75V51H69ZM81 55H87V51H81ZM93 55H99V51H93ZM37.5 30H42.5V25.5H37.5ZM47.5 30H52.5V25.5H47.5ZM57.5 30H62.5V25.5H57.5ZM67.5 30H72.5V25.5H67.5ZM77.5 30H82.5V25.5H77.5Z M52 84H68V72A8 8 0 0 0 52 72Z M22 84H32V74A5 5 0 0 0 22 74Z M88 84H98V74A5 5 0 0 0 88 74Z'/%3E%3C/svg%3E");
  --m-corner: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none' stroke='black' stroke-width='1.25'%3E%3Cpath d='M1 31V1H31'/%3E%3Cpath d='M5 27V5H27M9 23V9H23V19H13V13H19'/%3E%3C/svg%3E");
  --m-fret: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='black' stroke-width='1'%3E%3Cpath d='M1.5 7.5V1.5H10.5V5.5H4.5V3.5H7.5'/%3E%3C/svg%3E");
  --m-cloud: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 28' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 24H20C20 24 11 24 11 18C11 13 17 11 20 14C20 9 27 7 30 11C31 7 39 6 41 11C45 10 49 13 47 17C46 20 43 21 41 20'/%3E%3Cpath d='M20 24H40C48 24 56 22 60 15C61 12 58 11 57 13'/%3E%3Cpath d='M16 19C16 17 19 16 20 18C21 20 18 21 17 20M29 16C29 14 32 13 33 15C34 17 31 18 30 17'/%3E%3C/svg%3E");
  --wall-h: 24px;
}
```

### 4.4 Usage rules (the CSS is in section 5.17)

- **Great Wall separator**: `hr` is styled (`.markdown-body hr`, `hr.motif-wall`): height 36 px, two mask layers on one element: the watchtower centred, the wall tile `repeat-x` bottom-aligned at 24 px. Editors only type `---`. The tower overlaps the wall run, which is why it is a solid silhouette (a line-art tower would show wall lines through it).
- **Heading accent**: `.title-underline` (an empty `div` the layout prints after the page title and after each `h2.section-title`), 72 x 8 px. Markdown `##` headings get it from CSS (`.markdown-body h2::after`) when `orn-accent` is on.
- **Hero**: bottom edge `.page-hero::after`: battlement mask filled with `--color-canvas`; the page appears to rise as a wall into the banner. Lattice: inline SVG in `_includes/hero-banner.html` (below).
- **Corners**: `.profile-card::before/::after` (24 px, gold), second one rotated 180 degrees.
- **Footer**: `.footer-gate` (120 x 84, 28 % gold) centred above a `.footer-wall` run (22 %) on the dark footer; the 3 px `.footer-top-rule` stays as in KSL.
- **Nav**: the hover and active underline is the accent tile repeated across the link width (6 px high).

Hero lattice (inline SVG, replaces KSL's Korean pattern; tested):

```html
<div class="hero-lattice-layer" aria-hidden="true">
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs>
    <pattern id="cnLattice" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M0 24H48M24 0V48" stroke="rgba(240,192,58,.14)" stroke-width=".7" fill="none"/>
      <path d="M8 8H40V40H8Z" stroke="rgba(240,192,58,.2)" stroke-width=".8" fill="none"/>
      <path d="M16 16H32V32H16ZM20 20H28V28H20Z" stroke="rgba(226,120,90,.24)" stroke-width=".8" fill="none"/>
      <path d="M0 0H6M0 0V6M48 0H42M48 0V6M0 48H6M0 48V42M48 48H42M48 48V42" stroke="rgba(240,192,58,.26)" stroke-width=".8" fill="none"/>
    </pattern></defs><rect width="100%" height="100%" fill="url(#cnLattice)"/></svg>
</div>
```

Hero ghost glyph: `<span class="hero-glyph" aria-hidden="true">{{ page.zi }}</span>`, 13 % imperial yellow, set in `CL Hanzi`.

### 4.5 Seal 印章 (header mark) and favicon

No Chinese name exists yet, so the seal carries two Latin initials stacked (the vertical layout of a two-character seal). The mark is optional (`site.seal.enabled`). When a verified Chinese name arrives, replace the two letters with the characters (2 characters stacked, 3 or 4 in a 2 x 2 grid) and nothing else changes. **tested** (rendered at 28 px in the header and 102 px in the specimen):

```html
<svg class="seal" viewBox="0 0 34 42" aria-hidden="true" focusable="false">
  <rect x="1" y="1" width="32" height="40" rx="3" fill="currentColor"/>
  <rect x="4" y="4" width="26" height="34" rx="1.5" fill="none" stroke="var(--color-on-primary)" stroke-width="1" opacity=".75"/>
  <text x="17" y="19" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="var(--color-on-primary)">C</text>
  <text x="17" y="35" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="var(--color-on-primary)">L</text>
</svg>
```

`favicon.svg` (SVG favicons cannot use CSS variables; the media query handles night; add `favicon.ico` and a 180 px `apple-touch-icon.png` generated from it in the build phase, Safari ignores SVG favicons) **untested**:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <style>.b{fill:#A3261B}.t{fill:#FFF8EC}@media (prefers-color-scheme:dark){.b{fill:#F07A67}.t{fill:#1A100C}}</style>
  <rect class="b" x="4" y="4" width="56" height="56" rx="7"/>
  <rect x="9" y="9" width="46" height="46" rx="3" fill="none" stroke="#FFF8EC" stroke-opacity=".7" stroke-width="1.5"/>
  <text class="t" x="32" y="30" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22">C</text>
  <text class="t" x="32" y="52" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22">L</text>
</svg>
```

### 4.6 Chinese characters as bullets and markers

**Rules.** (1) Characters are drawn by CSS `::before` with the alternative-text form `content: var(--bullet-char) / ""`, so assistive technology skips them; where a glyph must be real markup (chips, timeline marks) it sits in `<span aria-hidden="true" translate="no">`. (2) Never inside page content; layouts and includes print them. (3) Font: `CL Hanzi`. (4) Colour: `--color-primary` on a plain bullet; `--color-on-primary` on a primary-filled chip. (5) The `/ ""` alt-text syntax is supported by current Chrome, Safari and Firefox [UNVERIFIED: first-supported versions, believed Chrome 77, Safari 17.4, Firefox 128; check caniuse before build]. A browser that drops the declaration shows no bullet, which is harmless. (6) Every character below was checked against **Unicode Unihan** (`kDefinition`, `kMandarin`), fetched 2026-12-03 from `https://www.unicode.org/cgi-bin/GetUnihanData.pl?codepoint=<hex>&useutf8=false`; the three sensitive characters were additionally checked in Wiktionary wikitext (`https://en.wiktionary.org/w/index.php?title=<char>&action=raw`, fetched 2026-12-03). The 28 characters are all simplified (Simplified Chinese, `zh-Hans`).

| Char | Code point | Pinyin (Unihan kMandarin) | Unihan kDefinition (copied) | Used for |
|---|---|---|---|---|
| 之 | U+4E4B | zhī | marks preceding phrase as modifier of following phrase; it, him her, them; go to | default list bullet (CSS ::before, alt text empty) |
| 简 | U+7B80 | jiǎn | simple, terse, succinct, a letter | Home: About / short bio |
| 研 | U+7814 | yán | grind, rub; study, research | Research (page and sections) |
| 新 | U+65B0 | xīn | new, recent, fresh, modern | News; "new" tag |
| 文 | U+6587 | wén | literature, culture, writing | Publications; Selected publications |
| 历 | U+5386 | lì | history; calendar | CV |
| 学 | U+5B66 | xué | learning, knowledge; school | Home page ghost glyph; students; education |
| 职 | U+804C | zhí | duty, profession; office, post | CV: appointments |
| 课 | U+8BFE | kè | lesson; course; classwork | Teaching; courses |
| 奖 | U+5956 | jiǎng | prize, reward; give award to | Awards; Grants & Awards page |
| 资 | U+8D44 | zī | property; wealth; capital | Grants (timeline mark) |
| 荣 | U+8363 | róng | glory, honor; flourish, prosper | Honours / distinctions |
| 同 | U+540C | tóng | same, similar; together with | Team |
| 媒 | U+5A92 | méi | go-between, matchmaker; medium | Engagement; media outlet chip |
| 访 | U+8BBF | fǎng | visit; ask, inquire | Interviews |
| 讲 | U+8BB2 | jiǎng | explain; discuss; talk | Talks |
| 评 | U+8BC4 | píng | appraise, criticize, evaluate | Service: reviewing, editorial |
| 杂 | U+6742 | zá | mixed, blended; mix, mingle | Miscellaneous |
| 刊 | U+520A | kān | publication, periodical; publish | Publication type: journal article |
| 会 | U+4F1A | huì | assemble, meet together; meeting | Publication type: conference |
| 书 | U+4E66 | shū | book, letter, document; writings | Publication type: book or chapter; Reading list |
| 稿 | U+7A3F | gǎo | draft, manuscript, rough copy | Publication type: working paper |
| 报 | U+62A5 | bào | report, tell, announce | Publication type: report |
| 师 | U+5E08 | shī | teacher, master, specialist | Team: faculty, mentor |
| 友 | U+53CB | yǒu | friend, companion; fraternity | Team: alumni and friends |
| 壹 | U+58F9 | yī | number one | Featured trio (1), optional |
| 贰 | U+8D30 | èr | number two | Featured trio (2), optional |
| 叁 | U+53C1 | sān | bank form of numeral 'three' | Featured trio (3), optional |

**Excluded on purpose** (sources as above; a Chinese reader would notice these):

| Avoid | Pinyin | What the sources say | Decision |
|---|---|---|---|
| 回 | huí | Unihan: return, turn around. Wiktionary senses also include "Hui ethnic group" and, dated in Mainland China, "Muslim; anything related to Islam". | Religious and ethnic sense. Not used (the 回-fret motif is an SVG shape, not the character). |
| 教 | jiào | Unihan: teach, class. Wiktionary adds "religion; faith; religious teachings". | Religious sense in compounds (宗教, 佛教). Not used; Teaching uses 课. |
| 团 | tuán | Unihan: sphere, ball, circle; mass, lump. | Also the political Youth League (共青团) in common use. Not used; Team uses 同. |
| 四 / 肆 | sì | Unihan: four; 肆 also "indulge; excess". | Homophone of 死 (death); avoided in Chinese culture (Wiktionary 四). No numbering past 3 in Chinese numerals. |
| 博 | bó | Unihan: gamble, play games; wide, broad. | Gambling sense listed first. Not used for PhD; use plain English text. |
| 捌 | bā | Unihan: break open, split open; an accounting numeral eight. | Not needed. |
| 玖 | jiǔ | Unihan: black-colored jade. | Not needed. |

Other characters never to use as decoration: 佛 禅 道 寺 庙 神 仙 福 禄 寿 死 终 亡 丧 空 无 卍. 〇 is not used (reads as zero or empty). For Chinese numerals the optional `@counter-style` is limited to 壹 贰 叁 and falls back to decimal from 4 on:

```css
@counter-style zi-formal { system: fixed; symbols: "壹" "贰" "叁"; suffix: "  "; fallback: decimal; }
.featured-trio { list-style: zi-formal; }   /* only for exactly three items, e.g. three research themes */
```

**Marker map (decorative; the visible text stays English or `*_zh`)**

| Page | Hero ghost glyph and kicker | Section chips |
|---|---|---|
| Home | 学 | About 简, Research interests 研, News 新, Selected publications 文 |
| CV | 历 | Education 学, Appointments 职, Service 评 |
| Research | 研 | Themes 研, Publications 文, Working papers 稿 |
| Teaching | 课 | Courses 课, Supervision 师 |
| Grants & Awards | 奖 | Grants 资 (timeline mark), Awards 奖, Honours 荣 |
| Team | 同 | Faculty 师, Students 学, Alumni 友 |
| Engagement | 媒 | Media 媒, Interviews 访, Talks 讲 |
| Miscellaneous | 杂 | Per group: 学 methods, 书 reading, 评 service |

Publication type chips: 刊 journal, 会 conference, 书 book or chapter, 稿 working paper, 报 report. Plain Markdown lists use 之.

The page glyph comes from front matter (`zi: 研`) and section glyphs from `_data/sections.yml` (`news: {title: News, title_zh: 新闻, zi: 新}`), so editors never type a decorative character into prose.

### 4.7 Toggles and print

`ornaments.level: none` removes everything in this section except the 2 px header rule and plain bullets (`--bullet-char: "•"` is set by the `orn-none` class). Print stylesheet (section 7.4) turns all masks off.

---

## 5. Component specifications

Shared rules: tokens only (no hex in component CSS); radius `--radius-xs/sm/md` (3/4/6 px, KSL); shadows `--shadow-*`; transitions `--transition-fast/smooth`; focus ring per section 2.5; minimum touch target 44 x 44 px; all motion off under `prefers-reduced-motion` (section 7). The CSS for most components is in `main.css` in section 5.17 (**tested** as marked there).

### 5.1 Header and navbar (D7)

Anatomy, left to right: `[NTU logo link] | [seal + "Chen Lou"]` (brand wrapper, KSL pattern: NTU logo links to ntu.edu.sg, 1.5 px divider, then the home link) and `nav` with seven items. **The name is Home**; there is no "Home" item. The Chinese name slot is a `<span class="brand-zh" lang="zh-Hans" translate="no">` printed only when `site.author.name_zh` is non-empty; it is empty now, so the header is English only.

```yaml
# _data/navigation.yml  (KSL shape; title_zh are PROPOSED and need a native-speaker check by the owner)
main:
  - {title: "CV", title_zh: "简历", url: "/cv/"}
  - title: "Research"
    title_zh: "研究"
    url: "/research/"
    children:
      - {title: "Research themes", title_zh: "研究方向", url: "/research/#themes"}
      - {title: "Publications", title_zh: "学术论文", url: "/research/#publications"}
      - {title: "Working papers", title_zh: "在投论文", url: "/research/#working-papers"}
  - title: "Teaching"
    title_zh: "教学"
    url: "/teaching/"
    children:
      - {title: "Courses", title_zh: "课程", url: "/teaching/#courses"}
      - {title: "Supervision", title_zh: "学生指导", url: "/teaching/#supervision"}
  - title: "Grants & Awards"
    title_zh: "项目与奖项"
    url: "/grants-awards/"
    children:
      - {title: "Grants", title_zh: "科研项目", url: "/grants-awards/#grants"}
      - {title: "Awards", title_zh: "奖项荣誉", url: "/grants-awards/#awards"}
  - title: "Team"
    title_zh: "团队"
    url: "/team/"
    children:
      - {title: "Current members", title_zh: "现任成员", url: "/team/#current"}
      - {title: "Alumni", title_zh: "校友", url: "/team/#alumni"}
  - title: "Engagement"
    title_zh: "媒体与交流"
    url: "/engagement/"
    children:
      - {title: "Media coverage", title_zh: "媒体报道", url: "/engagement/#media"}
      - {title: "Talks and interviews", title_zh: "讲座与访谈", url: "/engagement/#talks"}
  - title: "Miscellaneous"
    title_zh: "其他"
    url: "/miscellaneous/"
    children:
      - {title: "Service", title_zh: "学术服务", url: "/miscellaneous/#service"}
      - {title: "Reading and interests", title_zh: "阅读与兴趣", url: "/miscellaneous/#reading"}
```

Behaviour and styling (matches KSL; changes in bold):

- **Static: `position: relative`, never `fixed` or `sticky`, at every width.** Drop KSL's `padding-top: var(--header-height)` on `body`, `scroll-padding-top`, and `z-index: 2000`. The bar is `--header-height` (76 px) tall, glass gradient from `--color-surface-tint` to `--color-canvas`, 2 px `--color-primary` bottom border.
- Links: 1 rem, weight 650, `--color-ink`; hover and `aria-current="page"` use `--color-red`; the underline is the crenel accent tile (6 px high, grows from 0 to 100 % width in `--transition-smooth`).
- Dropdown (desktop): `.has-dropdown` shows a 9 x 6 px caret; the panel is `position: absolute` under the item, `--color-surface`, 1 px border, **2 px gold top border**, `--shadow-hover`, opens on `:hover` and `:focus-within`, no JS. Keyboard: Tab enters the item, then its panel links; **Esc closes** (JS: blur the focused child, refocus the parent link). Parent links stay real links (to the page).
- Widths: measured with the prototype: brand (NTU box, divider, seal, name) about 246 px and seven links about 645 px fit with a 77 px gap at 1000 px. With 32 px container padding the inline nav therefore needs 981 px, which is why the **hamburger breakpoint is 980 px** (the same value KSL uses, `main.css:1492`). Between 981 and 1160 px reduce link gap to 10 px and font to .93 rem as KSL does.
- **Hamburger: 980 px and below only** (phones and tablets in portrait). Desktop never shows it.

**Test required (supervisor G-8).** `grep -nE "position:\s*(sticky|fixed)" assets/css/*.css` must find only `.fab-stack` (and the UA-styled modal `<dialog>`, which is `position: fixed` in the top layer only while open). Playwright: load Home at 375, 768 and 1440 px, scroll 600 px, assert `getComputedStyle(header).position` is not `fixed` or `sticky` and `header.getBoundingClientRect().top < 0`.

### 5.2 Mobile menu (accordion, KSL structure)

- `<button id="mobileNavToggle" class="masthead__toggle-btn" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobileNav">` with the 3-bar icon (44 x 44 px).
- Panel `#mobileNav.mobile-nav`: **`position: absolute; top: 100%` inside the static header** (not KSL's `fixed; height: 100vh`), full width, `--color-surface`, 2 px primary bottom border, max-height `calc(100dvh - var(--header-height))` with its own scroll. It is a disclosure, not a modal: **no focus trap and no body scroll lock** (KSL sets `body.style.overflow = hidden`; drop it).
- Rows: one `li` per item. Items without children are links. Items with children are an `aria-expanded` button (row toggles its sub-list) as in KSL, and the first sub-link is "Overview: {title} →" (KSL) to the page itself. Each row starts with the 1.55 em primary hanzi chip of the page (`.mobile-nav__zi`, `aria-hidden`).
- Closing: the toggle again, Esc (focus returns to the toggle), a click on any link, resizing above 980 px.
- Language: row labels come from `title` or `title_zh` according to `data-lang` (section 8).

### 5.3 Hero banner (KSL anatomy)

`_includes/hero-banner.html` prints, in order: `.hero-bg-layer` (photo from `hero_image`, else a CSS gradient ink-brown to cinnabar to bronze so the site looks finished with no photos), `.hero-lattice-layer` (4.4), `.hero-glyph`, `.hero-scrim`, `.hero-content-layer.container` with `.hero-kicker` (hanzi chip plus `hero_tag` in small caps), `h1.hero-title`, optional `.hero-subtitle`. Heights: pages `min-height: 300px` (220 px on Miscellaneous and Team if desired), Home 420 px. Front matter keys exactly as KSL: `hero_image`, `hero_crop` (applied as inline `object-position`, **without** `!important`), `hero_tag`, `hero_subtitle`, plus `zi`. Per-page default banners may come from `_data/hero_images.yml` (kwanminlee) so a single file edit changes a banner. Parallax (`data-speed`) is off by default (`effects.enable_parallax: false`) and always off under reduced motion. Image guidance: 2400 x 900, subject in the left-centre third is covered by the scrim, the right third stays visible. Rights: only supplied or licensed images (supervisor G-9).

### 5.4 Profile sidebar card (kwanminlee + wenjunzhu; designed around `profile.jpg`)

Desktop, every page: left column `--sidebar-width: 260px`, sticky `top: 1.5rem` only when the viewport is at least 1000 px wide and 720 px tall (the card is about 520 px high); otherwise static. Mobile: Home shows the full card above the content (wenjunzhu); other pages show it collapsed (kwanminlee "Connect" disclosure: avatar left, name and role right, links hidden behind a button, `aria-expanded`). Front matter `sidebar: false` hides it on a page.

Content, top to bottom: **arch portrait** (4:5, `border-radius: 999px 999px 4px 4px`, 4 px surface ring plus 1 px gold ring, `object-position: 50% 22%`, a 600 x 750 WebP/JPEG derived from `profile.jpg` with EXIF stripped, `alt="Portrait of Chen Lou"`), name (h2, 1.32 rem, 800), optional Chinese name line (`.profile-zh`, empty now), role lines ("Associate Professor", "Wee Kim Wee School of Communication and Information", "Nanyang Technological University, Singapore"), a link list (Google Scholar, ORCID, NTU profile, LinkedIn, ResearchGate, email via a `mailto:` link; no phone, address or birth date), a "Download CV (PDF)" button when `site.cv_pdf` is set. Two gold corner ornaments, 1 px border, `--shadow-card`. All values from `_data/author.yml` (KSL `director.yml` shape). Tested render of this card with the real photo, 2026-12-03.

### 5.5 Footer (KSL)

Dark gradient in both themes (`--footer-bg`), `.footer-top-rule` 3 px (cinnabar, gold, tea), centred `.footer-gate` silhouette over a `.footer-wall` run, then two text blocks: left "**Chen Lou** | Wee Kim Wee School of Communication and Information, NTU Singapore", right "(c) 2026. All rights reserved. Last updated {date}." Links gold (`--footer-link`, 9.3:1). No navigation links (KSL). Optional line "Built with Jekyll and GitHub Pages". 

### 5.6 Floating buttons (the only fixed elements)

Four buttons in `.fab-stack` (`position: fixed; right: 24px; bottom: 24px`, column, 10 px gap), each 48 x 48 px, radius 16 px (KSL jump-to-top), day: ink background with canvas-coloured icon; night: surface background, gold icon and border; hover and focus: primary background. Order top to bottom: **Search, Translate, Theme, Back to top**.

| Button | Content | Accessible name (EN / ZH) | Behaviour |
|---|---|---|---|
| Search | magnifier SVG | "Search" / "搜索" | opens the search dialog; shortcuts `/` and `Ctrl/Cmd+K` |
| Translate | text "中" in English mode, "EN" in Chinese mode | "Switch to Chinese" / "切换到英文" | toggles `data-lang` (section 8); `lang` attribute on `<html>` follows |
| Theme | moon in day, sun in night | "Switch to night mode" / "Switch to day mode" | toggles `data-theme`, saves `cl_theme`; `aria-pressed` reflects night |
| Back to top | up arrow | "Back to top" / "回到顶部" | `window.scrollTo({top: 0})` (instant under reduced motion); hidden (`visibility: hidden`, out of tab order) until `scrollY > 400` |

Hover labels: a pill to the left of the button (`.fab__label`, ink background, canvas text, 15:1), shown on hover **and** on `:focus-visible`; it duplicates the `aria-label`, so mark it `aria-hidden="true"`. Touch devices have no hover and need no labels. Under 640 px: buttons 44 px, `right: 14px; bottom: 14px`, and the three tools collapse behind one toggle button (speed dial, `aria-expanded`), with Back to top staying separate, so the stack never covers more than one button's height of text on a phone. Print: hidden.

### 5.7 Search dialog

Native `<dialog class="search">` opened with `showModal()` (focus trap, Esc, inert page, backdrop for free). Layout: top-third card, max 640 px, `--color-surface`, 2 px gold top edge (fret band at `ornaments.level: full`), a visible label "Search this site" / "搜索本站", `<input type="search">`, a clear button, a `role="status" aria-live="polite"` line ("5 results" / "找到 5 条结果"), and a result list of links (type chip, title with highlight, one-line excerpt, year). Keyboard: Up and Down move through results (roving focus on the links), Enter follows, Esc closes and returns focus to the Search button. Empty state: three suggested chips taken from `_data/search_suggestions.yml`.

Index and matching (G-5): `search.json` is generated by Liquid (**tested** on a news sample, output parsed as JSON):

```liquid
---
layout: null
permalink: /search.json
---
[
{%- assign first = true -%}
{%- for n in site.data.news -%}
{%- unless first %},{% endunless -%}{%- assign first = false %}
{"type":"news","title":{{ n.title | jsonify }},"title_zh":{{ n.title_zh | default: "" | jsonify }},"url":"/#news-{{ n.date | date: '%Y%m%d' }}","text":{{ n.caption | default: "" | strip_html | normalize_whitespace | truncate: 400 | jsonify }},"date":"{{ n.date | date: '%Y-%m-%d' }}"}
{%- endfor %}
]
```

Extend the loop to pages, publications (`title`, `authors`, `venue`, `year`, `topics`), media, courses, grants, awards and team; keep `text` at 400 characters. Matching (**untested sketch**): `q = NFKC(query).toLowerCase().trim()`; split on whitespace into tokens; an item matches when every token is a substring of `NFKC((title + ' ' + title_zh + ' ' + text)).toLowerCase()`; Chinese queries work because a substring test needs no word splitting; score = 3 for a title hit, 1 for text; sort by score then date; show the first 30. Fetch the index lazily on first open. No library and no CDN. In Chinese mode the result titles use `title_zh` when present.

### 5.8 News: list, cutting card, older items (Home)

Home shows the latest five items; the rest sit in a `<details class="news-more"><summary>Earlier news</summary>` (no separate page, no scroll box). Each item is one of two shapes:

**Plain item** (wenjunzhu `news-entry`): date column 8 rem, then `title` (700), `desc`; the 新 tag appears on items marked `new: true` or younger than 45 days (Liquid compares dates). **News cutting card** (supervisor item 6): used when an item has an image, an outlet or a link.

Fields (`_data/news.yml`):

```yaml
- date: 2026-11-12            # required
  title: "Researcher on how influencers shape what we buy"   # required
  title_zh: ""                # optional
  outlet: "The Example Times" # required for a cutting
  outlet_zh: ""
  url: "https://example.org/article"   # link out (opens in a new tab, rel="noopener")
  image: "/images/news/2026-11-example-times.jpg"   # the cutting or screenshot; omit when rights are unclear
  image_alt: "Newspaper cutting, The Example Times, page 4: article headed Influencers and trust"   # required with image
  caption: "Print edition, p. 4"        # what the image shows
  caption_zh: ""
  credit: "Image courtesy of The Example Times"   # rights line; shown under the image
  desc: "Quoted on sponsorship disclosure."
  desc_zh: ""
  new: false
```

Layout (**tested** with a stand-in photo): two columns on desktop, text left, thumbnail right (168 px, 4:3, `object-position: top`, 1 px dark border, a small enlarge icon at the corner); under 640 px the thumbnail moves above the text (max 240 px). The thumbnail is a `<button class="news-cutting__thumb" aria-label="Enlarge cutting: {outlet}, {date}">` that opens the lightbox (5.15); the headline is the link out (`↗`). The outlet is an `.outlet` chip (tea-brown on tint, 媒 marker via CSS). If `image` is missing the card has no right column. If rights are unclear (A3 flagged all news cuttings): leave `image` empty and link out. A3 found four news items that are plaque photos only; those use the lightbox with `image_alt` describing the plaque text.

### 5.9 Publications (Research page; Home shows three)

Data (`_data/publications.yml`; A3 and A4 supply the records): `year`, `type` (journal, conference, chapter, book, working, report), `title`, `authors` (string; her name wrapped `**Lou, C.**`), `venue`, `volume`, `doi`, `url`, `pdf`, `cited_by`, `cited_asof`, `topics` (list), `image` and `image_alt` (a graph or figure), `award` (text), `status`, plus `title_zh` only for items that have an official Chinese title. Entry anatomy (wenjunzhu): index `[n]` (or 壹 贰 叁 only for a featured trio), title (h3, 1.06 rem, 700), authors, venue (italic), summary (optional), chip row: type chip (hanzi marker 刊 会 书 稿 报), **DOI chip** (links `https://doi.org/{doi}`), **Cited by N** chip (green; "as of {cited_asof}" in the tooltip), award chip (gold), topic chips (persimmon, brown), PDF link; optional figure at right (240 px) opening the lightbox. Year headings group the list (`h3.year`).

Controls (above the list, `role="search"`): text field (title, author, venue, year, keyword), **type chips** and **year select**, topic chips with counts and `aria-pressed` (wenjunzhu), a Reset button, and `<p role="status" aria-live="polite">39 of 49 publications</p>`. Filtering hides entries with the `hidden` attribute in JS; with JS off all entries show. Sort: newest first. Print shows all.

"Cited by" numbers are typed in (Scholar cannot be scraped) with the date and source (A4 supplies, each with URL and retrieval date).

### 5.10 Charts and graphs (supervisor item 5, G-2)

Two charts: **publications per year** (computed from `publications.yml`) and **citations per year** (from `_data/metrics.yml`, numbers and sources from A4: OpenAlex 12,561 citations and h-index 33, retrieved 2026-12-03; Google Scholar 14,730 comes only from a search summary and is flagged by A4 as unverified, so use it as a note, not a series).

Method: **inline SVG generated by Liquid at build time**. No JavaScript, no chart library, no CDN, no build step beyond Jekyll; it works offline and in Studio's canvas. Both include files below were built with Jekyll 4.4.1 on sample data and rendered (screenshot checked on 2026-12-03). Styling is in `main.css` (`.chart*`), driven by tokens, so night mode recolours charts automatically. Accessibility: `role="img"` with `<title>` and `<desc>`, every bar and point has a `<title>` tooltip and a printed value, and `<details>` under the chart holds a real table of the same numbers. Contrast: bars `--color-primary` on canvas 6.8:1 (day) and 6.9:1 (night); labels `--color-ink-faint`. Colour is not the only encoding (values are printed). Source line: "Source: name (link), retrieved date".

Usage:

```liquid
{% assign groups = site.data.publications | group_by: "year" | sort: "name" %}
{% include chart-bars.html items=groups lk="name" vk="size" id="pubs-year" title="Publications per year"
   desc="Bar chart of publications per year." col2="Papers" source="This site's publication list" retrieved=site.time %}
{% include chart-line.html items=site.data.metrics.citations.by_year lk="year" vk="value" id="cites" title="Citations per year"
   desc="Line chart of citations per year." col2="Citations"
   source=site.data.metrics.citations.source source_url=site.data.metrics.citations.url retrieved=site.data.metrics.citations.retrieved %}
```

```yaml
# _data/metrics.yml  (every number needs source, url, retrieved: A4)
citations:
  source: "OpenAlex"
  url: "https://openalex.org/"
  retrieved: 2026-12-03
  by_year:
    - {year: 2024, value: 0}   # placeholder; A4 supplies the real series
```

Known limits: `group_by` skips years with zero publications (a gap in the axis); the x spacing is fixed at 38 px (bars) and 68 px (line), so more than about 16 points should switch to every second label. Studio edit path: Studio's data panel edits `metrics.yml` and `publications.yml`; there is no chart editor, and none is needed.

`_includes/chart-bars.html` (**tested**):

```liquid
{%- comment -%}
  Inline-SVG bar chart, no JS, no build step, no CDN.
  Params: items = array of {label, value} (or any hash array: lk= label key, vk= value key; e.g. a group_by result with lk=name vk=size); id; title; desc; unit (optional)
{%- endcomment -%}
{%- assign items = include.items -%}
{%- assign lk = include.lk | default: "label" -%}
{%- assign vk = include.vk | default: "value" -%}
{%- assign n = items | size -%}
{%- assign max = 0 -%}
{%- for i in items -%}{%- if i[vk] > max -%}{%- assign max = i[vk] -%}{%- endif -%}{%- endfor -%}
{%- if max > 20 -%}{%- assign top = max | divided_by: 20.0 | ceil | times: 20 -%}{%- else -%}{%- assign top = max | divided_by: 4.0 | ceil | times: 4 | at_least: 4 -%}{%- endif -%}
{%- assign step = 38 -%}
{%- assign w = n | times: step | plus: 44 -%}
<figure class="chart" id="{{ include.id }}">
  <figcaption class="chart__title">{{ include.title }}</figcaption>
  <svg class="chart__svg" width="{{ w }}" height="196" viewBox="0 0 {{ w }} 196" role="img" aria-labelledby="{{ include.id }}-t {{ include.id }}-d" preserveAspectRatio="xMinYMid meet">
    <title id="{{ include.id }}-t">{{ include.title }}</title>
    <desc id="{{ include.id }}-d">{{ include.desc }}</desc>
    {%- for f in (0..4) -%}
      {%- assign gy = f | times: 35 | minus: 160 | times: -1 -%}
      {%- assign gv = top | times: f | divided_by: 4.0 | round: 1 -%}
      <line class="chart__grid" x1="36" x2="{{ w }}" y1="{{ gy }}" y2="{{ gy }}"/>
      <text class="chart__tick" x="30" y="{{ gy | plus: 4 }}" text-anchor="end">{{ gv | round }}</text>
    {%- endfor -%}
    {%- for i in items -%}
      {%- assign bh = i[vk] | times: 1.0 | divided_by: top | times: 140 | round: 1 -%}
      {%- assign bx = forloop.index0 | times: step | plus: 46 -%}
      {%- assign by = 160 | minus: bh -%}
      <g class="chart__col">
        <rect class="chart__bar" x="{{ bx }}" y="{{ by }}" width="26" height="{{ bh }}" rx="2"><title>{{ i[lk] }}: {{ i[vk] }}</title></rect>
        <text class="chart__val" x="{{ bx | plus: 13 }}" y="{{ by | minus: 5 }}" text-anchor="middle">{{ i[vk] }}</text>
        <text class="chart__tick" x="{{ bx | plus: 13 }}" y="178" text-anchor="middle">{{ i[lk] }}</text>
      </g>
    {%- endfor -%}
  </svg>
  <details class="chart__data">
    <summary>View as table</summary>
    <table><thead><tr><th scope="col">{{ include.col1 | default: "Year" }}</th><th scope="col">{{ include.col2 | default: "Count" }}</th></tr></thead>
    <tbody>{% for i in items %}<tr><th scope="row">{{ i[lk] }}</th><td>{{ i[vk] }}</td></tr>{% endfor %}</tbody></table>
  </details>
  {%- if include.source %}<p class="chart__source">Source: {% if include.source_url %}<a href="{{ include.source_url }}">{{ include.source }}</a>{% else %}{{ include.source }}{% endif %}{% if include.retrieved %}, retrieved {{ include.retrieved | date: "%-d %B %Y" }}{% endif %}.</p>{% endif -%}
</figure>
```

`_includes/chart-line.html` (**tested**):

```liquid
{%- comment -%} Inline-SVG line+area chart. Params: items, id, title, desc, unit, source, source_url, retrieved {%- endcomment -%}
{%- assign items = include.items -%}
{%- assign lk = include.lk | default: "label" -%}
{%- assign vk = include.vk | default: "value" -%}
{%- assign n = items | size -%}
{%- assign max = 0 -%}
{%- for i in items -%}{%- if i[vk] > max -%}{%- assign max = i[vk] -%}{%- endif -%}{%- endfor -%}
{%- if max > 20 -%}{%- assign top = max | divided_by: 20.0 | ceil | times: 20 -%}{%- else -%}{%- assign top = max | divided_by: 4.0 | ceil | times: 4 | at_least: 4 -%}{%- endif -%}
{%- assign step = 68 -%}
{%- assign w = n | minus: 1 | times: step | plus: 96 -%}
{%- capture pts -%}{%- for i in items -%}{%- assign px = forloop.index0 | times: step | plus: 46 -%}{%- assign ph = i[vk] | times: 1.0 | divided_by: top | times: 140 -%}{%- assign py = 160 | minus: ph -%}{{ px }},{{ py | round: 1 }} {% endfor -%}{%- endcapture -%}
{%- assign lastx = n | minus: 1 | times: step | plus: 46 -%}
<figure class="chart" id="{{ include.id }}">
  <figcaption class="chart__title">{{ include.title }}</figcaption>
  <svg class="chart__svg" width="{{ w }}" height="196" viewBox="0 0 {{ w }} 196" role="img" aria-labelledby="{{ include.id }}-t {{ include.id }}-d" preserveAspectRatio="xMinYMid meet">
    <title id="{{ include.id }}-t">{{ include.title }}</title>
    <desc id="{{ include.id }}-d">{{ include.desc }}</desc>
    {%- for f in (0..4) -%}{%- assign gy = f | times: 35 | minus: 160 | times: -1 -%}
      <line class="chart__grid" x1="36" x2="{{ w }}" y1="{{ gy }}" y2="{{ gy }}"/>
      <text class="chart__tick" x="30" y="{{ gy | plus: 4 }}" text-anchor="end">{{ top | times: f | divided_by: 4 }}</text>
    {%- endfor -%}
    <polygon class="chart__area" points="46,160 {{ pts }}{{ lastx }},160"/>
    <polyline class="chart__line" points="{{ pts }}"/>
    {%- for i in items -%}
      {%- assign px = forloop.index0 | times: step | plus: 46 -%}
      {%- assign ph = i[vk] | times: 1.0 | divided_by: top | times: 140 -%}{%- assign py = 160 | minus: ph | round: 1 -%}
      <circle class="chart__dot" cx="{{ px }}" cy="{{ py }}" r="4"><title>{{ i[lk] }}: {{ i[vk] }}</title></circle>
      <text class="chart__val" x="{{ px }}" y="{{ py | minus: 10 }}" text-anchor="middle">{{ i[vk] }}</text>
      <text class="chart__tick" x="{{ px }}" y="178" text-anchor="middle">{{ i[lk] }}</text>
    {%- endfor -%}
  </svg>
  <details class="chart__data"><summary>View as table</summary>
    <table><thead><tr><th scope="col">{{ include.col1 | default: "Year" }}</th><th scope="col">{{ include.col2 | default: "Count" }}</th></tr></thead>
    <tbody>{% for i in items %}<tr><th scope="row">{{ i[lk] }}</th><td>{{ i[vk] }}</td></tr>{% endfor %}</tbody></table></details>
  {%- if include.source %}<p class="chart__source">Source: {% if include.source_url %}<a href="{{ include.source_url }}">{{ include.source }}</a>{% else %}{{ include.source }}{% endif %}{% if include.retrieved %}, retrieved {{ include.retrieved | date: "%-d %B %Y" }}{% endif %}.</p>{% endif -%}
</figure>
```

### 5.11 Engagement: media cards

Grid `repeat(auto-fill, minmax(250px, 1fr))`, gap 1.25 rem. Card (**tested**): 16:10 thumbnail (screenshot, video poster or none: a tinted block when there is none), `.outlet` chip, date, headline link out (`↗`), optional one-line note; hover lifts 2 px and deepens the shadow (disabled under reduced motion). Videos (A3 found five YouTube items): poster image plus a play badge; the link opens YouTube; no embed on load (privacy and speed). Filter chips (All, Articles, Video, Chinese-language) reuse the publications control pattern. News-cutting cards (5.8) are the list form of the same data; the Engagement page uses cards, Home uses the list.

### 5.12 Team grid and Grants and Awards timeline

**Team** (**tested**): grouped by role (Current members, Alumni), `repeat(auto-fill, minmax(210px, 1fr))`. Card: arch-shaped avatar 88 x 110 px with gold ring (placeholder: tinted arch when no consent for a photo), name (h3), role and years, one line of interests, optional link. Only people and photos already public (G-9). Alumni may be a compact two-column list without photos.

**Timeline** (**tested**): `ol.timeline`; per item a 4.4 rem year column, a 1.9 rem square mark in the primary colour (奖 for awards; 资 on tea brown, gold in night, for grants), and the text column: title (700), meta line "Role · Funder · Amount". A 2 px line runs behind the marks. Years sort newest first; grants and awards interleave on one line, or split into two lists under the page's `#grants` and `#awards` anchors (the nav dropdown links to both). Under 640 px the year moves above the title and the line shifts to the left edge.

### 5.13 CV page (wenjunzhu order, KSL styling)

Banner, then a bar "Curriculum vitae  [Download PDF]" (primary button, `download` attribute, file in `assets/files/`; if no PDF exists the button is omitted; A3 notes there is no CV file yet), then sections in this order: Education, Appointments, Honours (short, links to Grants and Awards), Professional service summary (links to Miscellaneous), Editorial and reviewing, Memberships. Each entry is a two-column grid: description left, dates right (`grid-template-columns: 1fr auto`; under 640 px dates go under the title), not wenjunzhu's float. Section headings carry the 历 family chips (4.6). No phone, address or birth date.

### 5.14 Miscellaneous page (user decision 3, wenjunzhu MISCELLANEOUS)

"Things that won't go on other pages." Following wenjunzhu: no cards, no photos, short labelled lists, light tone. Our version keeps the run-in label idea but gives each label the same hanzi chip as other pages, so the page matches the rest. Layout (**tested** render of `.misc-group` and `.quote`): sidebar card left; right column: a sequence of `.misc-group` blocks, each `h2.misc-group__label` (800, 1.05 rem, a 学 书 评 杂 chip) followed by a bare Markdown `ul` (glyph bullets 之) whose items may end with a link (Wikipedia style, `rel="noopener"`); a `blockquote.quote` (tinted well, 3 px gold left rule, source line) for a favourite passage, original language first, translation after, `lang` set per line; long lists (service, from the Wix Service page: A3 counts 39 entries) go inside `<details>` per category (Editorial boards, Reviewing, Conferences, University service) so they never dominate the page. Anchors `#service` and `#reading` match the nav dropdown. Typical groups: Methods and tools, Reading, Interests, Service, Languages. Never: date of birth, home address, phone.

### 5.15 Image lightbox (news cuttings, graphs, figures)

Any `img` inside `.markdown-body`, `.news-cutting__thumb`, `.pub__fig` or `[data-zoom]` opens a `<dialog class="lightbox">` (`showModal`): image at natural size up to 92 vw by 82 vh (`object-fit: contain`), caption from `figcaption` or `data-caption` plus the `credit`, a close button (44 px, first in the DOM order for focus), and Left and Right arrows when images share a `data-group` (news cuttings of one list). Esc or backdrop click closes and returns focus to the thumbnail. Alt text comes from the thumbnail; the dialog's `aria-label` is the caption. Pinch-zoom is not blocked. For a gallery, preload only the next image.

### 5.16 Alt text and image policy

- Every `img` has `alt`. Decorative images: `alt=""`. Portraits: "Portrait of {name}". News cuttings: describe what is visible and the headline (as in 5.8). Charts: the SVG `<title>` and `<desc>`, plus the data table.
- Studio forms must make `alt` a required field next to every image field (A2).
- Chinese mode shows `alt_zh` when present, else the English alt.
- Sizes: banners 2400 px wide max, portraits 600 px, thumbnails 400 px, WebP or optimised JPEG, EXIF stripped (A3 found GPS and device serials in originals). Use the Studio optimiser so `.studio-optimized.json` stays consistent.
- Rights: no stock or third-party images without a licence record (A3 `image_provenance`); where unclear use link-out plus a small thumbnail at most.

### 5.17 Component CSS (`assets/css/main.css`)

Rendered in Chromium on 2026-12-03: the core set (header, hero, sidebar, headings, wall, news, publications, footer, floating buttons) at 1280 px in day and night and at 390 px; then, with the final CSS, a component sheet at 1280 px in day theme only (dropdown open, misc group, quote, timeline, news cutting, media cards, team cards, charts). Not rendered: the final CSS at 390 px (mobile accordion, collapsed card, timeline and cutting stacking), the final component sheet in night theme, and anything needing interaction (dropdown keyboard behaviour, speed dial, dialogs, filters). Check those first in the build phase. The motif masks are in section 4.3.

```css
*,*::before,*::after{box-sizing:border-box}
html{font-size:16px;scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;font-family:var(--font-family);font-size:1rem;line-height:1.65;background:var(--color-canvas);color:var(--color-ink)}
:lang(zh){line-height:1.85}
h1,h2,h3,h4{margin:0;color:var(--color-ink);font-weight:800;letter-spacing:-.02em;line-height:1.2}
a{color:var(--color-primary);text-underline-offset:.18em;text-decoration-thickness:1px}
a:hover{color:var(--color-red-deep);text-decoration-thickness:2px}
:focus-visible{outline:3px solid var(--color-focus);outline-offset:3px}
::selection{background:var(--color-selection-bg);color:var(--color-selection-text)}
.container{max-width:var(--container-max);margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
/* ---- header (KSL glass bar, but static) ---- */
.navbar{position:relative;height:var(--header-height);background:linear-gradient(180deg,color-mix(in srgb,var(--color-surface-tint) 76%,transparent),color-mix(in srgb,var(--color-canvas) 76%,transparent));border-bottom:2px solid var(--color-primary);z-index:20}
.navbar__inner{display:flex;align-items:center;justify-content:space-between;height:100%}
.navbar__brand-wrapper{display:flex;align-items:center}
.navbar__logo-ntu{height:38px;display:block;background:var(--color-ink);color:var(--color-canvas);font:800 .8rem/38px var(--font-family);padding:0 .6rem;letter-spacing:.06em}
.navbar__logo-divider{width:1.5px;height:28px;background:var(--color-border-dark);margin:0 14px;flex:none}
.navbar__brand{display:flex;align-items:center;gap:.65rem;text-decoration:none;color:var(--color-ink)}
.navbar__brand:hover{color:var(--color-ink)}
.seal{width:28px;height:35px;flex:none;color:var(--color-primary)}
.brand-name{display:block;font-size:1.4rem;font-weight:800;letter-spacing:-.02em;line-height:1.05}
.brand-zh{display:block;font:500 .78rem/1.2 var(--font-zh);letter-spacing:.3em;color:var(--color-ink-faint);margin-top:.15rem}
.navbar__links{display:flex;align-items:center;list-style:none;gap:13px;margin:0;padding:0}
.navbar__link{position:relative;display:inline-block;padding:6px 2px;font-size:1rem;font-weight:650;color:var(--color-ink);text-decoration:none;white-space:nowrap}
.navbar__link::after{content:"";position:absolute;left:0;bottom:-5px;width:0;height:6px;background:var(--color-red);
  -webkit-mask:var(--m-accent) 0 100%/72px 100% repeat-x;mask:var(--m-accent) 0 100%/72px 100% repeat-x;transition:width var(--transition-smooth)}
.navbar__link:hover{color:var(--color-red)}
.navbar__link:hover::after,.navbar__item.active .navbar__link::after{width:100%}
.navbar__item.active .navbar__link{color:var(--color-red)}
.masthead__toggle-btn{display:none;width:44px;height:44px;place-items:center;background:none;border:0;cursor:pointer;color:var(--color-ink)}
.masthead__toggle-icon span{display:block;width:22px;height:2px;background:currentColor;margin:5px 0}
/* ---- hero (KSL structure: bg layer, lattice layer, scrim, content) ---- */
.page-hero{position:relative;min-height:300px;display:flex;align-items:center;overflow:hidden;background:#2A1A12}
.hero-bg-layer{position:absolute;inset:-10% 0;background:linear-gradient(115deg,#2A1710 0%,#6B2417 50%,#8C5A1E 100%)}
.hero-bg-layer img{width:100%;height:100%;object-fit:cover;display:block}
.hero-lattice-layer{position:absolute;inset:0;opacity:.55;pointer-events:none}
.hero-glyph{position:absolute;right:clamp(8px,6vw,96px);bottom:-.12em;font:700 clamp(9rem,22vw,17rem)/1 var(--font-zh);color:#F0C03A;opacity:.13;pointer-events:none;user-select:none}
.hero-scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(var(--scrim-rgb),var(--hero-scrim-opacity)) 0%,rgba(var(--scrim-rgb),.6) 55%,rgba(var(--scrim-rgb),.28) 100%)}
.hero-content-layer{position:relative;z-index:2;width:100%;padding-block:56px 64px;color:#fff}
.hero-kicker{display:inline-flex;align-items:center;gap:.55rem;margin:0 0 .9rem;font-size:.8rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#FFF8EC}
.hero-kicker .zi{display:inline-grid;place-items:center;width:1.7em;height:1.7em;font:700 1.05rem/1 var(--font-zh);letter-spacing:0;background:var(--color-primary);color:var(--color-on-primary);border-radius:2px}
.hero-title{font-size:clamp(2.2rem,4.2vw,3.2rem);font-weight:800;line-height:1.16;letter-spacing:-.02em;color:#fff;margin:0 0 12px;text-shadow:0 2px 4px rgba(0,0,0,.55)}
.hero-subtitle{max-width:720px;font-size:clamp(1.05rem,1.9vw,1.25rem);font-weight:600;line-height:1.6;color:#fff;margin:0;text-shadow:0 2px 4px rgba(0,0,0,.5)}
.page-hero::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:12px;background:var(--color-canvas);z-index:3;
  -webkit-mask:var(--m-battlement) 0 100%/24px 100% repeat-x;mask:var(--m-battlement) 0 100%/24px 100% repeat-x}
/* ---- layout ---- */
.page-layout{display:flex;gap:3rem;align-items:flex-start;padding-block:36px 40px}
.sidebar{width:var(--sidebar-width);flex:none;position:sticky;top:1.5rem}
.page-main{flex:1;min-width:0}
.profile-card{position:relative;background:var(--color-surface);border:1px solid var(--color-border);box-shadow:var(--shadow-card);padding:22px 20px 18px;border-radius:var(--radius-sm)}
.profile-card::before,.profile-card::after{content:"";position:absolute;width:24px;height:24px;background:var(--color-yellow-gold);opacity:.85;
  -webkit-mask:var(--m-corner) 0 0/100% 100% no-repeat;mask:var(--m-corner) 0 0/100% 100% no-repeat}
.profile-card::before{top:5px;left:5px}.profile-card::after{bottom:5px;right:5px;transform:rotate(180deg)}
.avatar{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 22%;border-radius:999px 999px var(--radius-sm) var(--radius-sm);box-shadow:0 0 0 4px var(--color-surface),0 0 0 5px var(--color-yellow-gold);background:var(--color-surface-tint)}
.profile-card h2{font-size:1.32rem;margin:1.2rem 0 .1rem}
.profile-zh{margin:0;font:500 .92rem/1.4 var(--font-zh);letter-spacing:.2em;color:var(--color-ink-faint)}
.profile-roles{margin:.5rem 0 0;font-size:.92rem;line-height:1.5;color:var(--color-ink-muted)}
.profile-links{list-style:none;margin:.9rem 0 0;padding:.8rem 0 0;border-top:1px solid var(--color-border-subtle);display:grid;gap:.4rem;font-size:.95rem;font-weight:500}
.profile-links a{color:var(--color-ink)}
.profile-links a:hover{color:var(--color-red)}
/* ---- content: headings, rules, bullets ---- */
.section-title{display:flex;align-items:center;gap:.65rem;font-size:clamp(1.6rem,3vw,2.1rem);margin:0 0 .15rem}
.section-title::before{content:var(--glyph,none);flex:none;display:inline-grid;place-items:center;width:1.5em;height:1.5em;font:700 .6em/1 var(--font-zh);color:var(--color-on-primary);background:var(--color-primary);border-radius:2px}
.motif-underline,.section-title::after{display:block}
.section-title+.motif-underline,.title-underline{width:72px;height:8px;margin:.5rem 0 1.2rem;background:var(--motif-stroke);-webkit-mask:var(--m-accent) 0 0/100% 100% no-repeat;mask:var(--m-accent) 0 0/100% 100% no-repeat}
hr.motif-wall,.markdown-body hr{border:0;height:36px;margin:2.6rem 0;color:var(--motif-wall);opacity:calc(var(--motif-opacity) * .85);background:currentColor;
  -webkit-mask:var(--m-tower) 50% 100%/auto 100% no-repeat,var(--m-wall) 0 100%/auto var(--wall-h) repeat-x;mask:var(--m-tower) 50% 100%/auto 100% no-repeat,var(--m-wall) 0 100%/auto var(--wall-h) repeat-x}
.markdown-body ul:not([class]),.bullet-list{list-style:none;padding:0;margin:0 0 1.2rem}
.markdown-body ul:not([class])>li,.bullet-list>li{position:relative;padding-left:1.4rem;margin:.3rem 0}
.markdown-body ul:not([class])>li::before,.bullet-list>li::before{content:var(--bullet-char,"") / "";position:absolute;left:0;top:.32em;font:700 .74em/1.5 var(--font-zh);color:var(--color-primary)}
/* ---- news / pubs ---- */
.news{list-style:none;margin:0;padding:0}
.news>li{display:grid;grid-template-columns:8rem minmax(0,1fr);gap:1.2rem;padding:1rem 0;border-bottom:1px solid var(--color-border)}
.news time{font-size:.88rem;color:var(--color-ink-faint);font-variant-numeric:tabular-nums;padding-top:.2rem}
.news__title{font-weight:700;margin:0 0 .2rem}.news__desc{margin:0;font-size:.94rem;color:var(--color-ink-muted)}
.tag-new{display:inline-grid;place-items:center;font:700 .72rem/1 var(--font-zh);color:var(--color-on-primary);background:var(--color-primary);padding:.22rem .38rem;border-radius:2px;margin-right:.5rem;vertical-align:.12em}
.pub{display:grid;grid-template-columns:2.4rem minmax(0,1fr);gap:0 .5rem;padding:1.1rem 0;border-bottom:1px solid var(--color-border)}
.pub__n{font:700 1rem/1.5 var(--font-zh);color:var(--color-primary);text-align:right}
.pub h3{font-size:1.06rem;line-height:1.4;letter-spacing:-.01em;margin:0 0 .25rem}
.pub p{margin:0;font-size:.94rem}.pub .venue{font-style:italic;color:var(--color-ink-faint);margin:.1rem 0 .45rem}
.chips{display:flex;flex-wrap:wrap;gap:.4rem;margin:0;padding:0;list-style:none}
.chip{--c:var(--color-primary);display:inline-flex;gap:.35em;align-items:center;padding:.18rem .5rem;font-size:.78rem;font-weight:700;color:var(--c);text-decoration:none;border:1px solid color-mix(in srgb,var(--c) 40%,transparent);background:color-mix(in srgb,var(--c) 10%,var(--color-surface));border-radius:var(--radius-xs)}
.chip .zi{font:700 .95em/1 var(--font-zh)}
.chip--gold{--c:var(--color-gold-ink)}.chip--green{--c:var(--color-green)}.chip--orange{--c:var(--color-orange)}.chip--brown{--c:var(--color-brown-medium)}
/* ---- footer (dark in both themes) ---- */
.site-footer{position:relative;margin-top:3.5rem;background:var(--footer-bg);color:var(--footer-text)}
.footer-top-rule{height:3px;background:linear-gradient(to right,var(--color-red),var(--color-yellow-gold) 50%,var(--color-brown-deep))}
.footer-gate-silhouette{display:block;width:120px;height:84px;margin:0 auto;padding-top:0;background:#E2B24A;opacity:.28;-webkit-mask:var(--m-gate) 50% 100%/contain no-repeat;mask:var(--m-gate) 50% 100%/contain no-repeat}
.footer-wall{height:var(--wall-h);background:#E2B24A;opacity:.22;-webkit-mask:var(--m-wall) 0 100%/auto 100% repeat-x;mask:var(--m-wall) 0 100%/auto 100% repeat-x}
.footer-simple{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-block:22px;font-size:.88rem}
.footer-simple strong{color:#fff}.footer-simple a{color:var(--footer-link)}
/* ---- floating buttons (KSL jump-to-top shape: 48px / radius 16px) ---- */
.fab-stack{position:fixed;right:24px;bottom:24px;z-index:999;display:flex;flex-direction:column;gap:10px}
.fab{position:relative;width:48px;height:48px;border-radius:16px;display:grid;place-items:center;padding:0;cursor:pointer;background:var(--color-ink);color:var(--color-ink-inverse);border:1.5px solid rgba(255,255,255,.2);box-shadow:0 4px 16px rgba(0,0,0,.22);font:700 1.1rem/1 var(--font-zh);transition:background var(--transition-fast)}
.fab svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.fab:hover,.fab:focus-visible{background:var(--color-primary);color:var(--color-on-primary)}
:root[data-theme="dark"] .fab{background:var(--color-surface);color:var(--color-yellow-gold);border-color:var(--color-yellow-border)}
:root[data-theme="dark"] .fab:hover{background:var(--color-primary);color:var(--color-on-primary)}
.fab__label{position:absolute;right:calc(100% + 12px);top:50%;transform:translate(6px,-50%);opacity:0;pointer-events:none;white-space:nowrap;font:600 .8rem/1 var(--font-family);padding:.5rem .7rem;border-radius:var(--radius-sm);background:var(--color-ink);color:var(--color-ink-inverse);transition:opacity .15s,transform .15s}
.fab:hover .fab__label,.fab:focus-visible .fab__label{opacity:1;transform:translate(0,-50%)}
/* ---- responsive ---- */
@media (max-width:960px){
  .page-layout{flex-direction:column;gap:1.5rem}
  .sidebar{position:static;width:100%}
  .profile-card{display:grid;grid-template-columns:132px 1fr;gap:0 1.2rem;align-items:start}
  .avatar{grid-row:1/4}
  .profile-card h2{margin-top:0}
  .profile-links{grid-column:1/-1}
}
@media (max-width:560px){.news>li{grid-template-columns:1fr;gap:.2rem}.fab-stack{right:14px;bottom:14px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
/* ===== nav dropdown (KSL structure: hover + focus-within; header is static so the panel is absolute) ===== */
.navbar__item.has-dropdown{position:relative}
.navbar__item.has-dropdown>.navbar__link{display:inline-flex;align-items:center;gap:5px}
.navbar__caret{transition:transform .2s ease}
.navbar__item.has-dropdown:hover .navbar__caret,.navbar__item.has-dropdown:focus-within .navbar__caret{transform:rotate(180deg)}
.navbar__dropdown{position:absolute;top:100%;left:-12px;min-width:250px;margin:6px 0 0;padding:6px 0;list-style:none;background:var(--color-surface);border:1px solid var(--color-border);border-top:2px solid var(--color-yellow-gold);border-radius:var(--radius-md);box-shadow:var(--shadow-hover);opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .2s,transform .2s,visibility .2s;z-index:30}
.navbar__item.has-dropdown:hover .navbar__dropdown,.navbar__item.has-dropdown:focus-within .navbar__dropdown{opacity:1;visibility:visible;transform:none}
.navbar__dropdown-link{display:block;padding:8px 16px;font-size:.9rem;font-weight:550;line-height:1.4;color:var(--color-ink);text-decoration:none}
.navbar__dropdown-link:hover{background:var(--color-surface-warm);color:var(--color-red)}
/* ===== mobile panel: absolute under the static header, accordion rows (KSL .mobile-nav-*) ===== */
.mobile-nav{display:none;position:absolute;left:0;right:0;top:100%;z-index:40;background:var(--color-surface);border-bottom:2px solid var(--color-primary);box-shadow:var(--shadow-hover);max-height:calc(100dvh - var(--header-height));overflow:auto}
.mobile-nav.is-open{display:block}
.mobile-nav__list{list-style:none;margin:0;padding:6px 20px 14px}
.mobile-nav__row{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--color-border-subtle)}
.mobile-nav__link,.mobile-nav__trigger{flex:1;display:flex;align-items:center;gap:.6rem;min-height:48px;padding:10px 4px;background:none;border:0;font:650 1.05rem/1.3 var(--font-family);color:var(--color-ink);text-align:left;text-decoration:none;cursor:pointer}
.mobile-nav__link[aria-current="page"]{color:var(--color-red)}
.mobile-nav__zi{display:inline-grid;place-items:center;width:1.55em;height:1.55em;font:700 .8rem/1 var(--font-zh);color:var(--color-on-primary);background:var(--color-primary);border-radius:2px}
.mobile-nav__sub{display:none;list-style:none;margin:0;padding:0 0 8px 2.4rem}
.mobile-nav__sub.is-open{display:block}
.mobile-nav__sub a{display:block;padding:9px 4px;font-size:.95rem;font-weight:550;color:var(--color-ink-muted);text-decoration:none}
/* ===== news cutting card (image, outlet, date, link, caption) ===== */
.news-cutting{display:grid;grid-template-columns:minmax(0,1fr) 168px;gap:1.2rem;padding:1.1rem 0;border-bottom:1px solid var(--color-border)}
.news-cutting__meta{display:flex;flex-wrap:wrap;gap:.35rem .7rem;align-items:center;margin:0 0 .3rem;font-size:.84rem;color:var(--color-ink-faint)}
.news-cutting__title{margin:0 0 .25rem;font-size:1.05rem;line-height:1.35;letter-spacing:-.01em}
.news-cutting__title a{color:var(--color-ink);text-decoration:none}.news-cutting__title a:hover{color:var(--color-red);text-decoration:underline}
.news-cutting__fig{margin:0}
.news-cutting__thumb{display:block;position:relative;padding:0;border:1px solid var(--color-border-dark);background:var(--color-surface);cursor:zoom-in;box-shadow:var(--shadow-subtle)}
.news-cutting__thumb img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;object-position:top}
.news-cutting__thumb::after{content:"";position:absolute;right:6px;bottom:6px;width:22px;height:22px;background:var(--color-primary);border-radius:4px;opacity:.92;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5'/%3E%3C/svg%3E") center/70% no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5'/%3E%3C/svg%3E") center/70% no-repeat}
.news-cutting__cap{margin:.4rem 0 0;font-size:.8rem;line-height:1.45;color:var(--color-ink-faint)}
.outlet{display:inline-flex;align-items:center;gap:.4em;padding:.12rem .5rem;font-size:.76rem;font-weight:700;letter-spacing:.02em;color:var(--color-brown-medium);background:var(--color-brown-tint);border:1px solid var(--color-border);border-radius:var(--radius-xs)}
.outlet::before{content:var(--outlet-zi,"媒");font:700 .95em/1 var(--font-zh);color:var(--color-primary)}
/* ===== media card grid (Engagement) ===== */
.media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:1.25rem;list-style:none;margin:0;padding:0}
.media-card{display:flex;flex-direction:column;background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-md);box-shadow:var(--shadow-subtle);overflow:hidden;transition:box-shadow var(--transition-fast),transform var(--transition-fast)}
.media-card:hover{box-shadow:var(--shadow-hover);transform:translateY(-2px)}
.media-card__img{aspect-ratio:16/10;object-fit:cover;width:100%;display:block;background:var(--color-surface-tint)}
.media-card__body{padding:.85rem 1rem 1rem;display:flex;flex-direction:column;gap:.35rem;flex:1}
.media-card__title{margin:0;font-size:1rem;line-height:1.35;letter-spacing:-.01em}
.media-card__title a{color:var(--color-ink);text-decoration:none}.media-card__title a:hover{color:var(--color-red);text-decoration:underline}
.media-card__meta{margin:0;font-size:.82rem;color:var(--color-ink-faint);display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
/* ===== grants & awards timeline ===== */
.timeline{list-style:none;margin:0;padding:0 0 0 0;position:relative}
.timeline::before{content:"";position:absolute;left:5.6rem;top:.4rem;bottom:.4rem;width:2px;background:linear-gradient(var(--color-border-dark),var(--color-border-dark)) }
.timeline__item{display:grid;grid-template-columns:4.4rem 2.4rem minmax(0,1fr);gap:0 .6rem;padding:.6rem 0 1.1rem}
.timeline__year{font-weight:800;font-size:1.05rem;color:var(--color-ink);text-align:right;font-variant-numeric:tabular-nums;padding-top:.15rem}
.timeline__mark{position:relative;z-index:1;justify-self:center;display:grid;place-items:center;width:1.9rem;height:1.9rem;font:700 .95rem/1 var(--font-zh);color:var(--color-on-primary);background:var(--color-primary);border-radius:var(--radius-xs);box-shadow:0 0 0 4px var(--color-canvas)}
.timeline__item--grant .timeline__mark{background:var(--color-brown-medium)}
:root[data-theme="dark"] .timeline__item--grant .timeline__mark{background:var(--color-yellow-gold);color:#16110E}
.timeline__title{margin:0 0 .15rem;font-weight:700;line-height:1.4}
.timeline__meta{margin:0;font-size:.9rem;color:var(--color-ink-muted)}
/* ===== team card ===== */
.team-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:1.25rem;list-style:none;margin:0;padding:0}
.person-card{display:flex;flex-direction:column;align-items:flex-start;gap:.6rem;padding:1.1rem;background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-md)}
.person-card__avatar{width:88px;height:110px;object-fit:cover;object-position:50% 20%;border-radius:999px 999px var(--radius-xs) var(--radius-xs);box-shadow:0 0 0 3px var(--color-surface),0 0 0 4px var(--color-yellow-gold);background:var(--color-surface-tint)}
.person-card h3{margin:.2rem 0 0;font-size:1.05rem}.person-card p{margin:0;font-size:.9rem;color:var(--color-ink-muted)}
/* ===== misc page (wenjunzhu MISCELLANEOUS: run-in labels + short lists) ===== */
.misc-group{margin:0 0 2rem}
.misc-group__label{margin:0 0 .5rem;font-size:1.05rem;font-weight:800;letter-spacing:0;display:flex;gap:.55rem;align-items:center}
.misc-group__label::before{content:var(--glyph,"杂");display:inline-grid;place-items:center;width:1.55em;height:1.55em;font:700 .8em/1 var(--font-zh);color:var(--color-on-primary);background:var(--color-primary);border-radius:2px}
.quote{margin:1.2rem 0;padding:.9rem 1.2rem;border-left:3px solid var(--color-yellow-gold);background:var(--color-surface-warm);color:var(--color-ink-muted)}
.quote p{margin:.25rem 0}.quote cite{display:block;margin-top:.4rem;font-size:.86rem;color:var(--color-ink-faint);font-style:normal}
/* ===== charts (inline SVG from Liquid; tokens recolour them) ===== */
.chart{margin:0 0 2rem}.chart__title{font-weight:800;margin:0 0 .5rem}
.chart__svg{display:block;max-width:100%;height:auto;overflow:visible}
.chart__grid{stroke:var(--color-border);stroke-width:1}
.chart__tick{fill:var(--color-ink-faint);font:500 11px var(--font-family)}
.chart__val{fill:var(--color-ink);font:700 11px var(--font-family)}
.chart__bar{fill:var(--color-primary)}.chart__bar:hover{fill:var(--color-red-deep)}
.chart__line{fill:none;stroke:var(--color-primary);stroke-width:2.5;stroke-linejoin:round}
.chart__area{fill:var(--color-primary);fill-opacity:.1}
.chart__dot{fill:var(--color-canvas);stroke:var(--color-primary);stroke-width:2.5}
.chart__data summary{cursor:pointer;font-size:.9rem;color:var(--color-primary)}
.chart__data table{border-collapse:collapse;font-size:.9rem;margin-top:.5rem}.chart__data th,.chart__data td{padding:.25rem .8rem;border-bottom:1px solid var(--color-border);text-align:left}
.chart__source{font-size:.82rem;color:var(--color-ink-faint);margin:.4rem 0 0}
/* ===== responsive: hamburger is mobile/tablet-portrait only (KSL breakpoint 980px) ===== */
@media (max-width:980px){.navbar__nav .navbar__links{display:none}.masthead__toggle-btn{display:grid}}
@media (min-width:981px){.mobile-nav{display:none!important}}
@media (max-width:640px){.news-cutting{grid-template-columns:1fr}.news-cutting__fig{order:-1;max-width:240px}.timeline::before{left:1.2rem}.timeline__item{grid-template-columns:2.4rem minmax(0,1fr);gap:0 .7rem}.timeline__year{grid-column:2;text-align:left;order:-1}.timeline__mark{grid-row:1/3}}
```

---

## 6. Page layouts (wireframes)

Common frame on every page: header (76 px, static), hero banner (300 px; Home 420 px) cut by the battlement edge, then `.container.page-layout`: left `aside.sidebar` (260 px) and `main.page-main` (fluid, text measure 72ch), then the dark footer. Container max `--container-max: 1240px`. Walls (`~~~`) are Markdown `---` or `hr.motif-wall`. Page order and the nav are fixed by the brief.

### 6.1 Home (About, then News; wenjunzhu + kwanminlee)

```
Desktop (1280)
+------------------------------------------------------------------------------+
| [NTU] | [CL] Chen Lou     CV  Research v  Teaching v  Grants&Awards v ...      |  header 76px, 2px cinnabar line
+------------------------------------------------------------------------------+
| hero 420px  (lattice, scrim)                                        .--.     |
|  [学] HOME                                                          |学|     |  ghost glyph
|  Chen Lou                                                           '--'     |
|  Influencer marketing, advertising and consumer psychology                   |
|  [ Research ] [ CV (PDF) ]                                                   |
|##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  ##  |  battlement edge
+---------------+--------------------------------------------------------------+
|  .--------.   | [简] About                                                   |
|  | arch   |   | ___ accent                                                   |
|  | photo  |   | Lead paragraph (1.14 rem), then 2 to 3 paragraphs            |
|  '--------'   |                                                              |
|  Chen Lou     | ~~~~~~~~~~~~~~~~~~~~~~~ [tower] ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ |
|  Assoc. Prof. | [研] Research interests      (topic chips)                    |
|  WKWSCI, NTU  | ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ [tower] ~~~~~~~~~~~~~~~~~~~~~~~ |
|  ------------ | [新] News                                                    |
|  Scholar      |  12 Nov 2026  [新] Title (link out)                 [cutting] |
|  ORCID        |               outlet chip, one-line description               |
|  NTU profile  |  3 Oct 2026   Title                                           |
|  LinkedIn     |  > Earlier news (details)                                     |
|  [CV (PDF)]   | ~~~~~~~~~~~~~~~~~~~~~~~ [tower] ~~~~~~~~~~~~~~~~~~~~~~~~~~~~ |
|               | [文] Selected publications (3)             All publications > |
+---------------+--------------------------------------------------------------+
| footer: 3px rule / gate silhouette / wall run / name | (c) / updated          |
+------------------------------------------------------------------------------+
                                                          fixed: [Search][中][Moon][Up]

Mobile (390)
+------------------------+
| [NTU]|[CL] Chen Lou [=]|   hamburger opens an accordion panel under the bar
+------------------------+
| hero 300px             |
| [学] HOME / h1 / tag   |
|##  ##  ##  ##  ##  ## |
| .------.  Chen Lou     |   full card on Home
| | arch |  Assoc. Prof. |
| '------'  WKWSCI, NTU  |
| Scholar  ORCID  NTU    |
| About ...              |
| ~~~~~ [tower] ~~~~~    |
| Research interests     |
| News (cutting above    |
| text, 240px)           |
+------------------------+
                  [Tools]  [Up]  (speed dial)
```

### 6.2 CV

```
hero [历] CV                                         sidebar | Curriculum vitae        [Download PDF]
                                                     (card)  | [学] Education
                                                             |   PhD, University, Year          2013 - 2018
                                                             |   Dissertation: ...  (italic)
                                                             | ~~~~ tower ~~~~
                                                             | [职] Appointments
                                                             |   Associate Professor, WKWSCI, NTU   2023 - present
                                                             | ~~~~ tower ~~~~
                                                             | [评] Editorial and reviewing   (details if long)
Mobile: dates drop under each title; sidebar collapsed to the "Connect" row.
```

### 6.3 Research (with Publications)

```
hero [研] Research
sidebar | [研] Research themes (three themes, optional 壹 贰 叁 trio, one paragraph each)
        | ~~~~ tower ~~~~
        | [文] Publications               (anchor #publications)
        |  +----------------------------------------------------------+
        |  | Search [___________] [Reset]  Type: [All][Journal][Conf]  |
        |  | Year [All v]  Topics: [Influencer marketing (12)] [..]    |
        |  | 39 of 49 publications                                      |
        |  +----------------------------------------------------------+
        |  [chart] Publications per year      [chart] Citations per year
        |  2026
        |   1  Title ....................................  [figure]
        |      Authors; venue (italic)
        |      [刊 Journal] [DOI] [Cited by 48] [topic] [PDF]
        | ~~~~ tower ~~~~
        | [稿] Working papers            (anchor #working-papers)
```

### 6.4 Teaching

```
hero [课] Teaching
sidebar | [课] Courses                                   (anchor #courses)
        |  +-----------------+------------+------------------+---------+
        |  | Course          | Programme  | Semester (AY)    | Rating  |   th scope="col"
        |  +-----------------+------------+------------------+---------+
        |  | BC 1234 Title   | Undergrad  | S1 AY24/25 - now | 4.7/5   |
        |  +-----------------+------------+------------------+---------+
        | ~~~~ tower ~~~~
        | [师] Supervision                                (anchor #supervision)
Mobile: each row becomes a stacked card with data-label captions (td::before); no sideways scroll.
```

### 6.5 Grants and Awards

```
hero [奖] Grants & Awards
sidebar | [资] Grants   (anchor #grants)
        |  2026  [资]  Title                       <- timeline: year | mark | text
        |  |            PI . Funder . SGD 100,000
        |  2024  [资]  ...
        | ~~~~ tower ~~~~
        | [奖] Awards   (anchor #awards)
        |  2025  [奖]  Best Paper Award, Conference
```

### 6.6 Team

```
hero [同] Team
sidebar | [师] Current members                         (anchor #current)
        |  +---------+ +---------+ +---------+
        |  | arch    | | arch    | | arch    |      cards, 3 columns on desktop
        |  | name    | | name    | | name    |
        |  | role yrs| | role yrs| | role yrs|
        |  +---------+ +---------+ +---------+
        | ~~~~ tower ~~~~
        | [友] Alumni (compact list)                  (anchor #alumni)
```

### 6.7 Engagement (media coverage)

```
hero [媒] Engagement
sidebar | Filters: [All][Articles][Video][Chinese-language]
        | [媒] Media coverage                         (anchor #media)
        |  +---------+ +---------+ +---------+
        |  | 16:10   | | 16:10   | | poster  |       media cards, 3 columns
        |  | outlet  | | outlet  | | play    |
        |  | date    | | date    | | outlet  |
        |  | headline| | headline| | headline|
        |  +---------+ +---------+ +---------+
        | ~~~~ tower ~~~~
        | [讲] Talks and interviews                    (anchor #talks, list form)
```

### 6.8 Miscellaneous (wenjunzhu MISCELLANEOUS, user decision 3)

```
Desktop
+--------------------------------------------------------------------------+
| header                                                                    |
| hero 220px  [杂] Miscellaneous                                 (ghost 杂) |
|## ## ## ## ## battlement edge ## ## ## ## ##                              |
+--------------+-----------------------------------------------------------+
| card (arch)  | [学] Methods and tools            <- run-in label + chip    |
| Chen Lou     |   之 Experiments and surveys; R, Python, SPSS              |
| ...          |   之 Content analysis                                       |
|              |                                                           |
|              | [书] Reading                                               |
|              |   之 Book title (Wikipedia)                                |
|              |   +-------------------------------------------------+     |
|              |   | quote well, 3px gold rule: original line        |     |
|              |   | translation line               - Source         |     |
|              |   +-------------------------------------------------+     |
|              | ~~~~~~~~~~~~~~~~~~~~ [tower] ~~~~~~~~~~~~~~~~~~~~~~~~~     |
|              | [评] Service                       (anchor #service)       |
|              |   > Editorial boards (details, 12)                          |
|              |   > Reviewing (details, 20)                                 |
|              |   > Conferences (details)                                   |
|              |   > University service (details)                            |
+--------------+-----------------------------------------------------------+

Mobile: hero 220px; collapsed card row (avatar, name, "Connect"); groups stack; details closed.
```

---

## 7. Motion, accessibility, print

### 7.1 Reduced motion (supervisor G-7)

Everything that moves, with default duration: nav underline width (.28 s), dropdown fade and 6 px rise (.2 s), caret rotation (.2 s), media-card lift (.18 s), floating-button colour and label slide (.15 to .18 s), back-to-top reveal (.25 s), optional hero parallax (off by default), smooth scrolling. Nothing loops, nothing auto-plays, nothing flashes.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
  .hero-bg-layer, .hero-lattice-layer { transform: none !important; }
  .media-card:hover { transform: none; }
}
```
JS honours it too: `matchMedia('(prefers-reduced-motion: reduce)')` disables parallax and uses instant `scrollTo` (re-read on the `change` event). **tested**: the CSS rule is in the rendered prototype; reduced motion itself was not emulated.

### 7.2 Keyboard and focus

- **Skip link** first in the DOM: `<a class="skip-to-content" href="#main-content">Skip to main content</a>` (KSL class), visible on focus, bilingual label.
- Focus ring on every interactive element: `:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px }` (9.3:1 on canvas day, 12.3:1 night). Never `outline: none` without a replacement.
- Order follows the DOM: skip link, brand (NTU link, home link), nav items (dropdown children after their parent), sidebar, main, footer, floating buttons (Search, Translate, Theme, Top). Floating buttons come last in the DOM so they do not interrupt reading.
- Dropdown: opens on focus-within, Esc closes. Hamburger: Enter and Space toggle, Esc closes and refocuses. Dialogs: native focus trap, Esc closes, focus returns to the opener. Filters: chips are `<button aria-pressed>`. Shortcuts: `/` and Ctrl or Cmd+K open search; ignored while typing in a field.
- No keyboard trap anywhere (the dialogs are the only modal states and always close with Esc).

### 7.3 ARIA and semantics

- Landmarks: `header` (banner), `nav aria-label="Main navigation"`, `main#main-content`, `aside aria-label="Profile"`, `footer` (contentinfo). One `h1` per page (the hero title); `h2` for sections, `h3` for entries.
- Hamburger: `aria-expanded`, `aria-controls`, `aria-label`. Accordion buttons: `aria-expanded`. Current page: `aria-current="page"`. Decorative SVG and masks: `aria-hidden="true"` or CSS-only. Hanzi chips: `aria-hidden="true" translate="no"`.
- Floating buttons: native `<button>` with `aria-label` in both languages; theme button `aria-pressed`; speed-dial toggle `aria-expanded`. Hover labels `aria-hidden`.
- Live regions: filter count and search count are `role="status" aria-live="polite"`.
- External links: a visually hidden "(opens in a new tab)" and `rel="noopener"`; the `↗` is `aria-hidden`.
- Tables: `<caption>`, `th scope="col"` and `scope="row"`; scroll regions `tabindex="0" role="region" aria-label`.
- Language: `<html lang>` follows the toggle; each bilingual span has its own `lang`; names, titles, DOIs carry `translate="no"`.
- Text resizing: rem units; no fixed heights on text blocks; layout holds at 200 % zoom and 320 CSS px wide without horizontal scroll (except the chart SVGs, which scale down, and code).
- Forced colours: `@media (forced-colors: active) { hr, .page-hero::after, .title-underline { mask: none; background: none; } hr { border-top: 1px solid CanvasText; height: 1px } .chip, .outlet { border: 1px solid CanvasText } }`.

### 7.4 Print stylesheet (CV first)

`assets/css/print.css` (`media="print"`), **untested**:

```css
@page { margin: 18mm 16mm; }
@media print {
  :root { --color-canvas: #fff; --color-ink: #000; --color-ink-faint: #333; --color-primary: #7F1D14; }
  body { font-size: 10.5pt; line-height: 1.45; background: #fff; color: #000; }
  .navbar, .page-hero, .fab-stack, .site-footer .footer-gate, .site-footer .footer-wall, .footer-top-rule,
  .mobile-nav, .skip-to-content, .news-more summary, .chart__data summary, .publication-controls, dialog { display: none !important; }
  .page-layout { display: block; }
  .sidebar { position: static; width: auto; margin-bottom: 8mm; }
  .profile-card { box-shadow: none; border: 0; padding: 0; } .profile-card::before, .profile-card::after { display: none; }
  .avatar { width: 28mm; aspect-ratio: auto; border-radius: 0; box-shadow: none; float: left; margin-right: 6mm; }
  .markdown-body hr, hr.motif-wall { height: 1px; border-top: .5pt solid #999; mask: none; background: none; margin: 6mm 0; }
  .section-title::before, .title-underline, .tag-new { display: none; }
  .markdown-body ul:not([class]) > li::before { content: "-" ; color: #000; }
  a { color: #000; text-decoration: none; }
  .cv a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 8.5pt; word-break: break-all; }
  .site-footer { background: none; color: #000; margin: 0; } .site-footer * { color: #000 !important; }
  details:not([open]) > *:not(summary) { display: block !important; }   /* print the collapsed service lists */
  h2, h3, .pub, .timeline__item, .cv-entry { break-inside: avoid; }
}
```
The CV page also offers the real PDF as the primary print path.

---

## 8. Translation: "translate to Chinese" (decide first; D6)

| Option | How | For | Against |
|---|---|---|---|
| (a) Google Translate widget | Third-party script rewrites the DOM | no maintenance | Not dependable from mainland China (Google services are commonly blocked there [UNVERIFIED here, widely reported]); sends visitor data to Google and sets a cookie (needs a notice); **rewrites names, publication titles and journal names** (it cannot know they must stay Latin); machine quality on academic prose; mutates the DOM that Studio edits; the translated state cannot be linked, indexed or checked; accessibility of the injected bar is poor |
| (b) Curated `*_zh` fields, in-place swap | Each translatable field has a Chinese sibling in YAML or front matter; the layout prints both, CSS shows one | works offline and in China, no third party, exact control of names and terms, bilingual search, no layout shift, editable in Studio's data forms | someone must write the Chinese; untranslated items must fall back |
| (c) Hybrid | (b) plus the widget for anything missing | covers gaps | inherits every problem of (a) for the gaps and mixes human and machine text on one page |
| (d) Twin `/zh/` pages (wenjunzhu) | a second copy of each page | real Chinese URLs, hreflang | doubles the files to edit, drifts out of sync, does not translate data lists |

**Recommendation: (b), with English fallback and no widget.** Reasons: supervisor G-4 (blocked in China, mangles names, fights the editor); the content is mostly short list items with names and titles that must stay Latin; the owner is a Chinese-literate scholar who can review Chinese text; the data model is cheap to extend now and expensive later. Fallback rule: an item with no `*_zh` keeps its English text (tagged `lang="en"`), so the Chinese view never has holes. A future `/zh/` twin generator can be added without changing any data file.

### 8.1 Data model (applies to every data file and Studio form)

- Rule: every human-readable text field `x` may have a sibling `x_zh`. Fields that are **never translated**: `authors`, `venue`, `journal`, `doi`, `url`, publication `title` (use `title_zh` only when an official Chinese title exists), person names, outlet names that are proper names (use `outlet_zh` only for a real Chinese name).
- Per file: `navigation.yml` `title_zh`; `sections.yml` `title_zh`; `news.yml` `title_zh`, `desc_zh`, `caption_zh`, `outlet_zh`, `alt_zh`; `publications.yml` `title_zh` (rare), `summary_zh`, `topics_zh` (list), `award_zh`; `courses.yml` `title_zh`, `program_zh`; `grants.yml` and `awards.yml` `title_zh`, `funder_zh`, `desc_zh`; `team.yml` `role_zh`, `interests_zh` (the person's Chinese name only if the person supplies it); `media.yml` `title_zh`, `note_zh`; `author.yml` `title_zh`, `affiliation_zh`, `bio_zh`; `misc` groups `label_zh`.
- UI strings in `_data/i18n.yml` (`search: {en: "Search", zh: "搜索"}`), printed with `{% include i18n.html key="search" %}` (same markup as `t.html`).
- Page prose: front matter `title_zh`, `hero_subtitle_zh`, `body_zh` (Markdown in a block scalar, rendered with `markdownify` inside `<div class="t-zh" lang="zh-Hans" hidden>`). Studio shows `*_zh` fields next to their English fields in the front-matter and data panels.
- **The Chinese name**: none exists, so `author.name_zh` is empty and the header, sidebar and seal show English only. Never auto-generate or machine-translate her name. When a verified name arrives (A4 reports a candidate from two articles; the supervisor decides when it counts as verified), fill `name_zh` and the optional slots appear (`.brand-zh`, `.profile-zh`, seal characters).
- Chinese text is Simplified (`zh-Hans`) unless the owner says otherwise.

### 8.2 Markup, CSS and script

`_includes/t.html` (**tested**: output checked for a translated item, an untranslated item; `md=true` path not run):

```liquid
{%- comment -%}Bilingual text. {% include t.html en=item.title zh=item.title_zh %}  (tag="div" for blocks, md=true to markdownify). Missing zh keeps English, tagged lang="en".{%- endcomment -%}
{%- assign tag = include.tag | default: "span" -%}
{%- if include.md -%}{%- assign en_out = include.en | markdownify -%}{%- assign zh_out = include.zh | markdownify -%}{%- else -%}{%- assign en_out = include.en -%}{%- assign zh_out = include.zh -%}{%- endif -%}
{%- if include.zh and include.zh != "" -%}<{{ tag }} class="t-en" lang="en">{{ en_out }}</{{ tag }}><{{ tag }} class="t-zh" lang="zh-Hans" hidden>{{ zh_out }}</{{ tag }}>{%- else -%}<{{ tag }} class="t-fallback" lang="en">{{ en_out }}</{{ tag }}>{%- endif -%}
```

```css
/* one language visible at a time; both are in the HTML (search engines and Studio see both) */
html[data-lang="zh"] .t-en { display: none; }
html[data-lang="zh"] .t-zh[hidden] { display: inline; }
html[data-lang="zh"] div.t-zh[hidden], html[data-lang="zh"] p.t-zh[hidden] { display: block; }
```

```js
/* assets/js/ui.js (untested sketch) */
function setLang(l) {
  var h = document.documentElement;
  if (l === 'zh') { h.setAttribute('data-lang', 'zh'); h.lang = 'zh-Hans'; } else { h.removeAttribute('data-lang'); h.lang = 'en'; }
  try { localStorage.setItem('cl_lang', l); } catch (e) {}
  document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
    b.textContent = l === 'zh' ? 'EN' : '中';
    b.setAttribute('aria-label', l === 'zh' ? '切换到英文' : 'Switch to Chinese');
  });
}
```

Deep link `?lang=zh` sets the language (shareable). The state persists across pages with `localStorage('cl_lang')`. Search results, the search dialog, chart captions and `alt` text follow the language; numbers and Latin names do not change. Studio canvas: add `html[data-studio] .t-zh[hidden] { display: block }` so editors see both languages stacked with a small "中" tag (section 9).

Native-speaker review of every Chinese string is a release gate; the Chinese nav labels in 5.1 are proposals.

---

## 9. Site Studio frontend reskin (brief; the separate Chen Lou copy only)

Scope: look and language of the editor UI. Behaviour, ribbon, git flow and publish stay as A2 specifies. Files in `site-studio/public/`: `studio.css` (426 lines, Fluent-style tokens), `hub.css`, `index.html`, `logo.svg`, `js/app.js` (`applyAccent`).

- **Accent from the site JSON** (`sites/chenlou.json`): `"color": "#A3261B"`, `"accent": {"light": "#A3261B", "dark": "#F07A67"}`. `applyAccent()` already maps it to `--accent`, `--title-bg` and hover and soft variants, so the title bar turns cinnabar with no code change.
- **Palette** (`:root` in `studio.css`, replacing Fluent greys and blue): `--bg #F3EBDA`, `--surface #FFFCF5`, `--surface-2 #FAF4E6`, `--border #E2D5B8`, `--border-strong #CDBB93`, `--text #261C16`, `--muted #66554A`, `--hover #EFE5CE`, `--pressed #E6D9BC`, `--canvas #E9DFC9`, `--ok #3F6B22`, `--warn #8A5300`, `--danger #8C1D18`. Dark: `--bg #16110E`, `--surface #221A15`, `--surface-2 #1B1410`, `--border #3A2E26`, `--border-strong #54443A`, `--text #F0E6D2`, `--muted #B9AA95`, `--hover #2C221B`, `--pressed #352A22`, `--canvas #100C0A`, `--danger #FF9A88`. [UNVERIFIED: AA ratios of the editor-only values `--ok`, `--warn`, `--danger`, `--hover`, `--pressed` were not computed; run the section 2.5 script on them when building.] Danger red sits close to the brand red, so every danger state also carries an icon and a word.
- **Motifs** (same masks as the site, via a small `studio-motifs.css`): a 6 px crenel line under the title bar (`--motif-wall` at 40 %), a 2 px imperial-yellow rule on the title bar bottom, the gold corner ornament on the hub cards, the seal in `logo.svg` (cinnabar, "CL"). Nothing animated. The editor canvas renders the site's own CSS, so site motifs, hanzi chips and both themes already show inside it.
- **Fonts**: `--font` currently ends in "Apple SD Gothic Neo" (Korean). Replace with `-apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", system-ui, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif` (system only, nothing to download; the editor is local). The editor's font picker (user decision open question 5 in `00-PLAN.md`) gains three entries: the site font stack, "Chinese sans (system)", "Chinese serif (system)" (`"Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif`).
- **Chinese UI**: a 中/EN switch in the title bar (same behaviour as the site's: stored in `localStorage`), UI strings in one dictionary file (A2 owns the plan). Data and front-matter panels show `*_zh` fields directly under their English field with a "中" tag.
- **Theme panel** (reads `_data/theme.yml`, selectors `:root` and `:root[data-theme="dark"]`): sliders for `--container-max` (900 to 1800), `--header-height` (52 to 140) and `--sidebar-width` (200 to 340); palette switch (cinnabar, bamboo, persimmon); ornament switches (the keys in 2.4); scrim opacity 0.60 to 0.80 (minimum enforced by the control, section 2.5 rule 3).
- **Alt text and cards**: every image field requires `alt`; card definitions map to `.news-cutting`, `.pub`, `.media-card`, `.person-card`, `.timeline__item`, `.misc-group` (section 1.5).
- **Hub page** (`hub.css`): one card for this site only; band gradient cinnabar to tea brown; tagline in English and Chinese; status pill unchanged. No link to the other three sites (isolation, supervisor G-3).

---

## 10. Implementation map and QA

```
_config.yml                          # kramdown GFM, permalink /:title/, exclude planning and studio
_data/  navigation theme author sections i18n news publications media team grants awards courses metrics hero_images search_suggestions (.yml)
_includes/ head header hero-banner sidebar footer fab search-dialog lightbox t i18n theme-vars
           chart-bars chart-line news-item news-cutting pub-item media-card person-card timeline-item
_layouts/  default page home
_pages/    home cv research teaching grants-awards team engagement miscellaneous 404 (.md)
assets/css/ tokens fonts motif-masks main print (.css)   assets/js/ head-init ui search filters (.js)
assets/fonts/ PlusJakartaSans*.woff2  NotoSerifSC-Bold-hanzi-subset.woff2  OFL texts
images/ hero/ news/ people/ media/ ; favicon.svg  apple-touch-icon.png  search.json
```

Build order that avoids rework (supervisor G-10): tokens and masks first, then layouts and header, then data files **with their `*_zh` fields and Studio forms together**, then components, then JS.

QA checklist for Phase 6:

1. Re-run the contrast script on the final tokens; no FAIL rows.
2. `grep -nE "position:\s*(sticky|fixed)"` finds only `.fab-stack`; Playwright scroll test at 375, 768, 1440 px (5.1).
3. Keyboard-only pass: skip link, nav and dropdowns, hamburger, dialogs, filters, floating buttons.
4. `prefers-reduced-motion` emulation: no transitions, no parallax.
5. Chinese rendering check on Mac, Windows and Android: system CJK, `CL Hanzi` glyphs, line-height, no italic CJK.
6. Night theme: photo, hero, charts, chips, timeline marks, footer.
7. 200 % zoom and 320 px width: no horizontal scroll, nothing clipped.
8. Print preview of CV.
9. Build with the `github-pages` gem version GitHub uses; `jekyll build` has no Liquid warnings; the chart includes tested here ran on Jekyll 4.4.1, so re-test on the Pages gem.
10. Studio opens every page; canvas shows motifs; forms edit `*_zh` and `alt`.

---

## 11. Verification status, risks, open items

### 11.1 What was checked in this session

- Palette contrast: every row in section 2.5 computed (Python, WCAG formula). No FAIL rows.
- Rendering (Chromium via Playwright, on pages built from this CSS): header with KSL anatomy; hero with lattice, scrim, ghost glyph and battlement edge; profile card with the real `profile.jpg`; headings with accent; wall separators with tower; bullets; news; publication entries and chips; dark footer with gate and wall; floating buttons with day and night styling; dropdown open state; timeline; media cards; team cards; news cutting card; misc group and quote; both charts. Day theme at 1280 px for all; night theme at 1280 px for the core set; 390 px for the core set (before the component additions).
- Jekyll 4.4.1 builds of `chart-bars.html`, `chart-line.html`, `t.html` and `search.json` on sample data.
- Unicode Unihan lookups for all characters in section 4.6 and Wiktionary wikitext for 回, 教, 四 (both fetched 2026-12-03).
- Nav width at 1000 to 1280 px with the prototype nav (fits; gap 77 px at 1000 px).

### 11.2 Not checked

- The final CSS at 390 px and in night theme for the new components; all interactive behaviour (dropdown keyboard, speed dial, dialogs, filters, language toggle, theme toggle); screen-reader output; Safari and Firefox rendering of `mask` and the `content` alt-text syntax (Chrome only was available); the font subset (no Noto Serif SC source file on this machine, so its size is an estimate); AA ratios for Studio-only colours; real Chinese labels (proposed, unreviewed).

### 11.3 Open items for the owner or user

1. Native-speaker review of the Chinese nav labels, section titles and the choice of marker characters (学 for Home, 同 for Team, 之 as the list bullet).
2. Hamburger below 981 px means tablets in portrait get the mobile menu (KSL does the same). Say if tablets should keep the full bar (it would need two rows).
3. Banner photos: none are supplied; until then every banner uses the ink-to-cinnabar gradient with the lattice. Supply images with rights, or approve the gradient as final.
4. CV PDF: none exists yet; the Download button stays hidden until one is placed in `assets/files/`.
5. Cited-by and citation series: A4 numbers with sources (OpenAlex 12,561, h 33, retrieved 2026-12-03); Scholar figures unverified.
6. Team photos and names: consent for anyone not already public on the Wix site.
7. Download Noto Serif SC and run the subset command (section 3.2), or set `ornaments.hanzi_font: system`.
8. `ornaments.level` default is `subtle`; the client may want `none` for a plain launch.
9. Chinese name slot stays empty until a verified name is supplied (user decision 7).
