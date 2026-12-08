# Chen Lou website redesign and local review

## Scope

The complete public site is ready for local review. The default build now contains the redesign. Jekyll, Liquid, Markdown, the existing YAML collections, all nine routes, and pre-existing content anchors remain in use. The chart-specific anchors ended with the removed charts. Site Studio remains available for its separate configuration phase and is excluded from the public build.

## Design and content

| Area | Changes |
|---|---|
| Shared layout | Seamless header, locally bundled Plus Jakarta Sans, a light-mode steel-blue gradient, and a near-black dark theme. The one-line footer uses charcoal in dark mode and includes rights and the recorded content update date. The interface uses the operating system’s CJK glyphs when Jakarta lacks them. |
| Responsive navigation | The desktop sidebar stays in view while scrolling. At 1000 px and below, every page shows a 48 px portrait, name, appointment and contact disclosure. The mobile menu overlays the page, with sections reachable from each page accordion. |
| Site tools | Search, language and theme appear once per browser tab session, then fold into the lower-right drawer. Back to top appears above the drawer after eight pixels of scroll. The controls are 53 px with their own theme colors and sit above the viewport edge. Reduced-motion users skip the introductory reveal. |
| Homepage and identity | Short bio based on the saved official DR-NTU profile. Rounded, uncropped portrait and contact icons. Full office address is 31 Nanyang Link, #03-02a, Singapore 637718. The former alternate name is absent from the public pages and metadata. All 11 news entries remain and now have Chinese titles. The original award photos are reused. |
| Research | Official research summary, all 146 bibliography records, and a bar chart and accessible table generated from the bibliography. The visible categories are 64 journal articles, 13 book chapters, 68 conference papers and one thesis. Zero-count categories are omitted. The original annual citation line returns under Citation history, using the 3 December 2026 OpenAlex snapshot. The most recent year is marked as partial. |
| Teaching and other academic pages | Plain lists for courses, CV, grants, awards, service and students. Course titles have Chinese translations. Terms are retained in the data for future editing and omitted from the public page and search. The CV page uses the existing structured content. |
| Team and Engagement | Four student portraits recovered from the saved Wix Students page and matched to its nearby name captions. All 30 media records are present. Five distinct YouTube players render directly on the page and load lazily. The archive contains five unique players. The second podcast URL links to the same video, so it remains a source link. Available archive hyperlinks are preserved. |
| Chinese | Simplified Chinese covers navigation, controls, primary prose, news, courses, CV entries, grants and awards, service entries, media titles and outlets, and talk records. The English view preserves source wording. Bibliography titles use their original publication language in both views. |

## Sources

- [DR-NTU academic profile](https://dr.ntu.edu.sg/entities/person/Chen-Lou), from the user’s downloaded HTML. The snapshot supplied the current biography and research language, plus the Google Scholar and ORCID destinations. Its bibliographic identifier is [10356/185746](https://hdl.handle.net/10356/185746). The live profile was unavailable to the browsing tool during review.
- [WKWSCI faculty directory](https://www.ntu.edu.sg/wkwsci/about-us/our-people) confirms the title, institutional email and room 03-02a. The [school contact page](https://www.ntu.edu.sg/wkwsci/about-us/contact-us) confirms the street address and postal code.
- The saved Wix pages in `../chenlou-site` supply student portraits, media source links and video IDs. Its four News images match the existing award imagery. The older homepage biography is kept out of the redesigned copy. Archive review confirmed that the article DOI links on Wix already correspond to records in the local bibliography.
- [Plus Jakarta Sans, Google Fonts source](https://github.com/google/fonts/tree/main/ofl/plusjakartasans). The normal and italic variable fonts are packaged locally as WOFF2 with their OFL license.
- Reviewed 8 December 2026.

## Local preview

From this project’s root:

```sh
PATH="/opt/homebrew/opt/ruby/bin:$PATH" jekyll serve --host 127.0.0.1 --port 4173
```

Open [the local homepage](http://127.0.0.1:4173/). This environment rejects loopback server binding, so QA routed Chromium to the actual generated Jekyll files. A regular local terminal can run the serve command.

## Search and motion

The saved Wenjun Zhu site uses an overlay search with result context. Chen Lou’s refreshed search presents equivalent context using the existing local index. It includes full text for indexed records, profile and service entries, punctuation-insensitive matching, title-first ranking and direct links to publications, news and media entries. Motion uses short transitions and native browser scrolling, with reduced-motion handling.

## Verification

- `PATH="/opt/homebrew/opt/ruby/bin:$PATH" jekyll build --disable-disk-cache --destination _planning/qa/site` generated nine public pages, assets and search JSON.
- `PREVIEW_SINGLE_PROCESS=1 node _planning/qa/check-site.cjs` checks both themes at 1920, 1440, 1280, 1024, 1001, 768, 390 and 320 px. It checks responsive fit, dark and light contrast, font loading, portrait size, the collapsed drawer and initial reveal, keyboard interactions, the mobile menu, language and theme persistence, search, publication filters, media activation, news image viewing and back-to-top.
- Verified all generated local URLs and former content anchors, valid JSON-LD, search JSON with 361 records and with empty input, and exclusion of planning and Studio. Counts match the baseline for news, publications, courses, grants, awards, media, talks, team groups and service groups.
- The browser was routed to an intercepted endpoint for YouTube QA. It confirmed that visible iframe requests are made as the player approaches the viewport. Third-party playback itself depends on access to YouTube.
- Site Studio’s existing renderer still reads the nine pages and resolves their shared wrappers. The bundled Studio profile and write flows are reserved for the next phase.
- Screenshots are in `qa/` with the `site-` prefix. The earlier prototype screenshots and baseline screenshots are retained separately. Integration corrected Markdown rendering around the bibliography and checked the one-line footer, sticky sidebar, jump to top, citation disclosure and same-page search result navigation.

## Files

- Shared site: `_config.yml`, `_layouts/default.html`, `index.md`, `assets/css/main.css`, `assets/js/site.js`, `assets/fonts/`, `search.json`.
- Shared includes: `head.html`, `header.html`, `sidebar.html`, `footer.html`, `fab.html`, `icon.html`, `news-list.html`, `media-embed.html`, `publication-summary.html`, and `pub-list.html`.
- Content: `_pages/`, `_data/author.yml`, `_data/i18n.yml`, `_data/navigation.yml`, `_data/news.yml`, `_data/courses.yml`, `_data/team.yml`, and `images/team/`.
- Local QA: `_planning/07-redesign-report.md` and `_planning/qa/`. The temporary homepage preview templates and config were retired.
