# Supervisor Review (S)

Scope: quality control of the five worker reports and the master plan. Checks: hard-rule violations, wrong or unsourced facts, contradictions between reports, gaps against the user's brief. Phase A reviews the draft `00-PLAN.md`. Phase B (the five reports) is appended below when the main session triggers it.

Severity: High = blocks a locked decision or breaks a hard rule. Medium = will cause rework or a wrong build if ignored. Low = polish or clarification.

## Phase A

Date: 2026-12-03. Reviewed: `AGENT-CHAT.md`, `00-PLAN.md` (draft, 3490 bytes at 11:27). Workers' reports `01` to `05` did not exist yet when this was written.

### A. Baseline snapshot (done)

- `06-baseline-snapshot.txt` was taken at 11:28 and re-taken at 11:29 after a script fix. It holds, per read-only folder: file count, newest file mtime, a manifest sha1 (path + size + mtime of every file), and for git repos HEAD, branch, a refs sha1 and `git status --porcelain`. Excluded: `node_modules`, `.git`, `.DS_Store`.
- `06-check-readonly.sh` re-measures and prints a diff against the baseline (exit 0 = unchanged, 1 = changed). `./06-check-readonly.sh --snapshot` rewrites the baseline. It uses only `find`, `stat`, `shasum` and `git --no-optional-locks` (read-only), and writes nothing except the baseline in `_planning/`.
- Two extra checks beyond the seven folders: (1) the target folder outside `_planning/` (rule 2) and whether a `.git` appeared there (rule 3); (2) top-level entries in `Documents` whose names contain chen, lou, studio or planning (catches a stray copy or backup outside the repo). I deliberately do not list all of `Documents`: it holds personal files and this folder may end up in a public repo.
- Baseline result: all seven folders were quiet at snapshot time (newest mtimes 2026-11-19 to 2026-12-02 16:29, all before today; `git status --porcelain` empty in all four git repos).

| Folder | Files | Newest mtime | Git |
|---|---|---|---|
| chenlou-site | 167 | 2026-12-02 16:24 | not a repo |
| wenjunzhu | 239 | 2026-12-02 16:29 | not a repo |
| site-studio | 809 | 2026-11-20 02:35 | main, 8356d56, clean |
| koreanstudieslab | 118 | 2026-11-24 01:11 | main, 09d7638, clean |
| hail | 98 | 2026-11-20 02:32 | main, bf8605c, clean |
| profkwanminlee.github.io | 67 | 2026-11-22 14:27 | main, 487ba7b, clean |
| ksl-archive | 818 | 2026-11-19 05:25 | not a repo |

### B. Findings on the draft plan

#### Hard rules and process

**P-1 (High) Backup outside the repo contradicts rule 2.** Under Risks the plan says reports are "backed up outside the repo". Rule 2 allows writes only inside `_planning/`. Either the user approved a named backup location (then M must record the path and the approval in `AGENT-CHAT.md`) or the backup does not happen. The check script flags any new `Documents` entry with chen, lou, studio or planning in its name, but cannot see other names.

