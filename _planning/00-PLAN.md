# Chen Lou Site: Master Plan (v3, awaiting user sign-off)

Status: updated 2026-12-03 after the supervisor's Phase B review. Reports 01 to 05 are written and reviewed. Report fixes (listed under "Fixes in progress") are being applied by the analysts. Nothing is built yet.

## Goal

A modern, academic, warm Chinese-themed GitHub Pages (Jekyll) site for Prof. Chen Lou, Associate Professor at the Wee Kim Wee School of Communication and Information (WKWSCI), Nanyang Technological University, Singapore, since March 2023 (sources: her CV; NTU Research Hub 2024-03-15; AAA 2025 speaker page, see `04-web-research.md` section 0.1). Editable through a separate Site Studio forked for her.

## Locked decisions (from the user)

- Work only in `profchenlou.github.io`. All other folders are read-only (one exception: the approved backup folder below).
- No push. No AI as git author or co-author, ever. This overrides any default attribution line a tool suggests. Also no AI credit in the footer, README, `<meta name="generator">` or `_config.yml`. Final check: `git log --format='%an %ae%n%B'` contains no AI name and no `Co-Authored-By`.
- Pages: Home (with News), CV, Research (with Publications), Teaching, Grants & Awards, Team, Engagement (media coverage), Miscellaneous. There is no separate home page: the top-left name in the navbar is Home. So the navbar has the name brand plus 7 items.
- Day and night theme.
- Floating buttons: site-wide search, translate to Chinese, theme switch, jump to top.
- Navbar is never sticky or fixed on any screen. Only the four floating buttons may be fixed. Hamburger menu on mobile only. Header, footer, sidebar.
- Design: look closest to KSL, structure like kwanminlee and wenjunzhu (profile sidebar, section order), Chinese colours and motifs, CSS-only motifs in layout, never inside page content.
- Images, news cuttings, publication data and graphs must all be easy to edit from the studio.

## Decisions from the user (2026-12-03)

1. The GitHub repo `profchenlou/profchenlou.github.io` exists and is empty. Nothing is pushed.
2. Her photo is `profile.jpg` (194 KB) in the repo root. Do not use `rev_IMG_0635.JPG` (27 MB, serial numbers in metadata).
3. Agents may read the Word CV `Documents/2026 CHEN LOU_CV_Oct_27.doc`. Phone, address, date of birth and IDs stay out of every file.
4. Miscellaneous holds things that do not belong on other pages, like wenjunzhu's MISCELLANEOUS page. The Wix Service content is a candidate.
5. Hamburger menu is mobile only. Desktop navbar follows the KSL structure.
6. Hosting: account `profchenlou`, default domain `https://profchenlou.github.io`.
7. Her Chinese name is 陈楼 (from the user). Do not use any other Chinese name. Display `Chen Lou` and `陈楼`; citations stay `Lou, C.`; never split the name into given and family; JSON-LD uses `name` only; mark the name `notranslate`.
8. Backup of `_planning/` goes to `chenlou-site/_planning-backup/` (approved, the only write allowed in a read-only folder).
9. Site Studio: the existing `site-studio` (Kwan's) is never changed and no command is run inside it. We copy it with rsync (no `.git`) into a new, separate Site Studio for Chen Lou, with no link to the Kwan upstream (`update.js` deleted). A2's small server edits (Publish-off mode, own port and config, Chinese fonts, EXIF strip) are made in the copy only. Before its first launch set `SITE_STUDIO_DATA` and a pre-created signed-out file, so the copy never touches Kwan's app data or keychain token.
10. Privacy: office phone, office address, date of birth and IDs are not stored in any file and not shown on the site unless the user says so.

## Settled by the analysts (the user may overrule)

- Studio location: `profchenlou.github.io/studio/`, the whole folder git-ignored, and `exclude: [studio/]` in `_config.yml` (with the slash). Tested: without the exclude, `studio/**` including `node_modules` lands in `_site`.
- Translate button: curated Chinese fields (`*_zh`) edited in the studio. No Google widget (blocked in mainland China, mangles names and titles).
- Journal of Advertising Best Article: the 2022 award (CV lists it in its 2023 row). 2025 plaque is the AAA Best Purpose Paper.

## Team

| ID | Task | Output | Status |
|----|------|--------|--------|
| A1 | Reference Jekyll sites | `01-reference-jekyll-sites.md` | accept with fixes |
| A2 | Site Studio and fork plan | `02-site-studio.md`, `02-site-studio-strings.md` | accept; writes `07-data-spec.md` |
| A3 | Wix and CV content | `03-content-inventory.md` | accept with fixes |
| A4 | Web research | `04-web-research.md` | accept with fixes |
| A5 | Design system | `05-design-system.md` | accept with fixes |
| S | Supervisor | `06-supervisor-review.md` | Phase A and B done |

Coordination: `AGENT-CHAT.md`. Read-only check: `06-check-readonly.sh`.

## Fixes in progress (from the supervisor's Phase B)

- A1: Jekyll version, `studio/` wording, banned bullet 福, name `陈楼`, theme attribute.
- A2: write `07-data-spec.md` (one data contract: top-level lists of flat maps, `*_zh` siblings, bare `doi`, `authors` as one string); fix theme selector; replace "Studio's own tests pass" with unit tests plus a smoke test (e2e is hard-wired to the Kwan sites); first-launch step.
- A3: stale name lines; publication merge plan with counts (CV first, then DOI-verified record, then Wix text).
- A4: lower confidence on ResearchGate, LinkedIn and Scholar; rename `recent_2024_2026`; clean title artefacts. The wrong Chinese name and the office phone and address are already removed (by M).
- A5: seal and slots for `陈楼`, add U+9648 and U+697C to the hanzi subset, chart include that renders correctly inside Studio's canvas, optional NTU logo (off by default), "sample" labels on wireframes, hamburger breakpoint as one setting.

## Requirements

- Search: static site, so a Liquid-generated JSON index plus client-side code. Covers pages, publications and news. Substring matching so Chinese text works. Keyboard accessible.
- Chinese fonts: subset or `unicode-range`, or a system font stack. Self-hosted subsets, because Google Fonts is slow or blocked in mainland China. Same for the studio.
- Accessibility: WCAG AA contrast in both themes, `prefers-reduced-motion`, visible keyboard focus, skip link, ARIA labels on the hamburger and floating buttons, alt text on every image, Chinese-character bullets drawn in CSS with `aria-hidden`.
- Theme attribute is `:root[data-theme="dark"]` and language is `data-lang`, in every file and in the studio profile.
- Data contract first: `07-data-spec.md` is agreed before Phase 1. Graphs and news cuttings are in it (graphs: dated, sourced numbers and a chart that states its year basis; news cuttings: image, outlet, date, link, caption, alt).
- Publication merge rule: CV first, then the DOI-verified record, then Wix text, one owner for `publications.yml`.
- Charts are inline SVG built by Liquid and must render correctly in Studio's canvas (count with `items.size`, float division).
- Studio isolation: own port, own `config.json`, `sites/` holds only the Chen Lou profile, no shared `node_modules`, Publish off until the user enables it, commit author is the user, never an AI.
- Images: record provenance per image. Where rights are unclear, link out and use a small thumbnail. Strip EXIF on every published image (mandatory: two Wix originals carry GPS). Use the studio's own optimiser.
- Team page: only people and photos already public on the Wix site. No student photo, thesis data or co-author name goes live without consent.
- No external profile link (Scholar, ResearchGate, LinkedIn, X) goes on the site until she confirms the URL. ORCID `0000-0002-5506-5835` is verified.
- Keep `_planning/` out of the public repo: add it to `.gitignore` at scaffold time.
- Local Jekyll build uses the same `github-pages` gem version as GitHub (223, Jekyll 3.9.0).

## Phases after sign-off

1. Data contract and scaffold: `_config.yml`, layouts, includes, `_data`, `_pages`, assets, studio profile; data files and studio forms designed together.
2. Content: fill `_data` and pages from A3 and A4, optimise images.
3. Design: tokens, day and night themes, motif CSS, header, sidebar, footer.
4. Features: search, translate, theme switch, back to top, mobile menu, lightbox, charts.
5. Studio: create the Chen Lou copy, register the site, restyle, add Chinese strings and CJK fonts, round-trip every data file, add the smoke test.
6. Verify: local build with the pinned gem; unit tests and smoke test pass in the copy; Studio-canvas chart check; scroll test at 375, 768 and 1440 px (no sticky or fixed header); contrast check; link check; hanzi subset includes U+9648 and U+697C; `grep studio _site` finds nothing; privacy grep (phone, address) over `_site`; `git log` author scan; read-only check script; backup re-sync.

## Answers from the user (2026-12-03, later)

1. Hamburger: mobile and tablets (980 px and below, as KSL).
2. Git: commits use the user's own identity for now; her identity is added later. Her GitHub account is `profchenlou`. No push.
3. `studio/` is its own separate git repo (inside `profchenlou.github.io/studio/`, git-ignored by the site repo, `exclude: [studio/]` in Jekyll), so she can download it.
4. The NTU office address may be shown. The phone number may not.
5. No NTU logo. It is her personal academic site.
6. List all publications, conference papers and talks, in the wenjunzhu style but not a copy: mix in KSL's look, Jekyll elements and Chinese motifs.
7. Keep the work lean. The analyst agents were over-complicating things; no more agents unless needed.

Still unanswered, defaults used: photo rights (use `profile.jpg`), banner images (plain gradient), students' photos (none until consent), profile links (ORCID only), Chinese text review (mark for native review), CV PDF (hide the button), ornaments level (subtle).