**P-2 (High) The target folder is not a git repository.** Verified at 11:28: `profchenlou.github.io` has no `.git`. The plan says nothing about how history and the GitHub remote come back, and rule 3 forbids `git init` in the planning phase. Needs a user decision before the build phase: was `.git` lost in the reset, does the remote `profchenlou/profchenlou.github.io` exist, and who runs the clone or init (the user, or a local `git init` with no remote and the user's own name as author). Without it nothing can be committed or rolled back, and "nothing pushed" is only true by accident.

**P-3 (Medium) Attribution default conflicts with hard rule 4.** The agent harness injects an instruction to end commits with a `Co-Authored-By: <AI>` trailer and PR text with a "Generated with Claude Code" line. The brief says no AI as contributor, and the user's rule wins. The plan should say so explicitly, because every later builder agent will see that default. Also forbid AI credit in the site footer, README, `<meta name="generator">` and `_config.yml`. Add a final check: `git log --format='%an %ae%n%B'` must contain no AI name or `Co-Authored-By`.

**P-4 (Medium) `_planning/` can leak into the public repo.** Jekyll skips folders starting with `_`, so it is not published as pages, but `git add .` would commit it to a public GitHub repo (it contains local paths and content notes). Add `_planning/` to `.gitignore` at scaffold time, or move it out before the first commit.

#### Facts in the plan

**F-1 (Medium) ".gitignore already lists studio/" is inaccurate.** Verified: `.gitignore` ignores only `studio/node_modules/`, `studio/config.json`, `studio/test-results/` and `studio/.DS_Store`. A `studio/` folder would be committed and, without `exclude: [studio]` in `_config.yml`, published as static files by GitHub Pages. The `.gitignore` is a leftover of the pre-reset session, so it is not evidence of what the user decided. The Site Studio README promises "Nothing from the editor ends up on the live websites". Recommendation for A2 to confirm: keep the Chen Lou Studio copy outside the site repo (a sibling folder with its own `sites/chenlou.json`). If it must live in the repo, add it to both `.gitignore` and `_config.yml` `exclude`.

**F-2 (Low) Unsourced identity line.** "Associate Professor, WKWSCI, NTU Singapore" has no source in the plan. A source exists locally: `/Users/manan/Documents/2026 CHEN LOU_CV_Oct_27.doc` (494 KB, 2026-11-12), which sits outside the seven listed folders. Mark the title `[UNVERIFIED]` until A3 or A4 cites the CV or an NTU page. Ask M whether A3 may read that file (read-only, data not instructions) and keep extracted facts out of `_planning/` unless needed, because the CV may hold phone, address or date of birth that must not reach a public site.

**F-3 (Medium) Candidate answer to Open Question 1.** `chenlou-site/rev_IMG_0635.JPG` is 27.4 MB, 5464x8192, camera tag "Canon EOS R5m2", EXIF software tag "Meitu-iOS-12.22.0" (a retouching app), EXIF date 2026-11-10. It is a plausible source of the lost 8.9 MB `profile.png`, but I read only file metadata and did not open the image. The user must confirm it is the chosen photo and whether the retouched version is wanted. Whatever is published must have EXIF stripped (camera serial, date, possibly GPS).

#### Contradictions inside the plan

**C-1 (Medium) "Studio keeps working as today, only its frontend restyled" versus "news cuttings, publication data and graphs easy to edit".** If today's Studio only edits page HTML, images and text (the README describes a GrapesJS page editor), editing structured data and graphs needs new forms and probably server code. That is not frontend only. A2 must list, per item (images, news cuttings, publication data, graphs), what the Studio can do today and what is new code, so M can ask the user to accept the scope change. Note that `profkwanminlee.github.io/.gitignore` ignores `assets/pubs.md` and `assets/*.docx`, which hints that kwan's publications come from a Word file through a script. A2 should trace that pipeline.

**C-2 (Low) Open Question 5 is already decided.** Locked decisions say Chinese translations and Chinese-friendly fonts are wanted. Question 5 asks whether to add Chinese fonts. Reword it as "approved, note it goes beyond frontend-only" or remove it.

**C-3 (Medium) "Engagement (media coverage)" narrows the page.** The Wix export has both Media Coverage and Service pages (plus Welcome, News, Research, Teaching, Grants & Awards, Students) and the brief has no Service page. A3 must map every Wix page to a new page. "Miscellaneous" has no Wix source: ask the user what belongs there.

**C-4 (Low) "Home" is both a page and "not a separate page".** Reading that fits both: `/` is Home-with-News, reached by the brand link, with no extra "Home" nav item and no separate landing page. State that in the plan so A5 designs seven nav items plus the brand. Also ask whether the hamburger is mobile-only (as the plan says) or on all widths.

#### Gaps against the brief

**G-1 (High) `wenjunzhu` has no owner.** A1's task is "kwanminlee, KSL, HAIL". The brief says "structure like kwanminlee and wenjunzhu". `wenjunzhu` is saved static HTML (CV, MISCELLANEOUS, PUBLICATION, RESEARCH, SELECTED WORKING PAPERS, TEACHING, plus an English home and a Chinese-language home `朱文君 _ 南洋理工大学南洋商学院.html`). It is the source of the "CV" and "Miscellaneous" page names, the section order and a ready bilingual example. Assign A1 or A5 to analyse its layout, order and the EN/ZH pair, and feed it into the translate decision.

**G-2 (High) Graphs and news cuttings have no owner or data model.** Nobody is tasked with: what "graphs" are (publication counts per year? citation trends?), where the numbers come from (dated and sourced by A4), the data file, the chart method (static site, no build step: inline SVG or one vendored library, not a CDN dependency that fails offline) and the Studio form. Same for news cuttings: image, outlet, date, link, caption, alt text. Add to A2 (Studio forms and schema), A4 (data) and A5 (chart style).

**G-3 (High) Studio isolation is not specified.** "Separate from the kwan/KSL/HAIL studio" needs concrete requirements for A2 to confirm: own port; own `config.json`; `sites/` holds only `chenlou.json`; no shared `node_modules`; and no auto-update from the Kwan upstream. The README says the Studio "updates itself" through `git pull` from `profkwanminlee/site-studio`, so a copy that keeps its `.git` and `origin` would pull Kwan's changes and break the separation. Decide: cut the link, or deliberately track it. Also confirm that Publish stays off (no remote and no credentials) until the user switches it on, and what author name the Studio writes on commits (rule 4).

**G-4 (Medium) Translate button decision blocks the data model.** The Google Translate widget loads a third-party script, is blocked in mainland China, rewrites the DOM, mangles names and titles, and fights Studio-edited content. Curated Chinese fields (`*_zh`) need to exist in every data file and Studio form from the start. Decide before scaffolding, not after. In either case set `lang` correctly (Simplified for Singapore unless the user says otherwise) and mark names, publication titles and decorative CJK bullets `notranslate`. The Chinese name stays out until a source confirms it (Open Question 2 is right).

**G-5 (Medium) Search has no method.** GitHub Pages allows only whitelisted plugins, so the index must be a Liquid-generated JSON file and client-side code. It must cover pages, publications and news, work for Chinese text (substring match, because word splitting is unreliable) and be keyboard accessible.

**G-6 (Medium) Chinese fonts and weight.** CJK web fonts run to several MB. Require subsetting or `unicode-range`, or a system stack (PingFang SC, Microsoft YaHei, Noto), for the site and the Studio. Google Fonts is slow or blocked in mainland China, so prefer self-hosted subsets.

**G-7 (Medium) Accessibility and motion are missing from the plan.** Add: WCAG AA contrast in both themes (cinnabar, vermilion and gold often fail on one of the two backgrounds), `prefers-reduced-motion`, visible keyboard focus, skip link, hamburger and floating-button ARIA labels, alt text for every image, and Chinese-character bullets drawn in CSS with `aria-hidden` so screen readers do not read them. A5 must source each character's meaning and avoid any with inauspicious or religious connotation.

**G-8 (Medium) Non-sticky navbar needs a test.** KSL and kwan CSS may use a sticky or fixed header. Phase 6 should grep for `position: sticky|fixed` on the header and scroll-test at 375, 768 and 1440 px. The only fixed elements allowed are the four floating buttons.

**G-9 (Medium) Image rights and privacy.** Wix images may be stock licensed only to that Wix site, and news cuttings carry third-party copyright. A3 should record provenance per image and default to link-out plus a small thumbnail where rights are unclear. Team page: only people and photos already public on the Wix site. No phone, address or birth date from the CV. Use the Studio's own optimiser so `.studio-optimized.json` (already present, `{"version":1,"files":{}}`) stays consistent.

**G-10 (Medium) Phase order.** The Studio schema check is last (Phase 5). Data files and Studio forms should be designed together in Phase 1 and round-tripped after Phase 2, or the data model will be redone. Phase 6 should also run the Studio's own tests on the copy (the README claims 78 unit and 47 end-to-end; I have not run or verified that), the read-only check script, an AI-author scan of `git log`, and a link check.

**G-11 (Low) Hosting facts are missing.** GitHub account and repo name, Pages source (branch or Actions), custom domain (kwan has a `CNAME`), and `_config.yml` `url`. Ask the user. The local Jekyll build should use the same `github-pages` gem version as GitHub so the local result matches the live one.

### C. Requests to M

1. Resolve P-1 and P-2 with the user before the build phase.
2. Reassign or extend scope: `wenjunzhu` analysis (G-1), graphs and news-cutting data model (G-2), Studio isolation checklist (G-3), page mapping of Wix `Service` and `Welcome` (C-3).
3. Fix F-1 and C-2 in `00-PLAN.md`, add P-3, P-4 and G-7 to the plan.
4. Ask the user: the photo (F-3), the CV file (F-2), what goes in Miscellaneous, hamburger on all widths or mobile only, and the hosting facts (G-11).

## Phase B

Reviewed: `01` to `05` (incl. `02-site-studio-strings.md`), the updated `00-PLAN.md`, `AGENT-CHAT.md` to the M entry of 12:20. Method: every report was checked against its primary sources, not against the other reports. Totals below are checks I ran myself (scripts and fetches ran in the session scratchpad only; nothing outside `_planning/` was written).

### B0. Read-only and hygiene check

- `06-check-readonly.sh` first reported one change: `chenlou-site` 167 to 176 files. Independent count: the 167 original files are unchanged, the 9 new files are all under `chenlou-site/_planning-backup/` (the approved backup). I excluded that one path in the script (comment in the script header) and re-took the baseline; the check now prints OK. All four git repos: same HEAD, clean status. `site-studio` HEAD is still `8356d56`, clean.
- Target folder outside `_planning/`: the only new file is `profile.jpg` (193,986 bytes, JPEG 991x1200, EXIF holds only resolution tags), which is user decision 2. No `.git`, no `_site`, `.jekyll-cache` untouched (11 cache files dated 2026-12-02, git-ignored, from before the reset). A5's and A2's Jekyll builds left no residue in the repo folder. `_planning/` holds only `.md`, `.sh`, `.txt`.
- The backup was made at about 11:40, so it is stale and holds the pre-fix copies of `04-web-research.md` and `AGENT-CHAT.md` (wrong Chinese name, office phone and address). Re-sync with deletion after the fixes below.
- The session scratchpad is shared by all agents and holds CV-derived text (A3's parsed files; my own copy is deleted). Delete the scratchpad contents once the plan is final. I also overwrote a few `wix_*.txt` scratch files that share names with A4's scratch; harmless, the report is already written.

### B1. Findings

Severity: High = wrong fact the user already confirmed, or breach of a user decision or hard rule. Medium = will cause rework or a wrong build. Low = polish.

#### High

**B-1 (High) A4's Chinese name 娄晨 is wrong (user: 陈楼).** How A4 got there (section 9, sections 0, 7): two Lianhe Zaobao articles (2018-02-18, 2019-09-19) say "南洋理工大学黄金辉传播与信息学院助理教授娄晨"; the NTU English mirror of the 2019 story says "Asst Prof Chen Lou from NTU Wee Kim Wee School". I re-fetched both Zaobao pages and the NTU 2024 feature: the quotes are verbatim and the person quoted is plausibly her (same school and rank). What does not follow is that those characters are her name. The characters are a reporter's rendering of a Latin name. A4 set confidence "high" although its own caveat says "no NTU Chinese page or self-statement found". Root cause, and why the same slip can recur: A4 assumed "Lou" is her family name because citations read "Lou, C." and the NTU 2024 feature says "Lou Chen". If her Chinese name is 陈楼 (family name 陈 Chen, given name 楼 Lou), then "Chen Lou" is simply Chinese order in Latin letters, "Lou, C." is how journals filed it, and a journalist reading "Lou Chen" or "Chen Lou" could guess 娄晨. None of her own sources carry either name: the CV (searched, 0 hits for both), the Wix site (0), NTU pages. I also found no independent web source for 陈楼; it is user-supplied and I treat it as authoritative. Files that contain the wrong name, for M to fix:
- `04-web-research.md`: line 9 (summary), 10 (identity anchor 4), 1429 and 1431 and 1458 and 1461 (the two Zaobao media entries, `role` and `verified`), 1614 to 1633 (whole section 9, including the `chinese_name` YAML and the `娄辰` caveat), plus line 90 (LinkedIn warning built on the `娄辰` premise). 10 occurrences of 娄晨, 13 of 娄. Keep the Zaobao items as media coverage if she wishes, but without the name.
- `AGENT-CHAT.md`: line 72 (A4 entry) and line 108 (M correction; intended).
- `00-PLAN.md`: decision 7 (intended negative mention; consider rewording to "a name found in two newspapers" so the string does not spread).
- Backup copies: `chenlou-site/_planning-backup/04-web-research.md` and `AGENT-CHAT.md`.
- No occurrence in 01, 02, 02-strings, 03, 05.
- Files that still say "no Chinese name": `01-reference-jekyll-sites.md` lines 422, 454, 456, 466, 518 (`chinese_name: ""`); `03-content-inventory.md` line 2710; `05-design-system.md` lines 461, 641 (seal shows "C L"), 747, 1504, 1614. Not wrong at the time of writing, now stale (see B-14).
- Other A4 identity matches (checked, see B-9): publications are safe; profile links are not.

**B-2 (High) Office phone and address are recorded in two reports, against user decision 3.** `03-content-inventory.md` lines 95 to 98 and 110 to 114 (telephone, office location, mailing address, postal code) and `04-web-research.md` lines 119 to 121 (`office_phone`, `office_address`). Both come from the public Wix footer, and A3 notes that. Decision 3 says phone, address, date of birth and IDs stay out of every file; it does not exempt public office details. A3's proposed `person.yml` also carries `telephone`, `office_location`, `mailing_address` (from KSL's `director.yml`). Action: redact both reports and the backup ("office phone and address: on the old Wix footer, not copied"), drop those keys from the data spec, and ask the user whether the site may show the NTU office address (default no). The email `chenlou@ntu.edu.sg` is the only contact detail in the files (4 mentions) and is on the Wix site and NTU pages.

Privacy and rules scan, rest of `_planning/`: no date of birth, ID number, home address, family detail or personal email in any file. Student names appear only as the four Wix students and, in `03` section 17.9, nine supervised students with thesis and placement data (third-party data; needs consent before any publication, `_planning/` must stay git-ignored). No AI named as author or co-author anywhere; the only AI strings are the rules and A2's note that Studio's own test asserts no "claude/anthropic" identity. No AI credit text is planned: A5's footer has only the optional line "Built with Jekyll and GitHub Pages", which is fine.

#### Medium

**B-3 (Medium) No single data contract; field names and shapes disagree.** A2 says Studio lists must be top-level YAML lists of flat maps. A3 delivers named mappings and nested groups. Conflicts found:

| Item | A3 | A4 | A5 | A2 skeleton |
|---|---|---|---|---|
| file shape | `journal_articles:`, `courses:`, `grants:` mappings; team and service as `groups:` with `members:` | named mappings | flat lists | top-level lists |
| publication authors | string, `+` marks students | YAML list | string, her name wrapped `**Lou, C.**` | string |
| DOI | full URL in `doi`, extra `link` | bare DOI in `doi`, URL in `url` | `doi` (bare, chip builds URL), `url` | `doi` with `type: url` |
| publication type | none, `status` published/accepted/conditional | `journal-article`, `book-chapter` | `journal`, `conference`, `chapter`, `book`, `working`, `report` | none |
| year | print year, none for forthcoming | online-first year | `year` | `year` |
| news body | `text` | n/a | `desc` | none (`caption`) |
| image alt | n/a | n/a | `image_alt` (5.8) and `alt_zh` (8.1) | `alt` |
| grants period | `years` | `period` | `title_zh`, `funder_zh` | n/a |
| derived key names | n/a | `recent_2024_2026` (years in a key) | n/a | n/a |

Action: M or A2 writes one `_planning/07-data-spec.md` before Phase 1 (one table per `_data` file: file name, top-level list, flat scalar fields, `*_zh` siblings, which are required). Suggested resolutions: A5's `type` values; bare `doi` plus computed link; `authors` as one string (Studio forms edit flat scalars); `desc`; `alt` with `alt_zh`; `years` (shown) with `start` and `end` only if the chart needs them; drop the year-in-key flag.

**B-4 (Medium) Publication list is three overlapping sources, with no merge rule.** Wix 45 journal items plus 3 chapters plus 1 editorial (A3, counts verified); CV adds 15 journal articles, 8 chapters and editorials, 77 conference papers (A3 section 17); A4 has 70 DOI records (60 journal, 8 chapters, 1 conference, 1 thesis). A3's `status: conditional_accept` items are published in A4's list (for example brand activism, JIA 2024). Rule to adopt: CV is newest, then DOI-verified A4 record, then Wix text; one owner builds `publications.yml`. Decide whether the 77 conference papers are listed (they change the count shown by A5's filter and every chart). Chart basis must be one definition (A2's derived counts use the Wix print year: 2014:1, 2015:1, 2016:2, 2018:2, 2019:9, 2020:5, 2021:5, 2022:10, 2023:5, which I confirmed from the Wix text; A4's curated counts use the online-first year and differ). Crossref titles carry artefacts to clean before publishing: `Beyond ‘ I fancy you ’`, `onTelegram`, `<i>` tags.

**B-5 (Medium) Theme and language attributes disagree.** A1 recommends `html.dark-mode` and `html.light-mode`; A2's profile skeleton uses `html[data-theme="night"]`; A5's tokens use `:root[data-theme="dark"]`, with `data-lang="zh"`. Studio's `theme.selectors` must match the CSS text exactly. Adopt A5's (`:root`, `:root[data-theme="dark"]`) in every report and in A2's skeleton. A2 notes today Studio follows the OS; a manual toggle needs the duplicated dark block (A2 8.6), which A5's design already assumes.

**B-6 (Medium) A5's chart usage breaks inside Studio's canvas.** A5 calls `chart-bars.html` with `lk="name" vk="size"` on a `group_by` result. I ran Studio's own LiquidJS (10.30.1, in memory): `group_by` returns `size=2` for every group (the key count, not the group size) while `items.size` is correct, so the canvas would draw equal bars of height 2. Jekyll itself is fine: I built A5's two includes on Jekyll 3.9.0 (the `github-pages` 223 pin) and 4.4.1 with sample data, identical output, 9 bars, no NaN. A2 already warned about this and about integer `divided_by` (7 divided by 2 is 3.5 in Studio, 3 in Ruby). Fix in the include: count with a loop over `g.items | size`, or pre-build a `{label, value}` array.

**B-7 (Medium) Verification plan cannot run as written.** `00-PLAN.md` Phase 6 says the Studio's own tests pass; A2's rsync excludes `test/e2e` and Phase D drops e2e (they are hard-wired to the three Kwan sites). Only the 22 unit-test cases (3 files) remain, after A2's edits. Replace the sentence with: unit tests pass, plus a new smoke test that opens every page and edits one item per `_data` file. A2 says `npm test` is safe because it uses temp dirs; run it only in the new copy.

**B-8 (Medium) Hamburger breakpoint.** User decision 5: "mobile only". A5 hides the bar at 980 px and below, which includes tablets in portrait and small laptops (KSL's own breakpoint). A5 raises it itself (11.3 item 2). User decision needed.

**B-9 (Medium) A4's profile confidences are inflated; publications are solid.** Verified: ORCID `0000-0002-5506-5835` is on the authorship of all 68 OpenAlex works for author `A5031499110`; the 4 DOIs not in OpenAlex: 2 carry her ORCID in Crossref, the 2 Routledge chapters do not but are in her CV. 65 of 70 A4 titles appear in the CV or Wix text, the other 5 (two from 2021, two from 2025, one from 2026) are all on her ORCID-tagged OpenAlex list, so their titles differ only in typography. At risk: ResearchGate marked "high" (the page returned 403; the path came from a search result), LinkedIn `chen-lou-a9a70b92` (listing title only, HTTP 999), Google Scholar `qPKIf3MAAAAJ` (CAPTCHA, figure 14,730 from a search summary), X handle (A4 already says unverified), and the old claim that `cn.linkedin.com/in/chenlou` is another person (reasoned from the wrong Chinese name). Rule: no external profile link goes on the site until she confirms the URL; ResearchGate should read "medium". Other people with the same name exist (A4 section 0; my search also returned a Central South University engineer named Chen Lou).

**B-10 (Medium) Studio fork: A2 and the plan are consistent with the user's correction, with three gaps.** Checked: A2 only reads `site-studio` (rsync source), copies without `.git`, deletes `update.js`, drops the Kwan profiles, own port, cookie, app-data folder and config, edits only the copy. `site-studio` is unchanged (HEAD `8356d56`, clean). Gaps: (a) the first launch of the copy, before the isolation edits (A2 section 6 rows 3 to 6), would use `~/Library/Application Support/Site Studio` and could adopt Manan's Keychain token (A2 5.3). State "set `SITE_STUDIO_DATA` and a pre-created `signed-out` file before the first launch" as a hard step. (b) `00-PLAN.md` "Still open: Studio location pending A2" is stale; A2 recommends inside the repo, git-ignored, `exclude: [studio/]` (I reproduced all three exclude cases on Jekyll 3.9.0: no exclude copies `studio/**` including `node_modules`; `exclude: [studio]` also drops `studio-notes*`; `studio/` is exact). A1 still writes `exclude: [... studio ...]` without the slash and calls `studio/` "already git-ignored". (c) A git-ignored `studio/` has no backup (A2 open question 2). The user said "fork": say in the plan that the copy never gets Kwan's `.git`, and a new `.git` only inside `studio/` if the user asks.

**B-11 (Medium) NTU logo.** A5 5.1 puts the NTU logo link in the brand wrapper (KSL pattern). Using the university logo on a personal site usually needs permission. Ask the user or drop it; no logo file was supplied.

**B-12 (Medium) Photo.** `profile.jpg` is decided. The photographer and rights are still unconfirmed (A3). A3's older advice to prefer `rev_IMG_0635.JPG` is superseded; do not publish that file (27.4 MB, camera and lens serial numbers, retouching tag). EXIF: sampled two Wix originals (2019 and 2021 plaque photos): both have a GPS block, so A3's warning holds; A2's recommended 10-line "always strip EXIF" change is required, not optional.

**B-13 (Medium) Team and third-party data.** Four Wix students may be shown (names as on Wix); their photos need consent (A3 says one is an ID-style photo, one from a phone). The CV's nine supervised students with thesis and placement data and the named co-authors are third-party data; publish nothing from them without consent.

**B-14 (Medium) Consequences of the name 陈楼, to add to the plan and reports.** Display `陈楼` beside `Chen Lou` in header, sidebar and seal; set `author.name_zh` (A5's slot exists: `.brand-zh`, `.profile-zh`, a 2-character stacked seal). Add U+9648 and U+697C to the `CL Hanzi` subset and `unicode-range` (A5 lists 28 code points; both new ones are plain characters, no sensitive sense). Keep `Lou, C.` in every citation: do not auto-split or reorder the name, and in JSON-LD use `name` only (no `givenName` or `familyName`). Mark the name `notranslate`. A native-speaker review is already a release gate in A5; the owner can confirm the characters.

#### Low

- **B-15 A1:** all 13 line references checked are right. Errors: "Jekyll 3.10.x (inferred)": the local `github-pages` 223 pins 3.9.0; "`studio/` already git-ignored": only `studio/node_modules`, `config.json`, `test-results`, `.DS_Store` are; default bullet `"福"` is on A5's banned list; `chinese_name: ""` now stale. A1's use of 回 is as a lattice shape, which A5 allows.
- **B-16 A5 wireframes** show sample facts that look real (CV: "Dissertation", "2013 - 2018", "Associate Professor 2023 - present"). The CV says Associate Professor since March 2023, so the second matches by luck; label all wireframe data "sample".
- **B-17 A5 cultural check:** the 28 characters are right and well sourced; 杂 for Miscellaneous, 同 for Team and 之 as bullet should still go to the owner (A5 11.3 item 1).
- **B-18 A4 minor:** `recent_2024_2026` key name; Scholar and Scopus left blank honestly; two items "Wix-only" have no DOI by design.
- **B-19 A3 minor:** one number flagged `[UNCLEAR]` (CV citation table) is correctly not used; impact factors and tier labels from the CV are undated, keep them off the site.
- **B-20 Open item JA Best Article year:** resolved by A3 17.2 (it is the 2022 award, shown in the CV's 2023 row). Close it in the plan.

### B2. Spot-check log (what I verified myself)

| Report | Checks run | Result |
|---|---|---|
| A1 (13) | `position: fixed` at KML `main.css:282-284`, KSL `:195-196`, HAIL `:139-140`; `!important` at KSL `main.css:662`; KML `default.html:2` `class="dark-mode"`; `sitemap.xml` 387 bytes in all three; empty `.github/workflows`; commit counts 3, 9, 3; commit `88a088a`; `style="` counts 162, 76, 7; 59 inline underline links in `highly-cited.md`; 980 px at KML `main.css:855`; WZ 260 px grid in `shared-profile.css` | all correct; 3 errors listed in B-15 |
| A2 (13) | `theme.js:7`, `api.js:168`, `http.js:5`, `config.js:23-24`, `api.js:40-41`, `assets.js:12`, `git.js:123,216`, `optimize.js` 0.9 factor, `app.js:80-82`, `data.js:40-46`, `index.html:17`, `app.js:22`, `studio.css:24`; Jekyll exclude behaviour (3 configs, 3.9.0); LiquidJS `group_by` and `divided_by`; `github-pages` 223 pins Jekyll 3.9.0; derived per-year counts from the Wix text | all correct |
| A3 (12) | 9 courses, 4 students, 11 grants, 13 awards plus 4 supervised, 5 videos plus 13 articles, 39 service entries (2+3+3+6+21+4), 45+3+1 publications; byte size and pixel size of two Wix originals (exact); GPS block present in both; `profile.jpg` dimensions and EXIF | all correct; privacy issue B-2 |
| A4 (many) | OpenAlex author numbers and all 16 `counts_by_year` values (exact); 66 of 67 DOI records match Crossref on title and an author "Lou" (2 differ only by HTML tags; 1 timeout); 68 of 68 OpenAlex works ORCID-tagged; 65 of 70 titles in CV or Wix; two Zaobao quotes, NTU 2024 and AAA Sched quotes verbatim; AI Singapore page date and call name; 5 of 6 media URLs open with her name (Daily Mail returned a redirect I could not follow; DW page does not name her, as A4 says) | all correct except the name inference (B-1) and confidence labels (B-9) |
| A5 (many) | recomputed 114 contrast pairs from section 2.5: 0 mismatches, largest difference 0.005; five named pairs (cinnabar on canvas 6.83, night coral on night canvas 6.86, gold ink 5.91, decor gold 2.08 flagged "decor only", bamboo on tint 4.74); 28 of 28 hanzi definitions match Unihan `kDefinition`; `unicode-range` has 28 entries; chart includes built on Jekyll 3.9.0 and 4.4.1 | all correct; Studio-canvas bug B-6 |

### B3. Cross-report contradictions (summary)

1. Chinese name: A4 vs user (B-1). 2. Data shapes and field names (B-3). 3. Theme attribute: A1 vs A2 vs A5 (B-5). 4. A5 chart `size` vs A2 Studio behaviour (B-6). 5. Hamburger 980 px vs "mobile only" (B-8). 6. Plan "own tests pass" vs A2 dropping e2e (B-7). 7. A1 `exclude: studio` vs A2 `studio/` (B-10). 8. A1 bullet 福 vs A5 ban (B-15). 9. Counts of publications across A3, A4, CV (B-4). 10. `Studio location` and `Translate` still listed open in the plan though A2 and A5 decided.

### B4. Verdict per report

| Report | Verdict | Required fixes |
|---|---|---|
| 01 reference sites | Accept with fixes | B-15 corrections; `chinese_name` now `陈楼`; theme attribute (B-5); `exclude: [studio/]` |
| 02 Site Studio (+ strings) | Accept | B-5 skeleton selector; B-7 test plan; B-10 launch-order step; keep the fork wording |
| 03 content inventory | Accept with fixes | redact phone and address (B-2); convert named mappings to top-level lists per the data spec (B-3); update line 2710 for 陈楼 |
| 04 web research | Accept with fixes (rewrite section 9 and the name lines; not a full redo) | B-1, B-2, B-9 confidence downgrades, clean Crossref title artefacts |
| 05 design system | Accept with fixes | B-6 chart include, B-5 selector confirmation, B-14 name slot and seal and subset, B-11 logo, B-16 sample labels |

### B5. Decisions the user must make

1. Hamburger: tablets in portrait and below 981 px (A5 and KSL), or phones only? (B-8)
2. May the site show the NTU office address or phone? Default: no, and both are removed from the reports. (B-2)
3. Confirm how the name appears: `Chen Lou` with `陈楼`, citations stay `Lou, C.` (B-14).
4. Local git: author name and email for her commits, and when `git init` happens (still open).
5. `studio/` backup and delivery: separate private repo, zip, or tracked in the site repo (A2 question 2). (B-10)
6. NTU logo in the header: permission, or leave it out. (B-11)
7. Photographer or rights holder of `profile.jpg`; whether banner images exist or the gradient is final (A5 11.3 item 3).
8. Team: consent for the four students' photos; consent before any use of the nine supervised students' thesis and placement data. (B-13)
9. Publication scope: include the 77 conference papers and 25 keynotes? Which metric on the chart: OpenAlex (A4, dated) only, or also Google Scholar once she confirms the profile? Which profile links may appear (Scholar, ORCID, LinkedIn, ResearchGate)? (B-4, B-9)
10. Who writes and reviews the `*_zh` text (A5 makes native review a release gate)? Is Simplified Chinese right?
11. CV PDF for the Download button: supply or hide the button (A5 11.3 item 4).
12. `ornaments.level`: `subtle` (A5 default) or `none` for launch.

### B6. Proposed edits to `00-PLAN.md` (for M)

1. Goal: replace the `[UNVERIFIED]` sentence with the sourced line: Associate Professor at WKWSCI, NTU since March 2023 (CV; A4 section 0.1: NTU Research Hub 2024-03-15, AAA 2025 speaker page).
2. Decision 7: reword to "Her Chinese name is 陈楼 (from the user). Do not use any other Chinese name." (drops the rejected string). Add: "Display `Chen Lou` and `陈楼`; citations stay `Lou, C.`; never split the name into given and family; JSON-LD uses `name` only."
3. Add decision 10 (privacy): "Office phone, office address, date of birth and IDs are not stored in any file and not shown on the site unless the user says so."
4. Decision 9: add "never run commands inside `site-studio`; copy with rsync without `.git`; set `SITE_STUDIO_DATA` and the signed-out flag before the first launch; no `update.js`".
5. "Still open": remove Studio location (A2: `profchenlou.github.io/studio/`, git-ignored, `exclude: [studio/]`; backup and delivery stay open), remove Translate (A5: curated `*_zh`, pending user OK), remove JA Best Article year (2022, per CV). Add: hamburger breakpoint, NTU logo, photo rights, conference papers scope, profile links.
6. Requirements: add "Data contract first": `_planning/07-data-spec.md` (B-3) before Phase 1, one owner, top-level lists, flat scalars, `*_zh` siblings; theme attribute `:root[data-theme="dark"]`; `data-lang`.
7. Requirements: add "Publication merge rule": CV, then A4 DOI record, then Wix; one owner; chart year basis stated on the chart.
8. Requirements: charts must render in Studio's canvas (use `items.size`, float division).
9. Requirements: "strip EXIF on every image" is mandatory (A2 change 7), not optional.
10. Phase 5: add Studio smoke test replacing e2e. Phase 6: Studio-canvas chart check; grep for `studio` in `_site`; hanzi subset includes U+9648 and U+697C; `git log` scan; read-only check script; privacy grep (phone, address) over the built `_site`.
11. Team table: mark A1 to A5 reports "done" with the fix list in B4; add owner for the data spec and the publication merge.
12. After the fixes: re-run `rsync --delete` for the backup and run `06-check-readonly.sh`.
