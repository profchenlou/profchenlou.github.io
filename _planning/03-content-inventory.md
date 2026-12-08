# 03 Content Inventory: old Wix site to new Jekyll site

Agent A3 (old Wix content extractor). Source of truth for content migration. Text is copied verbatim from the saved Wix pages; anything unclear is marked `[UNCLEAR]`. Nothing was invented. Where a field does not exist on the old site it is `null` or listed under Gaps (section 14).

## 0. Summary and counts

| Item | Count |
|------|-------|
| Old pages (saved HTML) | 8 (Welcome, News, Research, Media Coverage, Teaching, Grants & Awards, Service, Students) |
| News items (text) | 0 text items. The News page holds 4 award-plaque photos only (2019, 2021, 2023, 2025) |
| News items (from plaques, new `news.yml`) | 4 |
| Publications | 49 = 45 peer-reviewed journal articles (40 published, 2 accepted, 3 conditional accept) + 3 book chapters/proceedings + 1 invited editorial |
| Media items | 18 = 5 embedded videos + 13 article/interview links |
| Students | 4 = 2 Ph.D. + 2 M.A. (one M.A. is co-supervised) |
| Courses | 9 (7 NTU, 2 MSU) |
| Grants | 11 |
| Awards | 13 + 4 "Awards Under Supervision" |
| Service entries | 39 = 2 associate editor + 3 editorial board + 3 special issue + 6 committee + 21 ad hoc journals + 4 conference reviewer |
| Content images in the saved folders | 9 (1 home portrait, 4 news plaque photos, 4 student headshots) |
| Skipped images | 2 YouTube channel avatars (68x68), all Wix JS/CSS bundles |
| Large photo | `rev_IMG_0635.JPG`, 5464x8192, 27.4 MB |
| Profile photo | `profchenlou.github.io/profile.jpg` (991x1200, 194 KB) is back and was viewed; crops for the sidebar card and social preview are in section 12. `profile.png` is gone. `rev_IMG_0635.JPG` stays as the full-length option |
| Charts or graphs on the old site | none found (section 12, "Charts and graphs") |
| Third-party news cuttings or stock images | none found in the saved files (section 12, provenance) |
| Word CV | read on 2026-12-03 after the user approved it (section 17). It is the newer source. It adds 15 journal articles, 8 chapters/editorials, 77 conference papers, 25 keynotes and invited talks, 5 grants and titles for 5 more, 9 media items, 1 editorial board, 4 ad hoc journals, teaching years for 7 courses and thesis/placement data for 9 supervised students |
| Miscellaneous page | re-proposed in section 18 after wenjunzhu's MISCELLANEOUS page |

Other facts:
- The old site is `https://louchen1msuedu.wixsite.com/chenlou` (Wix, siteRevision 353). The saved copy has 8 pages, no hidden pages, no "More" extras (checked the router map in the Wix viewer model).
- There is **no CV/resume file, no PDF, no social-media link** (no Google Scholar, ORCID, LinkedIn, X) anywhere in the saved pages. The only outbound link types are DOIs, journal pages, news URLs, YouTube embeds and `mailto:`.
- Chinese-language content exists on the Media Coverage page (section 15).
- File timestamps of the saved pages are 2026-12-02. The newest dated content is a 2025 award plaque and grants running to 2026, so the old site content is current up to about 2025.
- Method: Python `-I` scripts in the scratchpad strip script/style, then re-parse every rich-text block with bold/italic/link marks, read CSS `grid-area` to recover the true visual order (the DOM order differs on the Research page, see section 5), and inspect `alt`/`title`/`aria-label`/iframe attributes and the Wix viewer-model JSON. Images were opened with Read.

## 1. Old site structure

Navigation order on the old site (header): Welcome, News, Research, Media Coverage, Teaching, Grants & Awards, Service, Students, More (overflow menu, empty). Site title shown in header: `Chen Lou, Ph.D.`. Browser tab title suffix: `| Chenlou`. Footer on every page is the same "Contact" block (section 2). Every page also shows a Wix ad banner ("This website was built on Wix. Create yours today.") which must not be migrated.

```yaml
old_pages:
  - title: "Welcome"
    slug: "welcome"          # also the root /
    url: "https://louchen1msuedu.wixsite.com/chenlou"
    saved_file: "Welcome _ Chenlou.html"
    new_page: "Home"
  - title: "News"
    slug: "news"
    url: "https://louchen1msuedu.wixsite.com/chenlou/news"
    saved_file: "News _ Chenlou.html"
    new_page: "Home (News section)"
  - title: "Research"
    slug: "research"
    url: "https://louchen1msuedu.wixsite.com/chenlou/research"
    saved_file: "Research _ Chenlou.html"
    new_page: "Research (with Publications)"
  - title: "Media Coverage"
    slug: "about-3"
    url: "https://louchen1msuedu.wixsite.com/chenlou/about-3"
    saved_file: "Media Coverage _ Chenlou.html"
    new_page: "Engagement"
  - title: "Teaching"
    slug: "teaching"
    url: "https://louchen1msuedu.wixsite.com/chenlou/teaching"
    saved_file: "Teaching _ Chenlou.html"
    new_page: "Teaching"
  - title: "Grants & Awards"
    slug: "grants"
    url: "https://louchen1msuedu.wixsite.com/chenlou/grants"
    saved_file: "Grants & Awards _ Chenlou.html"
    new_page: "Grants & Awards"
  - title: "Service"
    slug: "service"
    url: "https://louchen1msuedu.wixsite.com/chenlou/service"
    saved_file: "Service _ Chenlou.html"
    new_page: "Miscellaneous (proposed home, section 9); short summary also on CV"
  - title: "Students"
    slug: "students"
    url: "https://louchen1msuedu.wixsite.com/chenlou/students"
    saved_file: "Students _ Chenlou.html"
    new_page: "Team"
```

The Wix site has **no source page for Miscellaneous or for CV**. Of the 8 old pages, 7 map straight onto a new page; only Service has no obvious home, and section 9 proposes one. Suggested redirect map when the old URLs are retired: `/news` and `/welcome` to `/`; `/about-3` to `/engagement/`; `/grants` to `/grants-awards/`; `/service` to `/miscellaneous/`; `/students` to `/team/`.

## 2. Site-wide data (person, contact, navigation)

Field names follow KSL `_data/director.yml` (`name`, `role`, `primary_affiliation`, `portrait`, `bio_paragraphs`, `links` with `title`/`url`) and the `navigation.yml` pattern (`main` list with `title`, `url`, `slug`, optional `children`) used by both KSL and kwanminlee. Suggested file: `_data/person.yml`.

```yaml
name: "Chen Lou, Ph.D."                 # header title on old site
display_name: "Chen Lou"                # footer contact block
role: "Associate Professor"
primary_affiliation: "Wee Kim Wee School of Communication and Information, Nanyang Technological University (NTU), Singapore"
email: "chenlou@ntu.edu.sg"
# office telephone, location and mailing address are on the old Wix footer; deliberately not copied (user decision 3)
portrait: "/images/profile.jpg"        # derivatives of /Users/manan/Documents/profchenlou.github.io/profile.jpg, EXIF stripped (section 12)
links: []                               # none on old site: no Google Scholar, ORCID, LinkedIn, NTU profile, CV
old_site_url: "https://louchen1msuedu.wixsite.com/chenlou"
```

Footer "Contact" block, verbatim (identical on all 8 pages):

```
Contact

Chen Lou
[office address and telephone omitted: not copied, user decision 3]
Email: chenlou@ntu.edu.sg
```

The email is a `mailto:` link. There is no "Resume" link: the News page contains an empty anchor (`<div id="resume">`, `aria-label="Resume"`) with no target file.

Proposed `_data/navigation.yml` (same shape as KSL/kwanminlee, with the 8 requested pages):

```yaml
main:
  - title: "Home"
    url: "/"
    slug: "home"
  - title: "CV"
    url: "/cv/"
    slug: "cv"
  - title: "Research"
    url: "/research/"
    slug: "research"
    children:
      - title: "Research Areas"
        url: "/research/#research-areas"
      - title: "Invited Editorials"
        url: "/research/#invited-editorials"
      - title: "Journal Articles"
        url: "/research/#journal-articles"
      - title: "Book Chapters & Proceedings"
        url: "/research/#book-chapters"
  - title: "Teaching"
    url: "/teaching/"
    slug: "teaching"
  - title: "Grants & Awards"
    url: "/grants-awards/"
    slug: "grants-awards"
  - title: "Team"
    url: "/team/"
    slug: "team"
  - title: "Engagement"
    url: "/engagement/"
    slug: "engagement"
  - title: "Miscellaneous"
    url: "/miscellaneous/"
    slug: "miscellaneous"
```

`_data/hero_images.yml` (kwanminlee pattern, page slug to image filename): one key per slug above. No hero images exist on the old site, so values are left to the design agent (A5).

## 3. Welcome page: Home bio, roles, education

Welcome page body is one text block plus one photo (`Chen copy.jpg`, 257x253 as displayed). Bio below is verbatim, with the page's italic/bold kept as Markdown (`*...*`). `--` is the page's own spelling of an en dash. Suggested `_data/person.yml` key `bio_paragraphs` (KSL uses HTML `<strong>` in the same key; Markdown is used here to preserve the italics, convert as needed).

```yaml
bio_paragraphs:
  - "I am an Associate Professor in the Wee Kim Wee School of Communication and Information, Nanyang Technological University (NTU), Singapore."
  - "My research focuses on consumer psychology and advertising effects. From this perspective, I have investigated how consumers process information and the mechanisms through which marketing communications affect consumer behavior. Generally, my research utilizes information processing as a central mechanism to explicate the role of marketing communication experiences in consumer behavior. Within this context, I have looked into the effects and mechanisms of a variety of brand communications (e.g., influencer marketing, content marketing strategies, advertising portrayals of female model sizes, and the use of 360-degree video in brand’s storytelling), as well as the roles of social and psychological factors in the persuasion process."
  - "I am a mixed-methods researcher with a strong quantitative focus, experienced in a broad range of research methods, including lab and online experiment, survey, in-depth interview, focus group, and data mining; In my recent publications, I have used eye-tracking and psychophysiological measures, as well as topic modeling and sentiment analysis through a big data approach."
  - "My work has appeared in multiple top-tier journals in both advertising and communication, including the *Journal of Advertising*, *International Journal of Advertising*, *Journal of Computer-Mediated Communication*, among others."
  - "I was awarded the 2021 *Mary Alice Shaver Promising Professor Award* by the American Academy of Advertising (AAA) (an award that honors a junior faculty member who has demonstrated excellence and innovation in advertising research and teaching and who has taught no more than four years in a full-time faculty position), the 2021 *Outstanding Reviewer Award* by the *Journal of Interactive Advertising*, the 2019 *Best Article Award* in the *Journal of Interactive Advertising*, and was a recipient of the 2021 and 2019 AAA Research Fellowship Grants, respectively, among other research awards."
  - "I serve as an Associate Editor in the ***International Journal of Advertising*** (IJA) and the ***Journal of Interactive Advertising*** (JIA), respectively. I am also serving on the Editorial Review Boards of the *Journal of Advertising* (JA), *Journal of Advertising Research* (JAR), and the *Journal of Current Issues & Research in Advertising* (JCIRA)."
  - "Before joining NTU, I was a Ph.D. student in the Department of Advertising and Public Relations at Michigan State University (2012 Aug -- 2016 Dec). I also studied at Ohio University (M.S. degree, the E. W. Scripps school of Journalism, 2009-2011) and Wuhan University (B.A. School of Journalism and Communication, 2005-2009)."
```

Education (all from the last bio paragraph; no other education data exists on the site):

```yaml
education:
  - degree: "Ph.D."                 # page: "I was a Ph.D. student in ..."; award of degree not stated explicitly [UNCLEAR]; header uses "Ph.D."
    department: "Department of Advertising and Public Relations"
    institution: "Michigan State University"
    years: "2012 Aug -- 2016 Dec"
  - degree: "M.S."
    department: "E. W. Scripps school of Journalism"
    institution: "Ohio University"
    years: "2009-2011"
  - degree: "B.A."
    department: "School of Journalism and Communication"
    institution: "Wuhan University"
    years: "2005-2009"
```

Positions: only "Associate Professor, Wee Kim Wee School of Communication and Information, NTU". Start year, earlier ranks, and any joint appointments are not on the site `[UNCLEAR]`. (The NTU Start-up Grant 2017-2020 and the 2018-2019 NTU symposium role suggest NTU service from about 2017; this is an inference, not stated.)

Research areas on the Research page (only three labels, no descriptions): `Social Media Advertising`, `Influencer Marketing`, `Social Media & Consumer Behavior`. The bio paragraph 2 and 3 above is the only prose description of her research and methods.

Award highlights stated in the bio (all repeated on the Grants & Awards page, section 8): 2021 Mary Alice Shaver Promising Professor Award (AAA); 2021 Outstanding Reviewer Award (JIA); 2019 Best Article Award (JIA); 2021 and 2019 AAA Research Fellowship Grants.

Editorial roles stated in the bio: Associate Editor, *International Journal of Advertising* (IJA) and *Journal of Interactive Advertising* (JIA); Editorial Review Boards of *Journal of Advertising* (JA), *Journal of Advertising Research* (JAR), *Journal of Current Issues & Research in Advertising* (JCIRA).

## 4. News page: Home News section

The old News page has **no text**. It is a gallery of four photos of award plaques held in a hand (alt text is the camera filename only). Visual order on the page: row 1 left to right = 2019, 2021, 2023; row 2 = 2025. The only information is what is engraved on each plaque (read from the images). Proposed `_data/news.yml` (newest first). Field names: `date`, `title`, `text`, `image`, `url`.

```yaml
- date: "2025"                     # year only (engraved); no month/day on the old site
  title: "Best Purpose Paper"
  text: "Best Purpose Paper, sponsored by University of Tennessee-Knoxville. Xuan Zhou, Chen Lou, and Xun (Irene) Huang."
  image: "news-2025-best-purpose-paper.jpg"
  image_source_old: "News _ Chenlou_files/b8568d_324869a3449b4f9299a027743ea7ed9a~mv2.jpg (alt: IMG_5486.jpg)"
  plaque_text: "BEST PURPOSE PAPER / SPONSORED BY UNIVERSITY OF TENNESSEE-KNOXVILLE / XUAN ZHOU, CHEN LOU, AND XUN (IRENE) HUANG / 2025"
  url: null
  notes:
    - "Resolved by the CV (section 17.2): 2025 American Academy of Advertising Best Purpose Paper Award, for the AAA 2025 conference paper by Zhou, Lou & Huang (Pittsburgh, PA). The sponsor line 'University of Tennessee-Knoxville' is on the plaque only."
    - "[UNCLEAR] First recipient name is partly hidden by a leaf in the photo; read as XUAN ZHOU."
    - "This award is not mentioned anywhere else on the old site (not on Grants & Awards)."
- date: "2023"
  title: "Journal of Advertising Best Article Award"
  text: "Journal of Advertising Best Article Award, Chen Lou, 2023."
  image: "news-2023-ja-best-article.jpg"
  image_source_old: "News _ Chenlou_files/IMG_1384_heic.png (alt: IMG_1384.heic)"
  plaque_text: "Journal of Advertising / Best Article Award / Chen Lou / 2023"
  url: null
  notes:
    - "Conflict: the Grants & Awards page and Research item 29 say 2022 (\"2022 Journal of Advertising Best Article Award\"); the plaque says 2023. Resolved by the CV (17.2): the award name is \"2022 Best Article Award in the Journal of Advertising\", listed in the CV's 2023 row; show \"2022 Best Article Award (presented 2023)\". Research item 29 (Lou 2022, J. of Advertising 51(1), 4-21) carries the note \"Awarded 2022 Journal of Advertising Best Article of the Year\"."
- date: "2021"
  title: "Mary Alice Shaver Promising Professor Award"
  text: "Mary Alice Shaver Promising Professor Award, Chen Lou, 2021 (American Academy of Advertising)."
  image: "news-2021-shaver-award.jpg"
  image_source_old: "News _ Chenlou_files/IMG_2406_JPG.jpg (alt: IMG_2406.JPG)"
  plaque_text: "Mary Alice Shaver / Promising Professor Award / Chen Lou / 2021"
  url: null
  notes:
    - "Awarding body (American Academy of Advertising) is stated on the Welcome and Grants & Awards pages, not on the plaque."
    - "Welcome page definition: an award that honors a junior faculty member who has demonstrated excellence and innovation in advertising research and teaching and who has taught no more than four years in a full-time faculty position."
- date: "2019"
  title: "Journal of Interactive Advertising Best Article Award"
  text: "Journal of Interactive Advertising Best Article Award, Chen Lou & Shupei Yuan, 2019."
  image: "news-2019-jia-best-article.jpg"
  image_source_old: "News _ Chenlou_files/IMG_8687.jpg (alt: IMG_8687.jpg)"
  plaque_text: "Journal of Interactive Advertising / Best Article Award / Chen Lou & Shupei Yuan / 2019"
  url: null
  notes:
    - "Matches Research item 13 (Lou & Yuan 2019, Journal of Interactive Advertising 19(1), 58-73, note \"Awarded Best Article\"). Inference from author and year; not stated on the News page."
```

All four plaques carry the same engraved mountain-peak logo. Each photo is a hand holding a clear glass plaque in front of plants. The page displays them cropped to a landscape box (about 323x269; the 2025 one 322x428) from portrait originals (section 12).

## 5. Research page: areas and publications

Visual order on the page (verified from CSS `grid-area` rows; the saved DOM text lists these blocks in a different order): (1) heading "Research Areas" with 3 labels; (2) "Invited Editorials/Publications" (1 item); (3) heading "Peer-reviewed Journal Articles"; (4) numbered list 45 down to 1; (5) "Book Chapters & Proceedings" (3 down to 1), which sits inside the same text block directly after journal item 1. There is no "Under review" or "Conference papers" section and no "Working papers" list; conference papers appear only as awards and in Service.

Conventions in the source text (keep or convert deliberately):
- `+` before an author name = student/supervisee; `(+students/supervisees)` at the end of an entry explains it. Field `student_coauthor_marker: true` records entries that carry it. In the page, "Lou, C." is printed in bold.
- Journal and book titles are italic on the page. The structured `venue` field holds the italic title; `raw` holds the full citation text exactly as visible (italic/bold marks removed).
- `status` values: `published`, `accepted`, `conditional_accept`, `in_press`. For conditional/accepted/in-press entries the page has no year.
- Volume, issue and pages exist only where the page printed them. Items 40 to 30 show only a DOI (no volume/issue/pages); items 29 to 1 show volume/issue/pages but no DOI; items 45 to 41 have neither. Nothing was invented to fill these.
- `doi` is normalised to `https://doi.org/...`; `link` is the `href` on the page when it differs (old `http://doi.org/...` or the T&F `doi/full` URL).
- Notes (awards and honours) are the lines printed under an entry, with the decorative `*` characters removed.

```yaml
research_areas:
  - "Social Media Advertising"
  - "Influencer Marketing"
  - "Social Media & Consumer Behavior"
```

```yaml
journal_articles:
  - number: 45
    status: "conditional_accept"
    authors: "*Zhou, X., Lou, C., & Huang, X."
    title: "When Social Media Gets Political: How Message-Platform Match Affects Consumer Responses to Brand Activism Advertising"
    venue: "Journal of Advertising"
    raw: "45. *Zhou, X., Lou, C., & Huang, X. (Conditional accept). When Social Media Gets Political: How Message-Platform Match Affects Consumer Responses to Brand Activism Advertising. Journal of Advertising."
  - number: 44
    status: "conditional_accept"
    authors: "Lou, C., +Zhou, X., & +Xu, Q."
    title: "Social Media Influencers Helping the World? Uncovering their Advantages and Tipping Factors in Cause-Related Marketing"
    venue: "International Journal of Advertising"
    raw: "44. Lou, C., +Zhou, X., & +Xu, Q. (Conditional accept). Social Media Influencers Helping the World? Uncovering their Advantages and Tipping Factors in Cause-Related Marketing. International Journal of Advertising."
  - number: 43
    status: "conditional_accept"
    authors: "Lou, C., +Goh, Y., Chang, D., +Tan H., +Yap X., & +Zhang X."
    title: "What is brand activism? Explicating consumers’ perceptions of its characteristics, authenticity, and effectiveness"
    venue: "Journal of Interactive Advertising"
    raw: "43. Lou, C., +Goh, Y., Chang, D., +Tan H., +Yap X., & +Zhang X. (Conditional accept). What is brand activism? Explicating consumers’ perceptions of its characteristics, authenticity, and effectiveness. Journal of Interactive Advertising."
  - number: 42
    status: "accepted"
    authors: "Lou, C., Yap, C. N. R., Zhou, X., Lim J. A., Koh, M. T, & Tan, A."
    title: "Explicating the effects of in- vs. out-group membership and collective action framing on social media activism messages"
    venue: "International Journal of Communication"
    raw: "42. Lou, C., Yap, C. N. R., Zhou, X., Lim J. A., Koh, M. T, & Tan, A. (Accepted). Explicating the effects of in- vs. out-group membership and collective action framing on social media activism messages. International Journal of Communication."
  - number: 41
    status: "accepted"
    authors: "Xie, Q., & Lou, C."
    title: "I Feel Like Owning It! Exploring the Antecedents of Psychological Ownership and Its Impact on Brand Loyalty in Digital Content Marketing"
    venue: "Journal of Interactive Advertising"
    raw: "41. Xie, Q., & Lou, C. (Accepted). I Feel Like Owning It! Exploring the Antecedents of Psychological Ownership and Its Impact on Brand Loyalty in Digital Content Marketing. Journal of Interactive Advertising."
  - number: 40
    status: "published"
    year: 2023
    authors: "+Zhou, X., & Lou, C."
    title: "Modeling the effects of streamer characteristics and platform affordances in live streaming e-commerce: A mixed-methods approach"
    venue: "Journal of Current Issues & Research in Advertising"
    doi: "https://doi.org/10.1080/10641734.2023.2252036"
    student_coauthor_marker: true
    raw: "40. +Zhou, X., & Lou, C. (2023). Modeling the effects of streamer characteristics and platform affordances in live streaming e-commerce: A mixed-methods approach. Journal of Current Issues & Research in Advertising, https://doi.org/10.1080/10641734.2023.2252036 (+students/supervisees)"
  - number: 39
    status: "published"
    year: 2023
    authors: "+Zhou, X., Lou, C., & Huang, X."
    title: "Transcendent brand activism advertising: Explicating the roles of color and message framing in advertising effectiveness"
    venue: "Journal of Advertising"
    doi: "https://doi.org/10.1080/00913367.2023.2217866"
    student_coauthor_marker: true
    raw: "39. +Zhou, X., Lou, C., & Huang, X. (2023). Transcendent brand activism advertising: Explicating the roles of color and message framing in advertising effectiveness, Journal of Advertising, https://doi.org/10.1080/00913367.2023.2217866 (+students/supervisees)"
  - number: 38
    status: "published"
    year: 2023
    authors: "+Kong, J., & Lou. C."
    title: "Do Cultural Orientations Moderate the Effect of Online Review Features on Review Helpfulness? A Case Study of Online Movie Reviews"
    venue: "Journal of Retailing and Consumer Services"
    doi: "https://doi.org/10.1016/j.jretconser.2023.103374"
    student_coauthor_marker: true
    raw: "38. +Kong, J., & Lou. C. (2023). Do Cultural Orientations Moderate the Effect of Online Review Features on Review Helpfulness? A Case Study of Online Movie Reviews. Journal of Retailing and Consumer Services, https://doi.org/10.1016/j.jretconser.2023.103374 (+students/supervisees)"
  - number: 37
    status: "published"
    year: 2023
    authors: "Lou, C., +Zhou, X., Huang, X., +Goh, X., +Lee, Y., +Loon, K., & +Por, X."
    title: "Flattering me in the right way: Exploring language use and ethnic cues in localized advertising among Singaporean consumers"
    venue: "Journal of Interactive Advertising"
    doi: "https://doi.org/10.1080/15252019.2022.2163858"
    link: "http://doi.org/10.1080/15252019.2022.2163858"
    student_coauthor_marker: true
    raw: "37. Lou, C., +Zhou, X., Huang, X., +Goh, X., +Lee, Y., +Loon, K., & +Por, X. (2023). Flattering me in the right way: Exploring language use and ethnic cues in localized advertising among Singaporean consumers. Journal of Interactive Advertising, doi.org/10.1080/15252019.2022.2163858 (+students/supervisees)"
  - number: 36
    status: "published"
    year: 2023
    authors: "+Yang, T., Lou, C., & Tandoc, E. C."
    title: "Realistic skin vs. Flawless skin: Explicating the appeal of retouch-free advertising among Chinese women"
    venue: "International Journal of Advertising"
    doi: "https://doi.org/10.1080/02650487.2022.2164835"
    student_coauthor_marker: true
    raw: "36. +Yang, T., Lou, C., & Tandoc, E. C. (2023). Realistic skin vs. Flawless skin: Explicating the appeal of retouch-free advertising among Chinese women. International Journal of Advertising, doi.org/10.1080/02650487.2022.2164835 (+students/supervisees)"
  - number: 35
    status: "published"
    year: 2022
    authors: "Lou C., +Kiew, S. T., Chen, T., +Lee, T. Y., +Ong, J. E., & +Phua, Z."
    title: "Authentically Fake? How Consumers Respond to the Influence of Virtual Influencers"
    venue: "Journal of Advertising"
    doi: "https://doi.org/10.1080/00913367.2022.2149641"
    link: "http://doi.org/10.1080/00913367.2022.2149641"
    student_coauthor_marker: true
    notes:
      - "Among the finalists for the 2023 Journal of Advertising Best Article Award"
    raw: "35. Lou C., +Kiew, S. T., Chen, T., +Lee, T. Y., +Ong, J. E., & +Phua, Z. (2022). Authentically Fake? How Consumers Respond to the Influence of Virtual Influencers. Journal of Advertising, doi.org/10.1080/00913367.2022.2149641 (+students/supervisees)"
  - number: 34
    status: "published"
    year: 2022
    authors: "Hudders, L., & Lou, C."
    title: "The Rosy World of Influencer Marketing? Its Bright and Dark Sides, and Future Research Recommendations"
    venue: "International Journal of Advertising"
    doi: "https://doi.org/10.1080/02650487.2022.2137318"
    link: "http://doi.org/10.1080/02650487.2022.2137318"
    notes:
      - "International Journal of Advertising’s 40th anniversary special issue."
    raw: "34. Hudders, L., & Lou, C. (2022). The Rosy World of Influencer Marketing? Its Bright and Dark Sides, and Future Research Recommendations. International Journal of Advertising, doi.org/10.1080/02650487.2022.2137318"
  - number: 33
    status: "published"
    year: 2022
    authors: "Lou, C., Taylor, C. R., & +Zhou, X."
    title: "Influencer marketing on social media: How different social media platforms afford influencer-follower relation and drive advertising effectiveness"
    venue: "Journal of Current Issues & Research in Advertising"
    doi: "https://doi.org/10.1080/10641734.2022.2124471"
    link: "http://doi.org/10.1080/10641734.2022.2124471"
    student_coauthor_marker: true
    raw: "33. Lou, C., Taylor, C. R., & +Zhou, X. (2022). Influencer marketing on social media: How different social media platforms afford influencer-follower relation and drive advertising effectiveness. Journal of Current Issues & Research in Advertising, doi.org/10.1080/10641734.2022.2124471 (+students/supervisees)"
  - number: 32
    status: "published"
    year: 2022
    authors: "Lou, C., +Zhou, X., Huang, X., Qiu, C., & Yuan, M."
    title: "Fostering consumer engagement during an omnipresent victim crisis: Understanding the role of values in pandemic-themed advertising"
    venue: "International Journal of Advertising"
    doi: "https://doi.org/10.1080/02650487.2022.2111830"
    student_coauthor_marker: true
    raw: "32. Lou, C., +Zhou, X., Huang, X., Qiu, C., & Yuan, M. (2022). Fostering consumer engagement during an omnipresent victim crisis: Understanding the role of values in pandemic-themed advertising. International Journal of Advertising, https://doi.org/10.1080/02650487.2022.2111830 (+students/supervisees)"
  - number: 31
    status: "published"
    year: 2022
    authors: "Kang, H., & Lou, C."
    title: "AI Agency vs. Human Agency: Understanding Human-AI Interactions on TikTok and Their Implications on User Experience"
    venue: "Journal of Computer-Mediated Communication"
    doi: "https://doi.org/10.1093/jcmc/zmac014"
    raw: "31. Kang, H., & Lou, C. (2022). AI Agency vs. Human Agency: Understanding Human-AI Interactions on TikTok and Their Implications on User Experience. Journal of Computer-Mediated Communication, https://doi.org/10.1093/jcmc/zmac014"
  - number: 30
    status: "published"
    year: 2022
    authors: "Ju, I., & Lou, C."
    title: "Does influencer-follower relationship matter? Exploring how relationship norms and influencer-product congruence affect advertising effectiveness across product categories"
    venue: "Journal of Interactive Advertising"
    doi: "https://doi.org/10.1080/15252019.2022.2087809"
    raw: "30. Ju, I., & Lou, C. (2022). Does influencer-follower relationship matter? Exploring how relationship norms and influencer-product congruence affect advertising effectiveness across product categories. Journal of Interactive Advertising, doi.org/10.1080/15252019.2022.2087809"
  - number: 29
    status: "published"
    year: 2022
    authors: "Lou, C."
    title: "Social media influencers and followers: Theorization of a trans-parasocial relation and Explication of its implications for influencer advertising"
    venue: "Journal of Advertising"
    volume: 51
    issue: 1
    pages: "4-21"
    notes:
      - "Awarded 2022 Journal of Advertising Best Article of the Year"
      - "Also part of JA’s 50th anniversary series and a lead article in its volume"
    raw: "29. Lou, C. (2022). Social media influencers and followers: Theorization of a trans-parasocial relation and Explication of its implications for influencer advertising. Journal of Advertising, 51(1), 4-21."
  - number: 28
    status: "published"
    year: 2022
    authors: "Lou, C., Kang, H., & Tse, C."
    title: "Bots vs. Humans: How Schema Congruity, Contingency-based Interactivity, and Sympathy Influence Consumer Perceptions and Patronage Intentions"
    venue: "International Journal of Advertising"
    volume: 41
    issue: 4
    pages: "655-684"
    raw: "28. Lou, C., Kang, H., & Tse, C. (2022). Bots vs. Humans: How Schema Congruity, Contingency-based Interactivity, and Sympathy Influence Consumer Perceptions and Patronage Intentions. International Journal of Advertising, 41(4), 655-684."
  - number: 27
    status: "published"
    year: 2022
    authors: "Hudders, L., Lou, C., & +de Brabandere, M."
    title: "Understanding the Impact of Negative Follower Comments on the Persuasiveness of Sponsored Instagram Posts: The Moderating Role of Influencer Response Strategies"
    venue: "International Journal of Advertising"
    volume: 41
    issue: 1
    pages: "178-204"
    student_coauthor_marker: true
    raw: "27. Hudders, L., Lou, C., & +de Brabandere, M. (2022). Understanding the Impact of Negative Follower Comments on the Persuasiveness of Sponsored Instagram Posts: The Moderating Role of Influencer Response Strategies. International Journal of Advertising, 41(1), 178-204. (+students/supervisees)"
  - number: 26
    status: "published"
    year: 2022
    authors: "Qiu, H., & Lou, C."
    title: "Investigating the role of professional disruption in Chinese journalists’ embrace of public relations: A social identity perspective"
    venue: "Chinese Journal of Communication"
    volume: 15
    issue: 1
    pages: "54-74"
    raw: "26. Qiu, H., & Lou, C. (2022). Investigating the role of professional disruption in Chinese journalists’ embrace of public relations: A social identity perspective. Chinese Journal of Communication, 15(1), 54-74."
  - number: 25
    status: "published"
    year: 2021
    authors: "Lou, C., Tandoc Jr., E. C., +Hong, L., +Pong X., +Lye W., +Sng N."
    title: "When motivations meet affordances: News consumption on Telegram"
    venue: "Journalism Studies"
    volume: 22
    issue: 7
    pages: "934-952"
    student_coauthor_marker: true
    raw: "25. Lou, C., Tandoc Jr., E. C., +Hong, L., +Pong X., +Lye W., +Sng N. (2021). When motivations meet affordances: News consumption on Telegram. Journalism Studies, 22(7), 934-952. (+students/supervisees)"
  - number: 24
    status: "published"
    year: 2021
    authors: "+Ang, M., +Tan, J. C., & Lou, C."
    title: "Navigating Sexual Racism in the Sexual Field: Compensation for and Disavowal of Marginality by Racial Minority Grindr Users in Singapore"
    venue: "Journal of Computer-Mediated Communication"
    volume: 26
    issue: 3
    pages: "129-147"
    student_coauthor_marker: true
    raw: "24. +Ang, M., +Tan, J. C., & Lou, C. (2021). Navigating Sexual Racism in the Sexual Field: Compensation for and Disavowal of Marginality by Racial Minority Grindr Users in Singapore. Journal of Computer-Mediated Communication, 26(3), 129-147. (+students/supervisees)"
  - number: 23
    status: "published"
    year: 2021
    authors: "Lou, C., & Tse, C. H."
    title: "Which Model Looks Most Like Me? Explicating the impact of Body Image Advertisements on Female Consumer Well-Being and Consumption Behavior across Brand Categories"
    venue: "International Journal of Advertising"
    volume: 40
    issue: 4
    pages: "602-628"
    raw: "23. Lou, C., & Tse, C. H. (2021). Which Model Looks Most Like Me? Explicating the impact of Body Image Advertisements on Female Consumer Well-Being and Consumption Behavior across Brand Categories. International Journal of Advertising, 40(4), 602-628."
  - number: 22
    status: "published"
    year: 2021
    authors: "Lou, C., & Xie, Q."
    title: "Something Social, Something Entertaining? How Digital Content Marketing Augments Consumer Experience and Brand Loyalty"
    venue: "International Journal of Advertising"
    volume: 40
    issue: 3
    pages: "376-402"
    raw: "22. Lou, C., & Xie, Q. (2021). Something Social, Something Entertaining? How Digital Content Marketing Augments Consumer Experience and Brand Loyalty. International Journal of Advertising, 40(3), 376-402."
  - number: 21
    status: "published"
    year: 2021
    authors: "Alhabash, S., +Kanver, D., Lou, C., Smith, S. W., & Tan, P. N."
    title: "Trick or Drink: Offline and Social Media Hierarchical Normative Influences on Halloween Celebration Drinking"
    venue: "Health Communication"
    volume: 36
    issue: 14
    pages: "1942-1948"
    student_coauthor_marker: true
    raw: "21. Alhabash, S., +Kanver, D., Lou, C., Smith, S. W., & Tan, P. N. (2021). Trick or Drink: Offline and Social Media Hierarchical Normative Influences on Halloween Celebration Drinking. Health Communication, 36(14), 1942-1948. (+students/supervisees)"
  - number: 20
    status: "published"
    year: 2020
    authors: "Yuan, S., & Lou, C."
    title: "How social media influencers foster relationships with followers: The roles of source credibility and fairness in parasocial relationship and product interest"
    venue: "Journal of Interactive Advertising"
    volume: 20
    issue: 2
    pages: "133-147"
    notes:
      - "Among the most influential articles in the 2020 American Academy of Advertising (AAA) journals"
    raw: "20. Yuan, S., & Lou, C. (2020). How social media influencers foster relationships with followers: The roles of source credibility and fairness in parasocial relationship and product interest. Journal of Interactive Advertising, 20(2), 133-147."
  - number: 19
    status: "published"
    year: 2020
    authors: "Lou, C., & Alhabash, S."
    title: "Alcohol Brands being Socially Responsible on Social Media? When and How Warning Conspicuity and Warning Integration Decrease the Efficacy of Alcohol Brand Posts among Under-Drinking-Age Youth"
    venue: "Journal of Interactive Advertising"
    volume: 20
    issue: 2
    pages: "148-163"
    raw: "19. Lou, C., & Alhabash, S. (2020). Alcohol Brands being Socially Responsible on Social Media? When and How Warning Conspicuity and Warning Integration Decrease the Efficacy of Alcohol Brand Posts among Under-Drinking-Age Youth. Journal of Interactive Advertising, 20(2), 148-163."
  - number: 18
    status: "published"
    year: 2020
    authors: "Xie, Q., & Lou, C."
    title: "Curating Luxe experiences online? Explicating the mechanisms of luxury content marketing in cultivating brand loyalty"
    venue: "Journal of Interactive Advertising"
    volume: 20
    issue: 3
    pages: "209-224"
    raw: "18. Xie, Q., & Lou, C. (2020). Curating Luxe experiences online? Explicating the mechanisms of luxury content marketing in cultivating brand loyalty. Journal of Interactive Advertising, 20(3), 209-224."
  - number: 17
    status: "published"
    year: 2020
    authors: "Lou, C., Ma, W., & Feng, Y."
    title: "A Sponsorship Disclosure is Not Enough? How Advertising Literacy Intervention Affects Consumer Reactions to Sponsored Influencer Posts"
    venue: "Journal of Promotion Management"
    volume: 27
    issue: 2
    pages: "278-305"
    raw: "17. Lou, C., Ma, W., & Feng, Y. (2020). A Sponsorship Disclosure is Not Enough? How Advertising Literacy Intervention Affects Consumer Reactions to Sponsored Influencer Posts. Journal of Promotion Management, 27(2), 278-305."
  - number: 16
    status: "published"
    year: 2020
    authors: "Crawford, J., Boyles, J., Hernandez, T., Lou, C., Cheng, H., & Perlmutter D."
    title: "Opportunities and challenges: Professional development programming in media & communication education"
    venue: "Journalism and Mass Communication Educator"
    volume: 75
    issue: 4
    pages: "436-452"
    raw: "16. Crawford, J., Boyles, J., Hernandez, T., Lou, C., Cheng, H., & Perlmutter D. (2020). Opportunities and challenges: Professional development programming in media & communication education. Journalism and Mass Communication Educator, 75(4), 436-452."
  - number: 15
    status: "published"
    year: 2019
    authors: "Lou, C., Tse, C. H., & Lwin, M. O."
    title: "“Average-sized” models do sell, but what about in East Asia? A cross-cultural investigation of US and Singaporean women"
    venue: "Journal of Advertising"
    volume: 48
    issue: 5
    pages: "512-531"
    raw: "15. Lou, C., Tse, C. H., & Lwin, M. O. (2019). “Average-sized” models do sell, but what about in East Asia? A cross-cultural investigation of US and Singaporean women. Journal of Advertising, 48(5), 512-531."
  - number: 14
    status: "published"
    year: 2019
    authors: "Feng, Y., Xie, Q. & Lou, C."
    title: "The key to 360-degree video advertising: An examination of the degree of narrative structure"
    venue: "Journal of Advertising"
    volume: 48
    issue: 2
    pages: "137-152"
    raw: "14. Feng, Y., Xie, Q. & Lou, C. (2019). The key to 360-degree video advertising: An examination of the degree of narrative structure. Journal of Advertising, 48(2), 137-152."
  - number: 13
    status: "published"
    year: 2019
    authors: "Lou, C., & Yuan, S."
    title: "Influencer marketing: How message value and credibility affect consumer trust of branded content on social media"
    venue: "Journal of Interactive Advertising"
    volume: 19
    issue: 1
    pages: "58-73"
    notes:
      - "Awarded Best Article"
      - "Among the most influential articles in the 2019 American Academy of Advertising (AAA) journals"
    raw: "13. Lou, C., & Yuan, S. (2019). Influencer marketing: How message value and credibility affect consumer trust of branded content on social media. Journal of Interactive Advertising, 19(1), 58-73."
  - number: 12
    status: "published"
    year: 2019
    authors: "Lou, C., Xie, Q., Feng, Y., & Kim, W."
    title: "Does Non-hard-sell content really work? Leveraging the value of branded content marketing in brand building"
    venue: "Journal of Product & Brand Management"
    volume: 28
    issue: 7
    pages: "773-786"
    raw: "12. Lou, C., Xie, Q., Feng, Y., & Kim, W. (2019). Does Non-hard-sell content really work? Leveraging the value of branded content marketing in brand building. Journal of Product & Brand Management, 28(7), 773-786."
  - number: 11
    status: "published"
    year: 2019
    authors: "Tandoc, E. C., Lou, C., & +Lee, V."
    title: "Platform-swinging in a poly (social) media context: How and why users navigate multiple social media platforms"
    venue: "Journal of Computer-Mediated Communication"
    volume: 24
    issue: 1
    pages: "21-35"
    student_coauthor_marker: true
    raw: "11. Tandoc, E. C., Lou, C., & +Lee, V. (2019). Platform-swinging in a poly (social) media context: How and why users navigate multiple social media platforms. Journal of Computer-Mediated Communication, 24(1), 21-35. (+students/supervisees)"
  - number: 10
    status: "published"
    year: 2019
    authors: "Lou, C., +Tan, S., & +Chen, X."
    title: "Investigating consumer engagement with influencer- vs. brand-promoted ads: The roles of source and disclosure"
    venue: "Journal of Interactive Advertising"
    volume: 19
    issue: 3
    pages: "169-186"
    student_coauthor_marker: true
    raw: "10. Lou, C., +Tan, S., & +Chen, X. (2019). Investigating consumer engagement with influencer- vs. brand-promoted ads: The roles of source and disclosure. Journal of Interactive Advertising, 19(3), 169-186.(+students/supervisees)"
  - number: 9
    status: "published"
    year: 2019
    authors: "Marsoof, A., Lou, C., & Kim, H."
    title: "Plain packaging and tobacco trade marks: A constitutional and empirical study from Singapore"
    venue: "European Intellectual Property Review"
    volume: 9
    pages: "555-563"
    raw: "9. Marsoof, A., Lou, C., & Kim, H. (2019). Plain packaging and tobacco trade marks: A constitutional and empirical study from Singapore. European Intellectual Property Review, 9, 555-563."
  - number: 8
    status: "published"
    year: 2019
    authors: "Lou, C., & Kim H."
    title: "Fancying the new rich and famous? Explicating the roles of influencer content, credibility, and parental mediation in adolescents’ parasocial relationship, materialism, and purchase intentions"
    venue: "Frontiers in Psychology"
    volume: 10
    pages: "2567"
    raw: "8. Lou, C., & Kim H. (2019). Fancying the new rich and famous? Explicating the roles of influencer content, credibility, and parental mediation in adolescents’ parasocial relationship, materialism, and purchase intentions. Frontiers in Psychology, 10, 2567."
  - number: 7
    status: "published"
    year: 2019
    authors: "Alhabash, S., Mutairi, N., Lou, C., & Kim, W."
    title: "Pathways to virality: Psychophysiological responses preceding likes, shares, comments, and status updates on Facebook"
    venue: "Media Psychology"
    volume: 22
    issue: 2
    pages: "196-216"
    raw: "7. Alhabash, S., Mutairi, N., Lou, C., & Kim, W. (2019). Pathways to virality: Psychophysiological responses preceding likes, shares, comments, and status updates on Facebook. Media Psychology, 22(2), 196-216."
  - number: 6
    status: "published"
    year: 2018
    authors: "Lou, C., & Alhabash, S."
    title: "Understanding non-profit and for-profit social marketing on social media: The case of anti-texting while driving"
    venue: "Journal of Promotion Management"
    volume: 24
    issue: 4
    pages: "484-510"
    raw: "6. Lou, C., & Alhabash, S. (2018). Understanding non-profit and for-profit social marketing on social media: The case of anti-texting while driving. Journal of Promotion Management, 24(4), 484-510."
  - number: 5
    status: "published"
    year: 2018
    authors: "Yuan, S., Besley, J. C., & Lou, C."
    title: "Does being a jerk work? Examining the effect of aggressive risk communication in the context of science blogs"
    venue: "Journal of Risk Research"
    volume: 21
    issue: 4
    pages: "502-520"
    raw: "5. Yuan, S., Besley, J. C., & Lou, C. (2018). Does being a jerk work? Examining the effect of aggressive risk communication in the context of science blogs. Journal of Risk Research, 21(4), 502-520."
  - number: 4
    status: "published"
    year: 2016
    authors: "Lou, C., Wagner, C. B., & Cheng, H."
    title: "Press nationalism emerges in pollution disaster reporting"
    venue: "Newspaper Research Journal"
    volume: 37
    issue: 2
    pages: "124-137"
    raw: "4. Lou, C., Wagner, C. B., & Cheng, H. (2016). Press nationalism emerges in pollution disaster reporting. Newspaper Research Journal, 37(2), 124-137."
  - number: 3
    status: "published"
    year: 2016
    authors: "Alhabash, S., McAlister, A. R., Kim, W., Lou, C., Cunningham, C., Quilliam, E. T., & Richards, J. I."
    title: "Saw it on Facebook, drank it at the bar! Effects of exposure to Facebook alcohol ads on alcohol-related behaviors"
    venue: "Journal of Interactive Advertising"
    volume: 16
    issue: 1
    pages: "44-58"
    raw: "3. Alhabash, S., McAlister, A. R., Kim, W., Lou, C., Cunningham, C., Quilliam, E. T., & Richards, J. I. (2016). Saw it on Facebook, drank it at the bar! Effects of exposure to Facebook alcohol ads on alcohol-related behaviors. Journal of Interactive Advertising, 16(1), 44-58."
  - number: 2
    status: "published"
    year: 2015
    authors: "Alhabash, S., McAlister, A. R., Lou, C., & Hagerstrom, A."
    title: "From Clicks to Behaviors: The Mediating Effect of Intentions to Like, Share, and Comment on the Relationship Between Message Evaluations and Offline Behavioral Intentions"
    venue: "Journal of Interactive Advertising"
    volume: 15
    issue: 2
    pages: "82-96"
    notes:
      - "Awarded Best Article"
    raw: "2. Alhabash, S., McAlister, A. R., Lou, C., & Hagerstrom, A. (2015). From Clicks to Behaviors: The Mediating Effect of Intentions to Like, Share, and Comment on the Relationship Between Message Evaluations and Offline Behavioral Intentions. Journal of Interactive Advertising, 15(2), 82-96."
  - number: 1
    status: "published"
    year: 2014
    authors: "Alhabash, S., McAlister, A. R., Quilliam, E. T., Richards, J. I., & Lou, C."
    title: "Alcohol's getting a bit more social: When alcohol marketing messages on Facebook increase young adults’ intentions to imbibe"
    venue: "Mass Communication and Society"
    volume: 18
    issue: 3
    pages: "350-375"
    notes:
      - "Awarded Article of the Year"
    raw: "1. Alhabash, S., McAlister, A. R., Quilliam, E. T., Richards, J. I., & Lou, C. (2014). Alcohol's getting a bit more social: When alcohol marketing messages on Facebook increase young adults’ intentions to imbibe. Mass Communication and Society, 18(3), 350-375."
book_chapters:
  - number: 3
    status: "in_press"
    authors: "Lou, C., +Tan, H., & +Lim, J."
    title: "Being an influencer"
    venue: "The Routledge International Handbook of Changes in Human Perceptions and Behaviors"
    editors: "Kanako Taku & Todd K. Shackelford (eds)"
    publisher_and_series: "Routledge."
    student_coauthor_marker: true
    raw: "3. Lou, C., +Tan, H., & +Lim, J. (In press). Being an influencer. In Kanako Taku & Todd K. Shackelford (eds), The Routledge International Handbook of Changes in Human Perceptions and Behaviors. Routledge. (+students/supervisees)"
  - number: 2
    status: "published"
    year: 2022
    authors: "Lou, C., +Chee, T., & +Zhou, X."
    title: "Reviewing the Commercial and Social Impact of Social Media Influencers"
    venue: "The Dynamics of Influencer Marketing: A Multidisciplinary Approach"
    editors: "José M. Álvarez-Monzoncillo & Guillermo de Haro (eds)"
    publisher_and_series: "Routledge."
    student_coauthor_marker: true
    raw: "2. Lou, C., +Chee, T., & +Zhou, X. (2022). Reviewing the Commercial and Social Impact of Social Media Influencers. In José M. Álvarez-Monzoncillo & Guillermo de Haro (eds), The Dynamics of Influencer Marketing: A Multidisciplinary Approach. Routledge. (+students/supervisees)"
  - number: 1
    status: "published"
    year: 2016
    authors: "Cash, S.B., McAlister, A.R., Lou, C."
    title: "Presence or Absence of Unit Price Display and Its Influence on Snack Food Choices"
    venue: "Marketing Challenges in a Turbulent Business Environment"
    editors: "Groza M., Ragland C. (eds)"
    publisher_and_series: "Developments in Marketing Science: Proceedings of the Academy of Marketing Science. Springer, Cham"
    raw: "1. Cash, S.B., McAlister, A.R., Lou, C. (2016). Presence or Absence of Unit Price Display and Its Influence on Snack Food Choices. In Groza M., Ragland C. (eds), Marketing Challenges in a Turbulent Business Environment. Developments in Marketing Science: Proceedings of the Academy of Marketing Science. Springer, Cham."
invited_editorials:
  - number: 1
    status: "published"
    year: 2022
    authors: "Hudders, L., & Lou, C."
    title: "A new era of influencer marketing: Lessons from recent inquires and thoughts on future directions"
    venue: "International Journal of Advertising"
    doi: "https://doi.org/10.1080/02650487.2022.2031729"
    link: "https://www.tandfonline.com/doi/full/10.1080/02650487.2022.2031729"
    notes:
      - "Prize for Highly Commended Paper published in International Journal of Advertising in 2022"
    raw: "1. Hudders, L., & Lou, C. (2022). A new era of influencer marketing: Lessons from recent inquires and thoughts on future directions. International Journal of Advertising, https://doi.org/10.1080/02650487.2022.2031729"
```

CV update (section 17.7): the CV gives final year, volume, issue and pages for items 45 to 30, adds 15 journal articles and 8 chapters/editorials, and lists 77 conference papers. Counts check for the Wix list: journal_articles 45 (numbers 45 to 1, no gaps), book_chapters 3, invited_editorials 1. Entries with an explicit honour note: 35 (finalist, 2023 JA Best Article Award), 34 (IJA 40th anniversary special issue), 29 (Awarded 2022 JA Best Article of the Year; JA 50th anniversary series, lead article), 20 and 13 (among most influential AAA journal articles, 2020 and 2019), 13 and 2 (Awarded Best Article), 1 (Awarded Article of the Year), invited 1 (Prize for Highly Commended Paper, IJA 2022).

Page-data quirks to fix or keep consciously (all left verbatim above): item 38 authors printed `Lou. C.` (period for comma); item 35 `Lou C.,` missing comma; item 40 link text printed `ttps://doi.org/...` (href is correct); item 17 `Lou, C.` not bold; item 45 authors start with a literal `*` (meaning unknown `[UNCLEAR]`, possibly a footnote marker); invited item title spelling `inquires` (probably "inquiries", kept as printed); item 39 title ended with a comma instead of a period (comma removed in `title`).

## 6. Media Coverage page: Engagement

Visual order: 5 embedded videos (each with a bold date caption above), then a list of 13 text entries in reverse date order (2022 to 2015). Of the 5 YouTube embeds, the page keeps only embed titles in the markup; video URLs are derived from the embed IDs (`url_derived_from_embed_id: true`), except the AAA Podcast whose caption is itself a link (`...watch?v=fznNH3Ok28o&t=2s`). Two of the embeds were saved as full YouTube pages, which shows the channel names (AAA Communication; 8world). Channels for the other three are not in the files `[UNCLEAR]`. No thumbnails are stored in the pages (the two 68x68 JPEGs are channel avatars). `language`: `zh` = Chinese headline or Chinese-language outlet; `en` = English.

Field names: `date`, `outlet`, `title`, `url` (KSL/kwanminlee use `title`/`url`).

```yaml
videos:
  - id: "aaa-pathfinders-interview"
    date: "2021-09-24"
    date_text: "Sept. 24, 2021"
    title: "AAA Pathfinders Interview (Sept. 24, 2021)"
    embedded_title: "AAA Pathfinders: Interview with Chen Lou"
    platform: "YouTube"
    video_id: "bg6bwNO5Hqg"
    channel: "AAA Communication"
    channel_source: "visible in saved embed page bg6bwNO5Hqg.html"
    language: "en"
    url: "https://www.youtube.com/watch?v=bg6bwNO5Hqg"
    url_derived_from_embed_id: true
  - id: "8world-virtual-influencer-video"
    date: "2021-09-07"
    date_text: "Sept. 07, 2021"
    title: "狮城有约 | 虚实新维度：虚拟网红现象 (Sept. 07, 2021)"
    embedded_title: "狮城有约 | 虚实新维度：虚拟网红现象"
    platform: "YouTube"
    video_id: "pETMH760Rw8"
    channel: "8world"
    channel_source: "visible in saved embed page pETMH760Rw8.html"
    language: "zh"
    note: "Same programme as article item dated 2021, Sept. 7 below (8world.com virtual-influencer-phenomenon-1581911)."
    url: "https://www.youtube.com/watch?v=pETMH760Rw8"
    url_derived_from_embed_id: true
  - id: "frontline-connects-s2"
    date: "2021-07-16"
    date_text: "July 16, 2021"
    title: "LIVE - Frontline Connects S2: the Good, the Bad and the Ugly (July 16, 2021)"
    embedded_title: "🔴【直播】前线开讲2 Frontline Connects S2：社交媒体：“好东西”？“坏东西”？"
    platform: "YouTube"
    video_id: "diJlRp222a4"
    channel: null
    language: "zh+en [UNCLEAR: spoken language not stated]"
    url: "https://www.youtube.com/watch?v=diJlRp222a4"
    url_derived_from_embed_id: true
  - id: "8world-virtual-influencer-interview"
    date: "2021-04-08"
    date_text: "April 08, 2021"
    title: "狮城有约 | 十分访谈：虚拟网红 (April 08, 2021)"
    embedded_title: "狮城有约 | 十分访谈：虚拟网红"
    platform: "YouTube"
    video_id: "119bLtwoQMU"
    channel: null
    language: "zh"
    url: "https://www.youtube.com/watch?v=119bLtwoQMU"
    url_derived_from_embed_id: true
  - id: "aaa-podcast-2019-jia-best-article"
    date: "2020-07-29"
    date_text: "July 29, 2020"
    title: "The AAA Podcast: 2019 Journal of Interactive Advertising Best Article (July 29, 2020)"
    embedded_title: "The AAA Podcast: 2019 Journal of Interactive Advertising Best Article"
    platform: "YouTube"
    video_id: "fznNH3Ok28o"
    channel: null
    language: "en"
    url: "https://www.youtube.com/watch?v=fznNH3Ok28o&t=2s"
    url_derived_from_embed_id: false
articles_and_interviews:
  - date: "2022-06-06"
    outlet: "MediaCorp Channel 8"
    label_on_page: "Interview"
    title: "狮城有约 | 玩转新潮：银发族短视频热潮 (granfluencers on TikTok)"
    url: "https://www.8world.com/stories/hello-singapore/new-trends-senior-citizens-in-social-media-1828426"
    language: "zh"
  - date: "2021-11-05"
    outlet: "Deutsche Welle"
    label_on_page: "Interview"
    title: "Why does influencer marketing work?"
    url: "https://www.dw.com/en/why-does-influencer-marketing-work/av-59731632"
    language: "en"
  - date: "2021-10-22"
    outlet: "MediaCorp Channel 8"
    label_on_page: "Interview"
    title: "焦点 | “老外”网红在中国闯出一片天"
    url: "https://www.8world.com/stories/focus/foreigner-influencers-in-china-1624486"
    language: "zh"
  - date: "2021-10-08"
    outlet: "MediaCorp CAPITAL 958"
    label_on_page: "Live Interview"
    title: "城市频道| 城市早点名"
    url: "https://fb.watch/8vE9KUhYR-/"
    language: "zh"
  - date: "2021-09-07"
    outlet: "MediaCorp Channel 8"
    label_on_page: null
    title: "狮城有约 | 虚实新维度：虚拟网红现象 (virtual influencers)"
    url: "https://www.8world.com/stories/hello-singapore/virtual-influencer-phenomenon-1581911"
    language: "zh"
    note: "Companion to video item pETMH760Rw8 above; page text includes a zero-width space at end of the href (stripped here)"
  - date: "2020-07-31"
    outlet: "Channel News Asia"
    label_on_page: null
    title: "From handmade soap to kombucha: How small businesses get their start on Instagram"
    url: "https://www.channelnewsasia.com/news/singapore/small-businesses-on-instagram-retailers-shoppers-12957760"
    language: "en"
  - date: "2020-07-30"
    outlet: "Forbes"
    label_on_page: null
    title: "Is COVID making marketing influencers more influential?"
    url: "https://www.forbes.com/sites/charlesrtaylor/2020/07/30/is-covid-making-marketing-influencers-more-influential/"
    language: "en"
  - date: "2019-09-19"
    outlet: "Lianhe ZaoBao (联合早报)"
    label_on_page: null
    title: "NTUC and CPF are self-defeating? Their two advertisements being accused of vilifying the elderly"
    url: "https://www.zaobao.com.sg/news/singapore/story20190919-990211"
    language: "zh"
    note: "Page gives the headline in English; original Chinese headline not on page [UNCLEAR whether translation]"
  - date: "2018-08-01"
    outlet: "Institute for Public Relations"
    label_on_page: null
    title: "Understanding non-profit and for-profit social marketing on social media"
    url: "https://instituteforpr.org/understanding-non-profit-and-for-profit-social-marketing-on-social-media/"
    language: "en"
  - date: "2018-05-03"
    outlet: "Channel News Asia"
    label_on_page: null
    title: "Commentary: Live life without having to prove it on social media"
    url: "https://www.channelnewsasia.com/news/commentary/commentary-live-life-without-having-to-prove-it-on-social-media-10193936"
    language: "en"
  - date: "2018-02-18"
    outlet: "Lianhe ZaoBao (联合早报)"
    label_on_page: null
    title: "Members of the Central Provident Fund (CPF) can check their account balance from personalized videos"
    url: "http://www.zaobao.com.sg/znews/singapore/story20180218-835906"
    language: "zh"
    note: "Page gives the headline in English; original Chinese headline not on page [UNCLEAR whether translation]"
    page: "p. 5"
  - date: "2016-05-29"
    outlet: "Forbes"
    label_on_page: null
    title: "Alcohol ads on social media encourage drinking (But what’s an alcohol ad on social media?)"
    url: "https://www.forbes.com/sites/daviddisalvo/2016/05/29/alcohol-ads-on-social-media-encourage-drinking-but-whats-an-alcohol-ad-on-social-media/"
    language: "en"
  - date: "2015-02-09"
    outlet: "Daily Mail.com"
    label_on_page: null
    title: "Facebook really CAN drive you to drink: Researchers find those who comment on alcohol related posts more likely to fancy a tipple"
    url: "http://www.dailymail.co.uk/sciencetech/article-2946647/Facebook-really-drive-drink-Researchers-comment-alcohol-related-posts-likely-drink.html"
    language: "en"
```

CV update: 9 newer media items and the channel of two videos (MediaCorp Channel 8) are in section 17.11. Notes: the 2021-09-07 video and the 2021-09-07 8world article are the same programme (video id `pETMH760Rw8`; article slug `virtual-influencer-phenomenon-1581911`). The two Lianhe ZaoBao entries show the headline in English on the page; the original Chinese headlines are not on the page. Ordering in the page for the 2015 Daily Mail item: headline, then the URL on its own line.

## 7. Teaching page

The page has one heading ("Courses") and a list of 9 courses. No semesters, years, enrolment, evaluations, teaching awards or syllabi are on the page. (The CV supplies the academic years for the 7 NTU courses: section 17.9.) "NTU" = Nanyang Technological University; "MSU" = Michigan State University (where she was a Ph.D. student and instructor). `--` is the page's own spelling.

```yaml
courses:
  - code: "CI7109"
    title: "Advertising Theory & Consumer Psychology"
    institution: "NTU"
    level: "MA/Ph.D course"
    context_on_page: "NTU, MA/Ph.D course"
  - code: "CS4074"
    title: "Consumer Behavior"
    institution: "NTU"
    context_on_page: "NTU"
  - code: "CS4032"
    title: "Communication Campaigns"
    institution: "NTU"
    context_on_page: "NTU"
  - code: "CS2008"
    title: "Fundamentals of Research"
    institution: "NTU"
    context_on_page: "NTU"
  - code: "CS2102"
    title: "Introduction to Advertising, Society and Consumer Analytics"
    institution: "NTU"
    context_on_page: "NTU"
  - code: "CS4004"
    title: "Final Year Project -- Research"
    institution: "NTU"
    context_on_page: "NTU"
  - code: "CS4004"
    title: "Final Year Project -- Campaigns"
    institution: "NTU"
    context_on_page: "NTU"
  - code: "ADV430"
    title: "Social Marketing Strategy & Practice"
    institution: "MSU"
    role: "Instructor"
    context_on_page: "Instructor at MSU"
  - code: "ADV436"
    title: "Promotion & Sponsorships"
    institution: "MSU"
    role: "Instructor"
    context_on_page: "Instructor at MSU"
```

Teaching-related facts elsewhere on the site: the Welcome page mentions the Shaver award criteria (research and teaching); Grants & Awards lists supervised student awards (section 8). No teaching awards for herself are listed.

## 8. Grants & Awards page

Page has three blocks: Grants (11), Awards (13), "Awards Under Supervision" (4). Bullets are literal `•` characters in the text and are removed here. Amounts are copied as printed (inconsistent formats: `US$2824.00` vs `US$2,000.00`, `S$3000` vs `S$20,000.00`). Entries without a title on the page have `title: null`. Order is as on the page (newest first within blocks, not strictly sorted).

```yaml
grants:
  - funder: "AI Singapore grant"
    role: "PI"
    title: "Preparing for the Era of AI-powered Synthetic Advertising: Theoretical Development, Practical and Policy Recommendations"
    years: "2022-2025"
    amount: "S$299,904.80"
    raw: "• AI Singapore grant (PI). Preparing for the Era of AI-powered Synthetic Advertising: Theoretical Development, Practical and Policy Recommendations (2022-2025, S$299,904.80)"
  - funder: "MOE AcRF Tier 1 Thematic Grant"
    role: "PI"
    title: "Leveraging Social Media Influencers and Artificial Intelligence for Psychosocial wellbeing Interventions among the Elderly"
    years: "2022-2025"
    amount: "S$100,000.00"
    raw: "• MOE AcRF Tier 1 Thematic Grant (PI). Leveraging Social Media Influencers and Artificial Intelligence for Psychosocial wellbeing Interventions among the Elderly (2022-2025, S$100,000.00)"
  - funder: "Social Science & Humanities Research (SSHR) 2025 Seed grant"
    role: "PI"
    title: null
    years: "2022-2024"
    amount: "S$20,000.00"
    raw: "• Social Science & Humanities Research (SSHR) 2025 Seed grant (PI). (2022-2024, S$20,000.00)"
  - funder: "Social Science & Humanities Research (SSHR) 2025 Seed grant"
    role: "Co-PI"
    title: null
    years: "2022-2024"
    amount: "S$20,000.00"
    raw: "• Social Science & Humanities Research (SSHR) 2025 Seed grant (Co-PI). (2022-2024, S$20,000.00)"
  - funder: "National Medical Research Council (NMRC)"
    role: "Co-PI"
    title: "A Longitudinal Assessment of Children’s Advertising Guidelines on Child Food Consumption and Preferences in Singapore"
    years: "2022-2025"
    amount: "S$424,800.00"
    raw: "• National Medical Research Council (NMRC) (Co-PI). A Longitudinal Assessment of Children’s Advertising Guidelines on Child Food Consumption and Preferences in Singapore. (2022-2025, S$424,800.00)"
  - funder: "The National Social Science Fund of China"
    role: "Co-PI"
    title: "The Impact of New Media Use on Subjective Well-being among the Elderly – from the Perspective of Social Support"
    years: "2021-2026"
    amount: "RMB ¥200,000.00"
    raw: "• The National Social Science Fund of China (Co-PI). The Impact of New Media Use on Subjective Well-being among the Elderly – from the Perspective of Social Support (2021-2026, RMB ¥200,000.00)"
  - funder: "American Academy of Advertising (AAA) Association Research Fellowship"
    role: "PI"
    title: null
    years: "2021-2022"
    amount: "US$2824.00"
    raw: "• American Academy of Advertising (AAA) Association Research Fellowship (PI).(2021-2022, US$2824.00)"
  - funder: "CoHASS Incentive Scheme"
    role: "PI"
    title: "Navigating Online Advertising and Artificial Intelligence"
    years: "2020-2022"
    amount: "S$3000"
    raw: "• CoHASS Incentive Scheme (PI). Navigating Online Advertising and Artificial Intelligence (2020-2022, S$3000)."
  - funder: "MOE AcRF Tier 1 Grant"
    role: "PI"
    title: "Redefining parasocial relationship in social media marketing and ensuring adequate consumer protection"
    years: "2019-2022"
    amount: "S$66,640.00"
    raw: "• MOE AcRF Tier 1 Grant (PI). Redefining parasocial relationship in social media marketing and ensuring adequate consumer protection (2019-2022, S$66,640.00)."
  - funder: "American Academy of Advertising (AAA) Association Research Fellowship"
    role: "PI"
    title: null
    years: "2019-2020"
    amount: "US$2,000.00"
    raw: "• American Academy of Advertising (AAA) Association Research Fellowship (PI).(2019-2020, US$2,000.00)"
  - funder: "NTU Start-up Grant"
    role: "PI"
    title: null
    years: "2017-2020"
    amount: "S$35,000.00"
    raw: "• NTU Start-up Grant (PI) (2017-2020, S$35,000.00)."
awards:
  - year: 2023
    text: "Highly Commended Paper Award of the International Journal of Advertising (IJA) articles published in 2022"
    raw: "• 2023 Highly Commended Paper Award of the International Journal of Advertising (IJA) articles published in 2022"
  - year: 2023
    text: "Top Faculty Paper Award in the Open Research Competition at the Advertising Division of the Association for Education in Journalism and Mass Communication (AEJMC)"
    raw: "• 2023 Top Faculty Paper Award in the Open Research Competition at the Advertising Division of the Association for Education in Journalism and Mass Communication (AEJMC)"
  - year: 2022
    text: "Journal of Advertising Best Article Award"
    raw: "• 2022 Journal of Advertising Best Article Award"
  - year: 2022
    text: "Top Faculty Paper Award in the Open Research Competition at the Advertising Division of the Association for Education in Journalism and Mass Communication (AEJMC), Detroit, MI"
    raw: "• 2022 Top Faculty Paper Award in the Open Research Competition at the Advertising Division of the Association for Education in Journalism and Mass Communication (AEJMC), Detroit, MI"
  - year: 2021
    text: "Mary Alice Shaver Promising Professor Award, American Academy of Advertising"
    raw: "• 2021 Mary Alice Shaver Promising Professor Award, American Academy of Advertising"
  - year: 2021
    text: "Outstanding Reviewer Award, Journal of Interactive Advertising, American Academy of Advertising"
    raw: "• 2021 Outstanding Reviewer Award, Journal of Interactive Advertising, American Academy of Advertising"
  - year: 2019
    text: "Journal of Interactive Advertising Best Article Award (this article is also among the AAA journals' most influential articles in 2019)."
    raw: "• 2019 Journal of Interactive Advertising Best Article Award (this article is also among the AAA journals' most influential articles in 2019)."
  - year: 2016
    text: "Mass Communication and Society Article of the Year."
    raw: "• 2016 Mass Communication and Society Article of the Year."
  - year: 2016
    text: "Rasmussen Scholarship recipient, Michigan State University."
    raw: "• 2016 Rasmussen Scholarship recipient, Michigan State University."
  - year: 2015
    text: "Journal of Interactive Advertising Best Article Award."
    raw: "• 2015 Journal of Interactive Advertising Best Article Award."
  - year: 2015
    text: "Outstanding Doctoral Student Award, Department of Advertising & Public Relations, Michigan State University."
    raw: "• 2015 Outstanding Doctoral Student Award, Department of Advertising & Public Relations, Michigan State University."
  - year: 2014
    text: "Top Poster Award at the ComSHER Division of the Association for Education in Journalism and Mass Communication (AEJMC), Montreal, Canada."
    raw: "• 2014 Top Poster Award at the ComSHER Division of the Association for Education in Journalism and Mass Communication (AEJMC), Montreal, Canada."
  - year: 2014
    text: "Marie Louise Gephart Donnell Scholarship recipient, Department of Advertising & Public Relations, Michigan State University"
    raw: "• 2014 Marie Louise Gephart Donnell Scholarship recipient, Department of Advertising & Public Relations, Michigan State University"
awards_under_supervision:
  - year: 2022
    text: "AEJMC Top Student Paper Award (FYP supervisor), Communication Theory & Methods Division"
    raw: "• 2022 AEJMC Top Student Paper Award (FYP supervisor), Communication Theory & Methods Division"
  - year: 2020
    text: "AEJMC Top Student Paper Award (supervisor), LGBTQ Interest Group."
    raw: "• 2020 AEJMC Top Student Paper Award (supervisor), LGBTQ Interest Group."
  - year: 2020
    text: "Top Research FYP Award (FYP supervisor), WKWSCI, NTU"
    raw: "• 2020 Top Research FYP Award (FYP supervisor), WKWSCI, NTU"
  - year: 2019
    text: "NTU Undergraduate Research Experience on CAmpus (URECA) research (supervisor): 2nd prize for Best poster, 1st prize for peer assessment, & 1st prize for most popular poster of Social Sciences."
    raw: "• 2019 NTU Undergraduate Research Experience on CAmpus (URECA) research (supervisor): 2nd prize for Best poster, 1st prize for peer assessment, & 1st prize for most popular poster of Social Sciences."
```

Cross-references (inferences, not on the page): 2022 JA Best Article Award is Research item 29; 2019 JIA Best Article Award is item 13; 2015 JIA Best Article Award is item 2; 2016 *Mass Communication and Society* Article of the Year is item 1 (printed "Awarded Article of the Year"); 2023 IJA Highly Commended Paper Award relates to the invited editorial (printed "Prize for Highly Commended Paper published in International Journal of Advertising in 2022"). Missing from this page: the 2025 Best Purpose Paper (News plaque only; the CV names it as the 2025 American Academy of Advertising Best Purpose Paper Award, section 17.2). The CV also adds 5 grants, titles for 5 grants that lack one, and newer end dates (17.6).

Where it sits on the new site: grants, awards and supervised-student awards all go to Grants & Awards. The "Awards Under Supervision" block could also be linked from Team.

## 9. Service page: proposed home (Miscellaneous, summary on CV)

The new site has no "Service" page, so the old Service page needs a home. Options:
1. Miscellaneous only. Gives that page real content and keeps the editorial and reviewing record in one place.
2. CV only. A CV normally has a "Professional service" section, but the 21-journal reviewer list and the 4 conference lists would make the CV page very long.
3. **Recommended:** full lists on Miscellaneous (page title "Miscellaneous", with a heading "Service" inside it), and a short version on CV (associate editor roles, editorial review boards, special-issue roles and committee roles, no reviewer lists) that links to Miscellaneous. This is the mapping the coordinator gave, plus the CV summary.

Miscellaneous has **no Wix source page**. Service is the only old content that fits it. Anything else on that page (links, resources, interests) does not exist on the old site. The Word CV was later read (section 17): it has no hobbies, interests or profile links either. Section 18 gives the final Miscellaneous proposal, following wenjunzhu's page, and supersedes this one where they differ.

Six headed lists: Associate Editor, Editorial Review Board, Special Issue Guest Editor, Committee/Board Member, Ad Hoc Reviewer, Conference Paper Reviewer. Bullets are literal `•`, removed here. `--` and `—` are the page's own dashes. Links on the page: journal homepages/T&F pages for the five editorial roles and the two special-issue call-for-papers URLs (included below).

```yaml
associate_editor:
  - journal: "International Journal of Advertising"
    years: "2022 -- present"
    url: "https://www.tandfonline.com/toc/rina20/current"
  - journal: "Journal of Interactive Advertising"
    years: "2021 -- present"
    url: "https://www.tandfonline.com/toc/ujia20/current"
editorial_review_board:
  - journal: "Journal of Advertising"
    years: "2022 -- present"
    url: "https://www.tandfonline.com/toc/ujoa20/current"
  - journal: "Journal of Advertising Research"
    years: "2022 -- present"
    url: "http://www.journalofadvertisingresearch.com/"
  - journal: "Journal of Current Issues & Research in Advertising"
    years: "2021 -- present"
    url: "https://www.tandfonline.com/action/journalInformation?show=editorialBoard&journalCode=ujci20"
special_issue_guest_editor:
  - title: "Untapped and Understudied Issues in Influencer Advertising"
    authors: "Lou, C. & Jin, V."
    status: "In Progress"
    venue: "Journal of Interactive Advertising"
    url: "https://think.taylorandfrancis.com/special_issues/untapped-understudied-issues-influencer-advertising/"
  - title: "New Technologies in Advertising Research and Practice"
    authors: "Chen, H., Wang, Y., Lou, C., & Lee Y."
    status: "In Progress"
    venue: "Journal of Business Research"
    url: "https://journals.elsevier.com/journal-of-business-research/call-for-papers/new-technologies-in-advertising-research-and-practice"
  - title: "Future Trends in Influencer Marketing"
    authors: "Hudders, L., & Lou, C."
    year: 2022
    status: "submissions closed"
    venue: "International Journal of Advertising"
    url: null
committee_board_member:
  - title: "American Academy of Advertising (AAA) Global and Multicultural Committee Chair"
    years: "2023-present"
  - title: "AEJMC Advertising Division Executive Committee"
    years: "2022-present"
  - title: "International Liaison of Information Systems Division at ICA"
    years: "2019-2022"
  - title: "Asia Pacific Advertising Symposium, NTU Central Secretariat & Controller"
    years: "2018-2019"
  - title: "AEJMC Presidential Task Force on Careers Committee member"
    years: "2017-2019"
  - title: "AEJMC Graduate Student Interest Group (GSIG) division, Assistant Research Chair"
    years: "2015-2016"
ad_hoc_reviewer:
  - "Journal of Interactive Marketing"
  - "Journal of Business Research"
  - "Journal of Retailing and Consumer Services"
  - "Journal of Computer-Mediated Communication"
  - "Media Psychology"
  - "Computers in Human Behavior"
  - "Journalism & Mass Communication Quarterly"
  - "Journal of Broadcasting & Electronic Media"
  - "Environmental Communication"
  - "Journal of the Association for Information Science and Technology"
  - "Health Communication"
  - "Journal of Marketing Communications"
  - "Journal of Customer Behaviour"
  - "Journal of Marketing Management"
  - "International Marketing Review"
  - "Journal of Research in Interactive Marketing"
  - "Big Data & Society"
  - "Journal of Organizational Computing and Electronic Commerce"
  - "Chinese Journal of Communication"
  - "Asian Journal of Communication"
  - "Social Media and Society"
conference_paper_reviewer:
  - name: "ICA conference"
    years: "2014—present"
  - name: "AEJMC conference"
    years: "2015—present"
    note: "discussant for Ad Division of 2020"
  - name: "AAA conference"
    years: "2019—present"
  - name: "AMA Marketing and Public Policy Conference"
    years: "2018—present"
```

Link quirk on the page: the "(2021 -- present)" text after Journal of Interactive Advertising links to the IJA T&F page (`rina20`) rather than the JIA page; the journal-name link (`ujia20`) is used above.

## 10. Students page: Team

Layout: heading "Ph.D." with two photos and names; heading "M.A. (Master of Communication Studies)" with two photos and names (photo above name, two columns). Photos are 234x230 on the old page. No thesis titles, current placements, links, or bios. (The CV fills years, thesis titles and placements and lists more supervised students: section 17.9.) Names are given in English order only; the Chinese names are not on the page. Photo-to-person mapping is taken from layout positions (same column, photo row above name row) and is reliable. "Xu Duan" (page text) vs "Duan Xu" (image file name `profile photo_Duan Xu.jpg`): family-name order `[UNCLEAR]`; page text is used.

Field names: `name`, `role`, `years`, `photo` (KSL `portrait`).

```yaml
groups:
  - title: "Ph.D."
    members:
      - name: "Xu Duan"
        years: "2018-2022"
        photo_old: "Students _ Chenlou_files/profile photo_Duan Xu.jpg"
        photo: "team-xu-duan.jpg"
        thesis: null
        placement: null
      - name: "Xuan Zhou"
        years: "2020-2024"
        photo_old: "Students _ Chenlou_files/Xuan%20Zhou_edited.jpg"
        photo: "team-xuan-zhou.jpg"
        thesis: null
        placement: null
  - title: "M.A. (Master of Communication Studies)"
    members:
      - name: "Tingting Yang"
        years: null
        photo_old: "Students _ Chenlou_files/IMG_8385_edited_edited.jpg"
        photo: "team-tingting-yang.jpg"
        thesis: null
        placement: null
      - name: "Yufeng Song"
        supervision: "co-supervisor"      # printed "(co-supervisor)"
        years: null
        photo_old: "Students _ Chenlou_files/2%E5%AF%B8_edited.jpg"
        photo: "team-yufeng-song.jpg"
        thesis: null
        placement: null
```

Side facts that help fill Team (not on the Students page): "Zhou, X." appears in journal items 45, 44, 42, 40, 39, 37, 33, 32 and in chapter 2 (presumably Xuan Zhou; only the initial is printed), and the 2025 Best Purpose Paper plaque names Xuan Zhou. About two dozen other names carry the `+` student/supervisee marker in the publication list (for example Ang M., Chee T., Kanver D., Kiew S. T., Kong J., Lim J., Tan H., Yang T., Xu Q.). These people are not on the Students page and their degree level and years are unknown `[UNCLEAR]`; do not add them to Team without confirmation.

Supervised-student awards on the Grants & Awards page: see section 8.

## 11. CV page: content map and gaps

No CV file, PDF or Resume page exists in the saved material (the News page "Resume" is an empty anchor). The CV page must be built from the content above. (The Word CV `2026 CHEN LOU_CV_Oct_27.doc` was approved and read on 2026-12-03; it fills most gaps in this table, see section 17. It is a Word file, not a web-ready or PDF CV, so the CV page still has to be built.)

| CV section | Source in this inventory | Gap |
|-----------|--------------------------|-----|
| Header, contact | section 2 | none |
| Appointments | section 3 (Associate Professor, WKWSCI NTU) | start date, earlier ranks, other appointments |
| Education | section 3 `education` | none beyond what is listed (Ph.D. award year only inferred from 2016 Dec) |
| Research interests | section 5 `research_areas` | none |
| Publications | section 5 (49 entries) | items 40 to 30 have a DOI but no volume/pages; items 29 to 1 have volume/pages but no DOI; items 45 to 41 have neither |
| Grants | section 8 | none |
| Honours and awards | section 8 and section 4 (2025 plaque) | 2025 award details |
| Teaching | section 7 | years/semesters |
| Supervision | section 10 and section 8 | thesis titles, completion years |
| Editorial and professional service | section 9 | none |
| Media | section 6 | none |
| Invited talks/keynotes | none on the old site | whole section |
| Conference presentations | none on the old site (only reviewer roles) | whole section |
| Downloadable PDF CV | none | ask the professor for one |

## 12. Image inventory

Only images that are real content are listed. Every Wix `*_files` folder also contains JS/CSS bundles (React, lodash, thunderbolt, etc.): not content, ignore. All saved images are the **1x display-size variants** that Wix generates (fill crop at the displayed size, about 234x230 to 323x428). The full-size originals are still online at `https://static.wixstatic.com/media/<id>` (HTTP 200 checked on 2026-12-02; copied to the scratchpad only for inspection, not into the project). Download them before the Wix site is removed. The Wix 2x variants (for example `w_646,h_538`) are also online but are not needed when the originals are used. There are no duplicates in the saved folders, only these single low-resolution variants.

Local files (all under `/Users/manan/Documents/chenlou-site/`):

```yaml
images:
  - path: "Welcome _ Chenlou_files/Chen copy.jpg"
    px: "257x253"
    bytes: 12028
    page: "Welcome (Home)"
    shows: "Head-and-shoulders portrait of Prof. Lou: long dark curly hair, red lipstick, grey cardigan, plain light wall. Used as the Welcome photo (the page loads the Wix circle-photo component, so it was probably shown circular)."
    original_online: "https://static.wixstatic.com/media/b8568d_07ce54f9d72a4c82998d1caf1bbb4bcb~mv2.jpg"
    original_px: "1717x1714"
    original_bytes: 315744
    recommend: "Use the online original (square), resize to 600x600 JPEG q80 (expected about 50 KB) only if the new portrait is not used. This is an older photo; prefer the newer studio portrait (rev_IMG_0635.JPG)."
  - path: "News _ Chenlou_files/IMG_8687.jpg"
    px: "322x269"
    bytes: 25990
    page: "News (2019 plaque)"
    shows: "Hand holding glass plaque: Journal of Interactive Advertising, Best Article Award, Chen Lou & Shupei Yuan, 2019, in front of large leaves."
    original_online: "https://static.wixstatic.com/media/b8568d_f5a6ede3f0c94c17ab21127259e35e78~mv2.jpg"
    original_px: "1553x1894"
    original_bytes: 790174
    recommend: "Use original, portrait 3:4, resize to 900 px wide max, JPEG q80, under 200 KB. Or crop landscape 3:2 for cards."
  - path: "News _ Chenlou_files/IMG_2406_JPG.jpg"
    px: "323x269"
    bytes: 28017
    page: "News (2021 plaque)"
    shows: "Plaque: Mary Alice Shaver Promising Professor Award, Chen Lou, 2021, with palm leaves behind."
    original_online: "https://static.wixstatic.com/media/b8568d_ce9fb929f5ed4eb691b475ceff6ad829~mv2.jpg"
    original_px: "2711x3597"
    original_bytes: 1365732
    recommend: "Same as above (900 px wide max, under 200 KB)."
  - path: "News _ Chenlou_files/IMG_1384_heic.png"
    px: "323x269"
    bytes: 245075
    page: "News (2023 plaque)"
    shows: "Plaque: Journal of Advertising, Best Article Award, Chen Lou, 2023, with green leaves behind."
    original_online: "https://static.wixstatic.com/media/b8568d_0ef2b9df7090443ab2134e40ad7f8cc2~mv2.png"
    original_px: "2791x3760"
    original_bytes: 18657674
    recommend: "Original is an 18.7 MB PNG; convert to JPEG, 900 px wide max, under 200 KB. Do not commit the PNG. The local PNG (245 KB for 323x269) is wasteful; do not use it."
  - path: "News _ Chenlou_files/b8568d_324869a3449b4f9299a027743ea7ed9a~mv2.jpg"
    px: "322x428"
    bytes: 43602
    page: "News (2025 plaque)"
    shows: "Plaque: Best Purpose Paper, sponsored by University of Tennessee-Knoxville, Xuan Zhou, Chen Lou, and Xun (Irene) Huang, 2025, with a pothos plant and a window behind; a hand with a ring holds it."
    original_online: "https://static.wixstatic.com/media/b8568d_324869a3449b4f9299a027743ea7ed9a~mv2.jpg"
    original_px: "3024x4032"
    original_bytes: 3518740
    recommend: "Use original, resize to 900x1200 JPEG q80, under 200 KB."
  - path: "Students _ Chenlou_files/profile photo_Duan Xu.jpg"
    px: "234x230"
    bytes: 12384
    page: "Students: Xu Duan"
    shows: "Young woman, long dark hair, cream blouse, black lanyard; blurred conference-hall background."
    original_online: "https://static.wixstatic.com/media/b8568d_697d4a8487ee4acfac058c9c76f70396~mv2.jpg"
    original_px: "613x613"
    original_bytes: 105451
    recommend: "Use original, crop square, resize 400x400 JPEG q80 (expected under 40 KB)."
  - path: "Students _ Chenlou_files/Xuan%20Zhou_edited.jpg"
    px: "234x230"
    bytes: 18180
    page: "Students: Xuan Zhou"
    shows: "Young woman, long dark hair, denim jacket, street with a shop sign behind."
    original_online: "https://static.wixstatic.com/media/b8568d_94bfb464d87347c1befe9aeb32a2bc75~mv2.jpg"
    original_px: "1605x1671"
    original_bytes: 600908
    recommend: "Use original, crop square around the face, resize 400x400 q80. Rename: the saved file name contains a literal %20."
  - path: "Students _ Chenlou_files/IMG_8385_edited_edited.jpg"
    px: "234x230"
    bytes: 15756
    page: "Students: Tingting Yang"
    shows: "Smiling woman, auburn shoulder-length hair, beige blazer, green trees behind."
    original_online: "https://static.wixstatic.com/media/b8568d_e83f47fb8b7b4c9dbe9340755fb2a375~mv2.jpg"
    original_px: "1134x1057"
    original_bytes: 217528
    recommend: "Use original, crop square, 400x400 q80."
  - path: "Students _ Chenlou_files/2%E5%AF%B8_edited.jpg"
    px: "234x230"
    bytes: 9792
    page: "Students: Yufeng Song"
    shows: "Formal ID-style photo (file name 2寸 = 2-inch photo): young woman, short black bob, grey tweed jacket, white background."
    original_online: "https://static.wixstatic.com/media/b8568d_048098aebb044206ba07d584c5705165~mv2.jpg"
    original_px: "395x454"
    original_bytes: 32335
    recommend: "Use original, crop to 395x395, do not upscale. The saved file name contains a literal %E5%AF%B8; rename to ASCII."
skipped_images:
  - path: "Media Coverage _ Chenlou_files/channels4_profile.jpg"
    px: "68x68"
    bytes: 2522
    reason: "8world YouTube channel avatar (blue 8world logo) saved with the embedded YouTube page. Not content; too small."
  - path: "Media Coverage _ Chenlou_files/unnamed.jpg"
    px: "68x68"
    bytes: 2066
    reason: "AAA Communication YouTube channel avatar (American Academy of Advertising logo). Not content; too small."
```

Media thumbnails: none are stored. For the 5 videos, YouTube generates thumbnails from the video id (`https://i.ytimg.com/vi/<video_id>/hqdefault.jpg`), or use a click-to-load embed.

### Provenance and licence risk of every image (list only, nothing is published)

Evidence comes from the file metadata of the Wix originals (read-only parse; GPS coordinates are **not** copied here), the file names, and the images themselves. No reverse-image search was run, so "no stock found" means no stock watermark, stock file name or stock-style image was seen. No image in the saved folders is a news cutting, screenshot of an article, chart or third-party logo sheet. The Wix 1x variants saved locally carry no GPS; the Wix originals (the files recommended above) do, for 4 of the 9 (the 2019, 2021 and 2025 plaque photos and one student photo), so metadata must be stripped (see the `rev_IMG_0635.JPG` subsection for a verified command).

```yaml
image_provenance:
  - file: "Welcome _ Chenlou_files/Chen copy.jpg"
    kind: "portrait of Prof. Lou"
    source_evidence: "Original has no camera EXIF (edited; Photoshop-style metadata block only). Photographer not stated."
    licence_risk: "low to medium: probably her own or a supplied portrait, but photographer and licence are [UNCLEAR]"
    to_do: "Ask owner; or retire it in favour of the new portrait"
  - file: "News _ Chenlou_files/IMG_8687.jpg"
    kind: "own photo (probable) of the 2019 JIA plaque"
    source_evidence: "Original: Apple iPhone 7 Plus, dated 2020:05:26, GPS tags present. Camera-roll file name."
    licence_risk: "low. Plaque carries the American Academy of Advertising mountain-peak logo (incidental trademark). Names Shupei Yuan (co-recipient)."
    to_do: "Strip GPS/EXIF; owner to confirm she took the photo"
  - file: "News _ Chenlou_files/IMG_2406_JPG.jpg"
    kind: "own photo (probable) of the 2021 Shaver Award plaque"
    source_evidence: "Original: Apple iPhone 12 Pro Max, dated 2021:08:13, GPS tags present, XMP block."
    licence_risk: "low (same logo note)"
    to_do: "Strip GPS/EXIF; owner to confirm"
  - file: "News _ Chenlou_files/IMG_1384_heic.png"
    kind: "own photo (probable) of the 2023 Journal of Advertising plaque"
    source_evidence: "Original is an 18.7 MB PNG whose name says it was an iPhone HEIC (`IMG_1384.heic`); a PNG carries no EXIF here, so device and date are unknown."
    licence_risk: "low (same logo note)"
    to_do: "Convert to JPEG; owner to confirm"
  - file: "News _ Chenlou_files/b8568d_324869a3449b4f9299a027743ea7ed9a~mv2.jpg"
    kind: "own photo (probable) of the 2025 Best Purpose Paper plaque"
    source_evidence: "Original: Apple iPhone 12 Pro Max, dated 2025:03:20, GPS tags present."
    licence_risk: "low. Plaque names University of Tennessee-Knoxville as sponsor and three recipients (Xuan Zhou, Chen Lou, Xun (Irene) Huang)."
    to_do: "Strip GPS/EXIF; owner to confirm; award details [UNCLEAR] (section 4)"
  - file: "Students _ Chenlou_files/profile photo_Duan Xu.jpg"
    kind: "personal photo of a former student"
    source_evidence: "Original: HUAWEI ELE-AL00 phone, dated 2019:08:06, GPS tags present. Photographer not stated."
    licence_risk: "medium: identifiable student (left 2022), unknown photographer, location data in the original"
    to_do: "Get the student's written consent; strip GPS/EXIF; else omit the photo"
  - file: "Students _ Chenlou_files/Xuan%20Zhou_edited.jpg"
    kind: "personal photo of a student"
    source_evidence: "Edited file (`_edited`), no camera EXIF; a street scene with a shop sign. Photographer not stated."
    licence_risk: "medium: identifiable person, unknown photographer"
    to_do: "Consent; owner or student to confirm the photographer or licence"
  - file: "Students _ Chenlou_files/IMG_8385_edited_edited.jpg"
    kind: "personal photo of a student"
    source_evidence: "Edited, no camera EXIF; outdoor portrait. Photographer not stated."
    licence_risk: "medium (same as above)"
    to_do: "Consent; confirm photographer"
  - file: "Students _ Chenlou_files/2%E5%AF%B8_edited.jpg"
    kind: "ID-style photo of a student (2寸 = 2-inch passport-type photo)"
    source_evidence: "Edited, no camera EXIF, original only 395x454. Probably a studio or photo-booth ID photo [UNCLEAR]."
    licence_risk: "medium: ID photos are often studio-owned; identifiable person"
    to_do: "Consent; consider a different photo"
  - file: "Media Coverage _ Chenlou_files/channels4_profile.jpg and unnamed.jpg"
    kind: "YouTube channel avatars (8world logo; American Academy of Advertising logo)"
    source_evidence: "Saved only because the YouTube embed pages were saved."
    licence_risk: "high if reused (third-party logos and trademarks)"
    to_do: "Do not use"
  - file: "5 YouTube embeds and 13 article links on the Media Coverage page"
    kind: "third-party video and news content (no images stored)"
    source_evidence: "Embeds point at youtube.com; links point at 8world, DW, Channel News Asia, Forbes, Lianhe Zaobao, Institute for Public Relations, Daily Mail."
    licence_risk: "medium if copied: embed with the official player or link only; do not rehost video, thumbnails or article text"
    to_do: "Link or embed; no downloads"
  - file: "/Users/manan/Documents/profchenlou.github.io/profile.jpg"
    kind: "head-and-shoulders crop of the same studio shoot as rev_IMG_0635.JPG (her profile photo)"
    source_evidence: "No camera EXIF, no serial numbers, no GPS; only a resolution tag and a Photoshop-style metadata block. Same wardrobe, pose and backdrop as the Canon R5 Mark II shoot, so the photographer and licence question is the same."
    licence_risk: "medium until the owner confirms web rights and any credit line (same as rev_IMG_0635.JPG)"
    to_do: "Strip the metadata block with jpegtran; do not publish before rights are confirmed"
  - file: "/Users/manan/Documents/chenlou-site/rev_IMG_0635.JPG"
    kind: "professional studio portrait (full-length original of the same shoot)"
    source_evidence: "Canon EOS R5 Mark II with an RF70-200mm F2.8 L lens, dated 2026:11:10, retouched in the Meitu iOS app. No Artist or Copyright tag, so the photographer is not recorded."
    licence_risk: "medium until the owner confirms she holds web-publication rights and any credit line"
    to_do: "See the rev_IMG_0635.JPG subsection; strip metadata; do not publish before the owner confirms"
```

### The large photo: `rev_IMG_0635.JPG` (read with Read, not modified)

- Path: `/Users/manan/Documents/chenlou-site/rev_IMG_0635.JPG`. Dimensions 5464 x 8192 px (portrait 2:3), 27,411,566 bytes (26.1 MiB), JPEG baseline, sRGB, 240 dpi. EXIF: Canon EOS R5 Mark II (`Canon EOS R5m2`), edited with `Meitu-iOS-12.22.0`, timestamp 2026:11:10 11:17:42.
- Shows: full-length studio portrait of Prof. Lou against a light grey-blue gradient backdrop, standing in a three-quarter turn with arms crossed. Dark navy blazer, white draped blouse, black trousers, silver rectangular wrist watch, ring, pearl stud earrings, dark hair pulled back with soft curls at the sides. Neutral-to-slight smile, direct look at the camera. Generous empty space above the head (about 18 % of the height) and on both sides; subject is slightly right of centre; head spans about x 2580 to 3940 and y 1520 to 3360 in original pixels.
- Not suitable to commit: 27 MB for one photo (under GitHub's 100 MB hard limit, but it bloats git history for good and slows clones). Keep the original outside the repo; commit only resized copies.
- Recommended web crops (tested with `sips` into the scratchpad; outputs were viewed and look correct):

```yaml
rev_IMG_0635:
  outputs:
    - name: "portrait-4x5"
      use: "Home hero / about portrait, profile sidebar on desktop"
      crop_original_px: "x=900, y=1000, width=3700, height=4625"   # 4:5, head to hands
      resize: "800x1000"
      format: "JPEG q80"
      tested_bytes: 107129
    - name: "avatar-square"
      use: "Sidebar avatar, Team-style round crop, og:image source"
      crop_original_px: "x=1500, y=1300, width=2900, height=2900"  # head and shoulders
      resize: "600x600 (and 400x400)"
      format: "JPEG q80"
      tested_bytes: {600x600: 58190, 400x400: 30838}
    - name: "full-length"
      use: "Tall banner or CV page"
      crop_original_px: "none (full frame)"
      resize: "800x1200"
      format: "JPEG q80"
      tested_bytes: 94185
  target: "each web file under 400 KB (all tested outputs are under 110 KB)"
```

Face is centred in the `avatar-square` crop within a circular mask (head and shoulders, hair fully inside). For a very wide hero banner use the `portrait-4x5` file with CSS `object-position: 50% 25%`, because the photo has no wide framing.

### `rev_IMG_0635.JPG` as the profile photo: status, metadata, licence

- Status: the full-length source of the shoot. The new `profile.jpg` (991x1200) and the earlier `profile.png` (seen on 2026-12-02, 2301x2786, now gone) show the same outfit, pose and backdrop, so they are crops of this shoot (inference). A3 has not published, copied into the project, or modified the file.
- Metadata inside the original (read-only parse of the JPEG segments): EXIF Make `Canon`, Model `Canon EOS R5m2`, Software `Meitu-iOS-12.22.0`, DateTime and DateTimeOriginal `2026:11:10 11:17:42`, lens `RF70-200mm F2.8 L IS USM`, **camera body serial number and lens serial number** (present; values deliberately not repeated here), two identical XMP packets (`xmp:CreatorTool="Meitu-iOS-12.22.0"`, lens, firmware and serial fields) and a Photoshop resource block. No GPS, no Artist, no Copyright, no embedded colour profile.
- Retouching: Meitu is a phone photo-retouching app, and its tag has the same minute as the capture time, so the picture was retouched on a phone right after the shoot. The `rev_` file-name prefix probably means "revised" `[UNCLEAR]`. Whether to publish the retouched or an unretouched version is the owner's decision; if an unretouched original exists, keep it.
- **EXIF and XMP must be stripped before publishing.** Resizing with `sips` does not remove them: the resized test files in the scratchpad still carried Make, Model, Software and both serial numbers. Verified fix (`jpegtran` is at `/opt/homebrew/bin/jpegtran`): `jpegtran -copy none -optimize -progressive in.jpg > out.jpg`. On a test crop it removed every EXIF, XMP and Photoshop block (0 matches for `Meitu`, `Canon`, `Exif`, `xmp` and both serials), left the pixels unchanged and saved 11 KB (107,129 to 95,390 bytes). Order: crop and resize first, strip last. A build check that fails if any file under `images/` still contains `Exif` or `xmp` is worth adding. The same rule applies to every Wix original above (4 of the 9 carry GPS tags).
- Licence risk: medium until confirmed. The kit (R5 Mark II, 70-200 mm lens) points to a photographer's studio shoot; the file records no photographer and no rights holder. The owner must confirm she can publish it on the web and whether a credit line is required.
- Keep the 27 MB original outside the repository; commit only the stripped derivatives.

### Profile photo update: `profile.jpg` (available since 2026-12-03, viewed with Read)

- File: `/Users/manan/Documents/profchenlou.github.io/profile.jpg`. 991 x 1200 px (aspect 0.826, close to 4:5), 193,986 bytes (189 KiB), JPEG baseline, 240 dpi tag, no alpha. Metadata: only 4 resolution tags and a Photoshop-style resource block. No camera make, model, serial number, GPS or retouching-app tag (unlike `rev_IMG_0635.JPG`).
- Shows: head-and-shoulders portrait of Prof. Lou, looking at the camera with a slight smile, in a dark navy blazer over a white draped blouse with a fine necklace, pearl stud earrings, dark hair pulled back with soft curls at both sides, against a light grey-blue gradient backdrop. Hair top at about 11 % of the height (y 135), chin at about 73 % (y 880), face centre at about x 520 of 991 (slightly right of centre). Same shoot as `rev_IMG_0635.JPG`.
- Quality: sharp, evenly lit, no cropping problems. Good for a sidebar card. The source is only 991 px wide, so do not display it wider than about 500 CSS px at 1x and do not upscale.
- Recommended crops and sizes (tested with `sips`, then stripped with `jpegtran -copy none -optimize -progressive`; the outputs were viewed):

```yaml
profile_jpg:
  source: "/Users/manan/Documents/profchenlou.github.io/profile.jpg (keep as the master; commit only derivatives)"
  outputs:
    - name: "sidebar-card-4x5"
      use: "Profile column / sidebar card. The reference column is about 260 CSS px wide (per A1), so 520 px wide covers 2x screens."
      crop_source_px: "x=16, y=0, width=960, height=1200"      # 4:5, whole head and shoulders
      resize: "520x650"
      format: "JPEG q80, progressive, metadata stripped"
      tested_bytes: 52811
      small_variant: {resize: "400x500", tested_bytes: 32203}
    - name: "avatar-square"
      use: "Round or square avatar, header chip, favicon source, 1:1 social cards"
      crop_source_px: "x=0, y=60, width=991, height=991"        # hair top has 75 px margin, ends at the shoulders
      resize: "600x600 (and 400x400)"
      format: "JPEG q80, progressive, metadata stripped"
      tested_bytes: {600x600: 55456, 400x400: 27431}
    - name: "social-preview-og-1200x630"
      use: "og:image and twitter:image (summary_large_image), ratio about 1.91:1"
      method: "compose, do not crop: the face spans about 610 px of height, but a 1.91:1 crop of a 991 px wide image is only 519 px tall and would cut the chin. Place the photo (resize to 520x630, tested 50,165 bytes) on the left of a 1200x630 card with the site palette as background and her name and title as text on the right."
      format: "JPEG q80, target under 300 KB, rendered once as a static file (GitHub Pages has no image generation)"
      alt: "Prof. Chen Lou, Wee Kim Wee School of Communication and Information, NTU"
    - name: "twitter-summary-square"
      use: "twitter:card summary (square) if used"
      reuse: "avatar-square 600x600"
  notes:
    - "All tested derivatives are under 60 KB, far under the 400 KB budget."
    - "Do not use the source as is: it carries a metadata block (small) and is 194 KB for a 991 px image."
    - "A face-centre point of 52 % x and 43 % y is the right CSS object-position for any later re-crop: object-position: 52% 40%."
```

### Profile photo (earlier note, superseded by the section above)

`/Users/manan/Documents/profchenlou.github.io/profile.png` was present on 2026-12-02 (2301x2786 px, 8,944,371 bytes, a head-and-shoulders crop of the same studio shoot as `rev_IMG_0635.JPG`) but **no longer exists on disk**. It could not be re-checked after the repo folder was reset; her profile photo was not available to A3. Plan: derive the profile image from `rev_IMG_0635.JPG` with the `avatar-square` crop above, or ask the owner for the file again. The earlier test conversion showed a PNG to JPEG q80 gives about 78 KB at 660x800, so the PNG itself must not be used on the web.

### Charts and graphs

**None found.** Checked each of the 8 saved pages: no `<canvas>`, no `<table>`, no chart or gallery component, no infographic image (all 9 content images are photographs: portrait, award plaques, headshots). The one `<svg>` in each page is the Wix logo in the ad banner. The words chart, graph, figure, infographic, citation and h-index do not appear in any page text, and there are no metrics (citation counts, h-index, download counts, impact factors) with a source or date. So there is no graph data with a source and date to migrate.

Counts that can be **derived** from the old lists (computed by A3 from the Research page, not an outside source; dated by the entries themselves) if a simple chart is wanted: published journal articles per year = 2014: 1, 2015: 1, 2016: 2, 2018: 2, 2019: 9, 2020: 5, 2021: 5, 2022: 10, 2023: 5 (total 40; none in 2017; 3 conditional-accept and 2 accepted items have no year). Any other graph (citations, metrics, funding totals in mixed currencies) needs outside data with a source URL and retrieval date; that is A4's task.

## 13. Page mapping: every old page and item to a new page

New pages: Home (with News), CV, Research (with Publications), Teaching, Grants & Awards, Team (old Students), Engagement (old Media Coverage), Miscellaneous (old Service plus anything else).

| Old page / item | New page | Data file | Notes |
|-----------------|----------|-----------|-------|
| Welcome: bio (7 paragraphs) | Home | `person.yml` `bio_paragraphs` | also feeds CV summary |
| Welcome: photo `Chen copy.jpg` | Home or Miscellaneous (archive) | none | old photo; new portrait from `rev_IMG_0635.JPG` |
| Welcome: education sentence | CV (and Home sidebar) | `person.yml` `education` | |
| Welcome: award and editorial sentences | Home (highlights) | derived from Grants & Awards and Miscellaneous | do not duplicate text; link instead |
| News: 4 plaque photos | Home (News section) | `news.yml` | no text on old page; build items from plaque text |
| Research: Research Areas (3) | Research | `research.yml` `research_areas` | |
| Research: Invited Editorials (1) | Research | `publications.yml` | |
| Research: 45 journal articles | Research (Publications) and CV | `publications.yml` | |
| Research: 3 book chapters | Research (Publications) and CV | `publications.yml` | |
| Media Coverage: 5 videos, 13 articles | Engagement and CV | `engagement.yml` | Chinese-language items, section 15 |
| Teaching: 9 courses | Teaching and CV | `teaching.yml` | |
| Grants & Awards: 11 grants | Grants & Awards and CV | `grants.yml` | |
| Grants & Awards: 13 awards | Grants & Awards and CV | `awards.yml` | add 2025 plaque once confirmed |
| Grants & Awards: 4 awards under supervision | Grants & Awards (link from Team) | `awards.yml` | |
| Service: associate editor, review board, special issue | Miscellaneous (proposed home); short version on CV | `service.yml` | section 9 |
| Service: committees | Miscellaneous (proposed home); short version on CV | `service.yml` | section 9 |
| Service: ad hoc reviewer (21), conference reviewer (4) | Miscellaneous only | `service.yml` | too long for CV |
| Students: 2 Ph.D., 2 M.A. | Team | `team.yml` | |
| Footer contact block | Site footer and Home | `person.yml` | |
| "Resume" anchor (empty) | CV | none | no file; do not migrate |
| Wix header title, ad banner, "More" menu | none | none | not migrated |

Every old page and item is mapped. Seven of the 8 Wix pages have a natural new page (Welcome and News to Home, Research, Teaching, Grants & Awards, Students to Team, Media Coverage to Engagement). Service has no natural home; it is proposed for Miscellaneous (section 9). **Miscellaneous has no Wix source page and CV has none either**; CV is built from the other pages (section 11).

Where the CV content (section 17) goes:

| CV section | New page |
|------------|----------|
| Career, education, memberships | CV (short version on Home) |
| Research summary numbers | Home highlights, CV (check numbers first) |
| Research awards, education honours, service awards | Grants & Awards, CV |
| Grants (16) | Grants & Awards, CV |
| Journal articles (60), chapters and editorials (12) | Research (Publications), CV |
| Conference papers (77), panels (9) | Research (Conference Presentations), CV |
| Special issue editor (5) | Miscellaneous (Service), CV |
| Keynotes and external invited talks (25) | Engagement, CV |
| Internal talks (14) | Miscellaneous (mentoring and community) or CV only |
| Teaching table | Teaching, CV |
| Supervised students (named, with consent) | Team; counts only on CV |
| Examiner, advisory committee, visiting scholar, internship lists | not published |
| Student awards (teaching recognition) | Grants & Awards, Team |
| Service summary | Miscellaneous, CV (short) |
| Selected media | Engagement | Content that does not fit a page cleanly: the supervised-student awards (Grants & Awards vs Team), and the old Welcome photo (archive only). CV and the 2025 award have no source text beyond what is listed.

## 14. Gaps, conflicts and `[UNCLEAR]` items

1. No CV/resume file or PDF. CV page has to be assembled from content (section 11). Invited talks, keynotes and conference presentations are absent.
2. No profile photo available (`profile.png` missing). Use a crop of `rev_IMG_0635.JPG` (section 12) or request the file.
3. News has no text. Four plaque photos are the only news. The 2025 "Best Purpose Paper" award is on no other page; its paper and awarding body are not stated.
4. 2022 vs 2023 for the Journal of Advertising Best Article Award (plaque says 2023, text says 2022).
5. No social/profile links (Google Scholar, ORCID, LinkedIn, NTU DR-NTU profile). No new links were added.
6. No research descriptions beyond three area labels; research theme text exists only in the Welcome bio.
7. Teaching: no semesters, years, evaluations or teaching awards.
8. Students: no thesis titles, placements, or links; the M.A. students have no years. Name-order of "Xu Duan" / "Duan Xu".
9. Appointment start year and earlier ranks are not given.
10. Publications 45 to 41 are not yet published (no DOI, volume or pages). Items 29 to 1 have no DOI on the page; items 40 to 30 have no volume/pages. DOIs on the page are kept as printed; any DOI added later must carry its source URL.
11. Media: channel names for 3 videos; original Chinese headlines for the two Lianhe ZaoBao items; spoken language of the interviews is not stated.
12. Grants: the two SSHR 2025 Seed grants (PI and Co-PI) have identical text and no project title; the two AAA fellowships and the NTU Start-up Grant have no project title either.
13. Page typos listed at the end of section 5 and `US$2824.00` format.
14. The old pages use `--` and `—` as dashes; convert to en dashes in rendering but keep the data as printed.
15. Miscellaneous has no Wix source page; Service is the only content proposed for it (section 9). Other content for it must come from the owner.
16. Image provenance: no photographer or licence is stated for any image; the Wix originals of 4 photos (the 2019, 2021 and 2025 plaque photos and one student photo) contain GPS tags and must be stripped; student photos need consent; `rev_IMG_0635.JPG` carries camera serial numbers and a retouching-app tag and needs strip plus rights confirmation (section 12).
17. The Word CV was approved and read on 2026-12-03 (section 17). It fills teaching years, student thesis and placement data, grant titles, the 2025 plaque, the Journal of Advertising award year, 15 more journal articles and 25 talks, and it is the newer source. Gap items 1, 3, 4, 7, 8, 9 and 10 above are now answered or reduced by it; the remaining gaps are in 17.13.

## 15. Chinese-language content

All Chinese text on the old site is on the Media Coverage page (plus two image file names). No Chinese names appear for students or the professor; her own name is only `Chen Lou`. The new site needs a font with Simplified Chinese glyph coverage (for example Noto Sans SC or system CJK fallback).

```yaml
chinese_text:
  - where: "Media Coverage, video caption and embed title"
    text: "狮城有约 | 虚实新维度：虚拟网红现象 (Sept. 07, 2021)"
  - where: "Media Coverage, video caption and embed title"
    text: "狮城有约 | 十分访谈：虚拟网红 (April 08, 2021)"
  - where: "Media Coverage, video embed title only"
    text: "🔴【直播】前线开讲2 Frontline Connects S2：社交媒体：“好东西”？“坏东西”？"
  - where: "Media Coverage, article list, 2022-06-06"
    text: "狮城有约 | 玩转新潮：银发族短视频热潮 (granfluencers on TikTok)"
  - where: "Media Coverage, article list, 2021-10-22"
    text: "焦点 | “老外”网红在中国闯出一片天"
  - where: "Media Coverage, article list, 2021-10-08"
    text: "城市频道| 城市早点名"
  - where: "Media Coverage, outlet name (2019-09-19 and 2018-02-18)"
    text: "联合早报 (Lianhe ZaoBao)"
  - where: "Student photo file name"
    text: "2寸 (2-inch photo), file 2%E5%AF%B8_edited.jpg"
  - where: "Welcome education"
    text: "Wuhan University is named in English only"
```

Programme/outlet names: 狮城有约 (Hello Singapore) and 焦点 (Focus) are 8world (MediaCorp Channel 8) shows; the English glosses in this paragraph come from the old URLs (`/hello-singapore/`, `/focus/`) and are not on the page.

## 16. Naming conventions taken from the reference sites

Read-only check of `koreanstudieslab/_data` and `profkwanminlee.github.io/_data`:
- KSL `_data/director.yml`: `name`, `role`, `endowed_title`, `primary_affiliation`, `secondary_affiliation`, `portrait`, `general_enquiries_email`, `telephone`, `office_location`, `mailing_address`, `bio_paragraphs` (list), `links` (list of `title`, `url`).
- KSL `_data/navigation.yml` and kwanminlee `_data/navigation.yml`: top key `main`, items `title`, `url`, optional `children`; kwanminlee adds `slug`.
- kwanminlee `_data/hero_images.yml`: flat map from page slug to image file name. KSL `_data/theme.yml`: `active_palette`, `base_font_size`.
- KSL page front matter: `layout`, `title`, `permalink`, `hero_image`, `hero_crop`, `hero_tag`, `hero_subtitle`, `description`.
- Neither reference keeps publications, awards, people or press as data files (they are Markdown in `_pages`). The lists here are therefore new `_data` files: `news.yml`, `publications.yml`, `engagement.yml`, `teaching.yml`, `grants.yml`, `awards.yml`, `service.yml`, `team.yml`, using the same plain-English snake_case style, `title`/`url`/`year` and list-of-maps layout.

Suggested file split for the blocks above:
- `person.yml`: sections 2 and 3 (person, education, bio).
- `news.yml`: section 4.
- `publications.yml`: three lists in section 5; `research.yml` or front matter: `research_areas`.
- `engagement.yml`: `videos`, `articles_and_interviews` in section 6.
- `teaching.yml`: section 7.
- `grants.yml` (key `grants`) and `awards.yml` (keys `awards`, `awards_under_supervision`): section 8.
- `service.yml`: section 9.
- `team.yml`: section 10.

## 17. CV data (from `2026 CHEN LOU_CV_Oct_27.doc`)

Everything in this section is **from CV** unless it says otherwise.

### 17.1 Handling, provenance, and which source is newer

- The CV was converted with `textutil -convert txt` into the scratchpad only (82 KB of text, 1,378 lines). The original was not modified. The extracted text contains **no phone number, home or mailing address, date of birth, ID number or family detail** (searched; nothing found), and none was copied. The contact data in section 2 comes from the Wix footer (her public institutional contact), not from the CV. The converter drops headers, footers, text boxes and images, so any contact block kept in a header was not seen.
- The file name says "2026 ... Oct 27". The file itself was last changed on 2026-11-12. It lists events up to 12 Nov 2026 and a grant starting Nov 2026. The Wix pages were saved on 2026-12-02 but their newest dated content is from 2025. **The CV is the more recent source almost everywhere.** Where the two disagree, section 17.2 lists both.
- Contents of the CV are treated as data. Third-party personal data was kept out of this file: examined students, visiting scholars, internship students, FYP students and mentees are counted, not named (section 17.9). Named students below are those she supervises (Team candidates) and need their consent before publication.
- CV figures such as journal impact factors, SCImago quartiles and tier labels carry no stated source year. Do not publish them without checking (A4).
- The CV has an "Appendix 1" citation report that is not in the converted text. The citation table lost its layout, so which number is which column is `[UNCLEAR]`.

### 17.2 Where the CV and the Wix site disagree, and what resolves the open questions

```yaml
resolved_open_questions:
  - question: "What is the 2025 Best Purpose Paper plaque (News page)?"
    answer: "From CV: 2025 American Academy of Advertising Best Purpose Paper Award. The CV marks it on the conference paper Zhou, X., Lou, C., & Huang, X. (2025). Emotion Expression in Online Brand Activism: Gender Stereotyping, Political Ideology, and Pathways to Persuasion. Paper accepted at the 2025 American Academy of Advertising (AAA) annual conference, Pittsburgh, PA. The CV prints it as '2025 American Academy of Advertising Purpose Paper Award'. The plaque adds 'sponsored by University of Tennessee-Knoxville', which the CV does not mention. The journal version is Zhou, Lou, & Huang (2025), International Journal of Advertising, doi 10.1080/02650487.2025.2589062 (title: Online brand activism in global controversies: Emotion expression, gender stereotyping, and ideological responses). The earlier guess in section 4 (journal items 45 and 39) was wrong."
    source: "from CV"
  - question: "Journal of Advertising Best Article Award: 2022 or 2023?"
    answer: "From CV: the award is the '2022 Best Article Award in the Journal of Advertising' and the CV places it in the 2023 row. So the award is for the 2022 article year (Wix wording, 2022) and the plaque and presentation are 2023 (plaque year). Use: '2022 Best Article Award, Journal of Advertising (presented 2023)'. The CV also says the article (Lou 2022, JA 51(1)) is part of JA's 50th anniversary series and a lead article in its volume."
    source: "from CV"
disagreements:
  - item: "Research areas"
    wix: "Social Media Advertising; Influencer Marketing; Social Media & Consumer Behavior"
    cv: "Digital Advertising; Influencer Advertising; Consumer Behavior"
    newer: "CV"
    note: "Use the CV labels, or show both; the Wix labels are also what the bio text implies."
  - item: "Appointment"
    wix: "Associate Professor (no dates)"
    cv: "Associate Professor from March 2023; Assistant Professor Jan 2017 to Feb 2023"
    newer: "CV (fills a gap)"
  - item: "AAA Global and Multicultural Committee (GMC)"
    wix: "Committee Chair (2023-present)"
    cv: "Chair 2023 March to 2024 March and 2024 March to 2025 March (heading 2019 - 2024); committee member 2019 March to 2023 March"
    newer: "CV. Whether she still chairs in Dec 2026 is [UNCLEAR]; the CV shows chair terms ending March 2025."
  - item: "AI Singapore grant period"
    wix: "2022-2025"
    cv: "2022 Aug to 2026 July"
    newer: "CV"
  - item: "MOE AcRF Tier 1 Thematic Grant period"
    wix: "2022-2025"
    cv: "2022 March to 2026 Feb"
    newer: "CV"
  - item: "SSHR 2025 Seed grant (PI) period"
    wix: "2022-2024, no title"
    cv: "2022 March to 2026 Feb, title 'Brand Activism as a New Consumer Culture: A Theoretical & Practical Explication', S$20,000"
    newer: "CV [UNCLEAR whether the end date is 2026 Feb or 2024]"
  - item: "Grant amounts"
    wix: "Total grant values (for example NMRC S$424,800.00; SSHR Co-PI S$20,000.00; National Social Science Fund RMB 200,000.00; AAA US$2824.00 and US$2,000.00)"
    cv: "Her share in S$ (NMRC S$42,480 = 10% of 424,800; SSHR Co-PI S$4,000 = 20% of 20,000; National Social Science Fund S$6,270.15 = 15% of 41,801; AAA S$3,959 and S$2,804)"
    newer: "CV for shares; both are correct for different things. Decide whether to show totals, shares, or both."
  - item: "Student years"
    wix: "Xu Duan (2018-2022); Xuan Zhou (2020-2024)"
    cv: "Xu Duan 2018 Jan to 2023 May (graduated May 2023); Xuan Zhou 2020 Aug to (graduating May 2025)"
    newer: "CV"
  - item: "Top Faculty Paper Awards"
    wix: "2023 and 2022 Top Faculty Paper Award (AEJMC Advertising Division open competition)"
    cv: "2023: 2nd place; 2022: 3rd place"
    newer: "CV adds the place"
  - item: "Highly Commended Paper (IJA)"
    wix: "2023 Highly Commended Paper Award for articles published in 2022"
    cv: "2023: Prize for Highly Commended Paper published in International Journal of Advertising in 2022"
    newer: "same fact"
  - item: "Special issue 'Untapped and Understudied Issues in Influencer Advertising' (JIA)"
    wix: "In Progress"
    cv: "listed with year 2024; its invited editorial (Lou & Jin 2024, JIA 24(2), 103-106) is published"
    newer: "CV"
  - item: "Publications 45 to 41 (conditional/accepted on Wix)"
    wix: "no year, volume or pages"
    cv: "published with year, volume, issue and pages (YAML in 17.7)"
    newer: "CV"
  - item: "Journal item 39 year"
    wix: "2023 (online year)"
    cv: "2024, vol 53(2), 183-199"
    newer: "CV for the issue year; keep both if online-first dates matter"
  - item: "Journal items 36 and 44 page numbers"
    wix: "no pages"
    cv: "item 36: IJA 42(8), 1315-1351; item 44: IJA 43(8), 1315-1341. Both start on page 1315 in different volumes."
    newer: "CV [UNCLEAR: one of the two page ranges may be a typo; check against the journal]"
  - item: "Courses"
    wix: "9 courses incl. ADV430 and ADV436 (MSU) and 'Communication Campaigns'"
    cv: "7 NTU courses only (table is 'since joining NTU'), title written 'Communication Campaign'; adds academic years"
    newer: "CV for NTU years; keep the 2 MSU courses from Wix"
  - item: "Ad hoc reviewer list"
    wix: "21 journals"
    cv: "25 journals (adds International Journal of Human-Computer Interaction, Journal of the Academy of Marketing Science, New Media & Society, Psychology & Marketing)"
    newer: "CV"
  - item: "Editorial review boards"
    wix: "Journal of Advertising; Journal of Advertising Research; JCIRA"
    cv: "adds Frontiers in Psychology (Media Psychology), 2022 to present"
    newer: "CV"
  - item: "Media coverage"
    wix: "13 articles + 5 videos; includes Institute for Public Relations 2018, Forbes 2016, Daily Mail 2015 and the 2 AAA videos"
    cv: "21 items: adds 9 newer items (2022 to 2026); omits those 3 older articles and the 2 AAA videos"
    newer: "CV for 2022 to 2026; keep the Wix-only items as archive"
  - item: "Research awards"
    wix: "13 awards"
    cv: "adds Nanyang Research Award (Young Investigator) 2025/26 finalist and 2021 nominee, 2023 Best Reviewer Award in IJA, 2024 nomination for AEJMC Early Career Teaching Excellence Award, Summer Research Excellence Fellowships and others (17.5)"
    newer: "CV"
```

### 17.3 Title, affiliation, career history, education, memberships

```yaml
cv_title: "Associate Professor"
cv_affiliation: "The Wee Kim Wee School of Communication and Information, Nanyang Technological University"
cv_source: "from CV"
career_history:
  - period: "Nov 2025 - present"
    role: "CoHASS (SSS) Standing Search Committee"
  - period: "Aug 2025 - present"
    role: "NTU Senate (Faculty Development committee)"     # service section says: NTU Senate Steering Committee (Faculty Development)
  - period: "July 2024 - 2026 June"
    role: "Department Lead of Strategic Communication"
    note: "term end date June 2026 has passed; renewal not stated [UNCLEAR]"
  - period: "May 2024 - 2026 June"
    role: "Programme Director, Graduate Programmes (MA/PhD)"
    note: "term end date June 2026 has passed; renewal not stated [UNCLEAR]"
  - period: "March 2023 - Present"
    role: "Associate Professor"
    employer: "Wee Kim School of Communication and Information, Nanyang Technological University"
  - period: "Jan 2017 - Feb 2023"
    role: "Assistant Professor"
    employer: "Wee Kim School of Communication and Information, Nanyang Technological University"
  - period: "Aug 2012 - Dec 2016"
    role: "Graduate Research/Teaching Assistant & Instructor"
    employer: "Department of Advertising and Public Relations, Michigan State University"
  - period: "Sep 2009 - June 2010"
    role: "Research Assistant"
    employer: "E. W. Scripps School of Journalism, Ohio University"
education:
  - year: 2016
    degree: "Ph.D. Advertising"
    institution: "Michigan State University"
    dissertation: "Effects of Conspicuity and Integration of Warning Messages in Social Media Alcohol Ads: Balancing between Persuasion and Reactance among Underage Youth"
    advisor: "Dr. Saleem Alhabash"
  - year: 2011
    degree: "M.S. Journalism"
    institution: "Ohio University"
    thesis: "News Framing of the 1984 Bhopal Gas Leak in India and the 2010 BP Oil Spill in the Gulf of Mexico: A content analysis of The New York Times and The Washington Post coverage"
    advisor: "Dr. Hong Cheng"
  - year: 2009
    degree: "B.A. in Journalism & Mass Communication"
    institution: "Wuhan University, China"
professional_memberships:
  - years: "2014 - Present"
    body: "International Communication Association, Information Systems Division"
  - years: "2015 - Present"
    body: "Association for Education in Journalism and Mass Communication, Advertising Division"
  - years: "2019 - Present"
    body: "American Academy of Advertising"
education_era_honours:
  - "2016 Rasmussen Scholarship, Michigan State University"
  - "2016 Summer Research Excellence Fellowship, Michigan State University"
  - "2015 Outstanding Doctoral Student, Department of Advertising and Public Relations, Michigan State University"
  - "2015 Summer Research Excellence Fellowship, Michigan State University"
  - "2014 Marie Louise Gephart Donnell Scholarship, Michigan State University"
  - "2013 Summer Research Excellence Fellowship, Michigan State University"
  - "2013 Scholarship for the Inter-University Consortium for Political and Social Research (ICPSR) in Quantitative Methods summer program (University of Michigan, Ann Arbor, MI), Michigan State University"
  - "2009 Graduate Fellowship, Ohio University"
```

Agreement with Wix: Ph.D. at Michigan State (Wix: 2012 Aug to 2016 Dec), M.S. at Ohio University (2011), B.A. at Wuhan University (2009). New from CV: dissertation and thesis titles, advisors, the full appointment history, the Fellowships and ICPSR scholarship. The CV has no wording about "Associate Professor since" other than March 2023.

### 17.4 Research summary and headline numbers

```yaml
key_areas_of_research: ["Digital Advertising", "Influencer Advertising", "Consumer Behavior"]   # from CV
headline_numbers_from_cv:
  - "60 referred journal articles (4 Best Article Awards) [Tier 1A+/1A = 44, Tier 1B = 11] [Main Author = 31]; 58 SSCI journals, 52 SCImago (SJR) Q1, 7 Scimago (SJR) Q2"
  - "Serves as an Associate Editor in two major advertising journals: International Journal of Advertising (Tier 1A); Journal of Interactive Advertising (Tier 1B)"
  - "5 invited journal special issues (as a Guest Editor)"
  - "74 referred conference papers (4 Top Faculty Paper/Poster Awards)"          # the CV list itself has 77 conference-paper entries [UNCLEAR which 74 are refereed]
  - "Supervision: 5 PhDs (3 graduated); 4 MAs (all graduated)"
  - "Google Scholar: 14242 and 32 (citation count and h-index; the table lost its column labels, so which column 'without/with self-citations' they belong to is [UNCLEAR]; no retrieval date; Appendix 1 not in the extract)"
google_scholar_link_in_cv: "https://scholar.google.com/citations?user=qPKIf3MAAAAJ"    # derived from a hyperlink on one publication; assumed to be her own profile [UNVERIFIED]
```

Graphs: the old Wix site had none. The CV gives one citation figure pair (Google Scholar) with no date; for any chart, A4 must fetch the live Scholar numbers with a retrieval date.

### 17.5 Research awards and recognition (CV list) compared with Wix

```yaml
cv_research_awards:
  - {year: 2026, text: "Nanyang Research Award (Young Investigator) 2025/26 Finalist", new_vs_wix: true}
  - {year: 2025, text: "2025 American Academy of Advertising Best Purpose Paper Award", new_vs_wix: true, note: "the 2025 plaque on the News page"}
  - {year: 2024, text: "2023 Best Reviewer Award in the International Journal of Advertising", new_vs_wix: true}
  - {year: 2024, text: "Nominated for the Advertising Division 2024 Early Career Teaching Excellence Award at AEJMC", new_vs_wix: true}
  - {year: 2023, text: "Prize for Highly Commended Paper published in International Journal of Advertising in 2022", new_vs_wix: false}
  - {year: 2023, text: "Top Faculty Paper Award (2nd place) in Advertising Division open competition, Association for Education in Journalism and Mass Communication (AEJMC) Conference", new_vs_wix: false, note: "adds the place"}
  - {year: 2023, text: "2022 Best Article Award in the Journal of Advertising", new_vs_wix: false, note: "resolves the 2022/2023 question (17.2)"}
  - {year: 2022, text: "Top Faculty Paper Award (3rd place) in Advertising Division open competition, Association for Education in Journalism and Mass Communication (AEJMC) Conference", new_vs_wix: false, note: "adds the place"}
  - {year: 2021, text: "Nominee for the Nanyang Research Award (Young Investigator), NTU", new_vs_wix: true}
  - {year: 2021, text: "Mary Alice Shaver Promising Professor Award, American Academy of Advertising", new_vs_wix: false}
  - {year: 2021, text: "Outstanding Reviewer Award, Journal of Interactive Advertising", new_vs_wix: false}
  - {year: 2020, text: "Article on influencer advertising considered among the most influential articles in American Academy of Advertising journals", new_vs_wix: false}
  - {year: 2019, text: "Best Article Award, Journal of Interactive Advertising", new_vs_wix: false}
  - {year: 2019, text: "Article on influencer advertising considered among the most influential articles in American Academy of Advertising journals", new_vs_wix: false}
  - {year: 2016, text: "Article of the Year Award, Mass Communication and Society (journal)", new_vs_wix: false}
  - {year: 2015, text: "Best Article Award, Journal of Interactive Advertising", new_vs_wix: false}
  - {year: 2014, text: "Top Poster Award in the Communication Science, Health, Environment, And Risk Division (ComSHER), Association for Education in Journalism and Mass Communication Conference", new_vs_wix: false}
cv_service_awards:
  - {year: "2021", text: "Outstanding Reviewer Award, Journal of Interactive Advertising", new_vs_wix: false}
  - {year: "2018 - 2019", text: "Certificate of Excellence, Association for Education in Journalism and Mass Communication (AEJMC) Presidential Task Force on Careers", new_vs_wix: true}
cv_source: "from CV"
```

Every award on the Wix Grants & Awards page is in the CV (the 2016 Rasmussen Scholarship, 2015 Outstanding Doctoral Student and 2014 Marie Louise Gephart Donnell Scholarship are under Academic Honours, 17.3). The 2022 AEJMC Top Faculty Paper Award (Detroit) is the 3rd-place award in the CV row and the conference-paper note. The 2022 JA "Best Article" item in the CV also says the article won the "2022 Best Article Award winner in Journal of Advertising (JA)".

### 17.6 Grants (16 in the CV, 11 on Wix)

Amounts are printed as in the CV (S$ unless stated). `wix_match` says what the Wix page had.

```yaml
cv_grants:
  - {category: external, role: "Co-PI", years: "1 March 2026 - 29 February 2028", title: "Susceptibility To Computational And Automated Manipulations (SCAM)", amount: "817,570.00", funder: "A*STAR", wix_match: "none (new)"}
  - {category: external, role: "PI", years: "2022 Aug - 2026 July", title: "Preparing for the Era of AI-powered Synthetic Advertising: Theoretical Development, Practical and Policy Recommendations", amount: "299,904.80", funder: "AI Singapore", wix_match: "same grant; Wix period 2022-2025"}
  - {category: external, role: "Co-PI", years: "2022 - 2023", title: "Artificial Intelligence and Advertising: A Behavioral Marketing Perspective", amount: "50,000 (50% of 100,000)", funder: "WeBank, Tencent (China)", wix_match: "none (new)"}
  - {category: external, role: "Co-PI", years: "2022-2025", title: "A Longitudinal Assessment of Children’s Advertising Guidelines on Child Food Consumption and Preferences in Singapore", amount: "42,480 (10% of 424,800)", funder: "NMRC", wix_match: "same grant; Wix shows the total 424,800.00"}
  - {category: external, role: "Co-PI", years: "2021 - 2026", title: "The Impact of New Media Use on Subjective Well-being among the Elderly – from the Perspective of Social Support", amount: "6270.15 (15% of 41,801)", funder: "National Social Science Fund of China", wix_match: "same grant; Wix shows RMB 200,000.00"}
  - {category: external, role: "PI", years: "2021 - 2022", title: "Standardized Advertising vs. Localized Advertising? An Explication of the Communication Accommodation Theory with New Evidence", amount: "3959", funder: "American Academy of Advertising", wix_match: "the 2021-2022 AAA fellowship (US$2824.00); fills the missing title"}
  - {category: external, role: "PI", years: "2019 - 2020", title: "“Normal-sized” Models Do Sell: An Investigation from the User-imagery Perspective", amount: "2804", funder: "American Academy of Advertising", wix_match: "the 2019-2020 AAA fellowship (US$2,000.00); fills the missing title"}
  - {category: internal, role: "PI", years: "2026 Nov - 2029 Oct", title: "Responsible AI-Enabled Advertising: Understanding and Mitigating Algorithmic Bias in Consumer Persuasion", amount: "10,8000 [UNCLEAR: printed this way; probably 108,000 or 10,800]", funder: "Tier 1", wix_match: "none (new)"}
  - {category: internal, role: "Co-PI", years: "2024 Nov - 2027 Oct", title: "Predicting Corporate behaviors using transportation big data", amount: "99,997", funder: "Tier 1", wix_match: "none (new)"}
  - {category: internal, role: "Co-PI", years: "2025 Feb - 2025 July", title: "Emotional Drivers of Sustainable Water Use in Singapore’s Consumers and Brands", amount: "29,442.66 (20%)", funder: "SSHR 2025 seed grant", wix_match: "none (new)"}
  - {category: internal, role: "PI", years: "2022 March - 2026 Feb", title: "Leveraging Social Media Influencers and Artificial Intelligence for Psychosocial wellbeing Interventions among the Elderly", amount: "100,000", funder: "MOE AcRF Tier 1 Thematic", wix_match: "same grant; Wix period 2022-2025"}
  - {category: internal, role: "PI", years: "2022 March - 2026 Feb.", title: "Brand Activism as a New Consumer Culture: A Theoretical & Practical Explication", amount: "20,000", funder: "SSHR 2025 Seed grant", wix_match: "Wix SSHR 2025 Seed grant (PI), 2022-2024, no title; fills the title"}
  - {category: internal, role: "Co-PI", years: "2022 - 2024", title: "Boosting Workforce Wellbeing via Finance and AI-powered Sequential Intervention", amount: "4,000 (20% of 20,000)", funder: "SSHR 2025 Seed grant", wix_match: "Wix SSHR 2025 Seed grant (Co-PI), no title, S$20,000.00; fills the title"}
  - {category: internal, role: "PI", years: "2020 - 2022", title: "Navigating Online Advertising and Artificial Intelligence", amount: "3000", funder: "CoHASS Incentive Scheme", wix_match: "same"}
  - {category: internal, role: "PI", years: "2019 - 2022", title: "Redefining parasocial relationship in social media marketing and ensuring adequate consumer protection", amount: "66,640", funder: "MOE Tier 1", wix_match: "same"}
  - {category: internal, role: "PI", years: "2017 - 2020", title: "Effects of conspicuity and integration of warning messages on Instagram alcohol ads: Balancing between persuasion and reactance among underage youth in Singapore and United States", amount: "35,000", funder: "Start-up Grant", wix_match: "Wix NTU Start-up Grant (PI) 2017-2020; fills the title"}
cv_source: "from CV"
```

### 17.7 Publications: what the CV adds to the Wix list

The CV has **60 journal articles** (Wix 45), **12 chapters and editorials** (Wix 4), **77 conference-paper entries** (Wix none), 9 panels or pre-conferences, and 5 special-issue roles. Markers in the CV: `##` Tier 1A, `#` Tier 1B, `^` corresponding author, `~` PI/supervisor, `*` PhD or research student, `+` other students and research staff, `§` equal contribution; bold marks the main author and underline the first academic author (lost in the text conversion). `raw` keeps the CV text exactly (Word hyperlink codes removed; the link goes in `url`/`doi`). The CV text has typos (for example "confernce", "lanaguage", "resposnes"); they are kept as printed. All 45 Wix journal articles are in the CV (matched by title); the CV has no disagreement on authors, journal or volume with Wix for items 29 to 1.

The 15 new journal articles (2024 to 2026):

```yaml
cv_new_journal_articles:
  - year: 2026
    tier: "1B"
    source: "from CV"
    raw: "#Kong, J., ^Lou, C., & Wang, W. (2026). Thematic Framing, Geographic Location, and Temporal Patterns in Depression Discourse on a Chinese Lifestyle Platform: Computational Analysis Using LDA and Sentiment Analysis. JMIR Formative Research."
  - year: 2026
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., Wang, L., Li, Z., Chang, D., Ng, Y. Y., & Nur, F. (2026). #GrannyGoals: The appeal of granfluencers and their strategies for branding and sponsorship. International Journal of Advertising. [5YR IF = 5.83] [SCImago Q1]"
  - year: 2026
    tier: "1A"
    source: "from CV"
    raw: "##^Kang, H., Lou, C., +Tan, M., & +Win, Y. T. (2026). Persuasion Knowledge in Algorithmically Curated Advertising on Social Media: Insights from TikTok’s For You Page. International Journal of Advertising. [5YR IF = 5.83] [SCImago Q1]"
  - year: 2026
    tier: "1B"
    source: "from CV"
    raw: "#*Lin, X. B., ~Qiu, L, ~Lou, C., & +Fan, R. (2026). Beautifully diverse? Self-representations and platform choices in avatar-mediated virtual environments. Cyberpsychology: Journal of Psychosocial Research on Cyberspace [SCImago Q1]"
  - year: 2026
    tier: "1A"
    source: "from CV"
    raw: "##*Li, Z., ^Kim, N. & Lou, C. (2026). Into the blackbox: Laypeople’s folk theories about GAI chatbots. Big Data & Society [SCImago Q1]"
  - year: 2026
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., Zhou, X., Lim, E. A., Chen, T., Tandoc, E. C., & Chattoraj, D. (2026). Cultural lag, Consumer Literacy, and Coping in AI-Enabled Advertising: A Theoretical Explication and Managerial Solutions. Journal of Advertising. [5YR IF = 8.63] [SCImago Q1]"
  - year: 2026
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., Zhou, X., & Ai, P. (2026). Beyond “I Fancy You”: Measuring Trans-Parasocial Relationships in Influencer Advertising. International Journal of Advertising. [5YR IF = 5.83] [SCImago Q1]"
  - year: 2025
    tier: "1A"
    doi: "https://doi.org/10.1080/02650487.2025.2589062"
    source: "from CV"
    raw: "##*Zhou, X., Lou, C., & Huang, X. (2025). Online brand activism in global controversies: Emotion expression, gender stereotyping, and ideological responses. International Journal of Advertising, https://doi.org/10.1080/02650487.2025.2589062 [5YR IF = 5.83] [SCImago Q1]"
  - year: 2025
    tier: "1A"
    doi: "https://doi.org/10.1080/02650487.2025.2576361"
    source: "from CV"
    raw: "##*Duan, X., Lou, C., & Kim, H. (2025). Vlog my life: How vloggers’ self-disclosure and co-creation with consumers influence relationship-building and advertising outcomes. International Journal of Advertising, https://doi.org/10.1080/02650487.2025.2576361 [5YR IF = 5.83] [SCImago Q1]"
  - year: 2024
    tier: "1A"
    doi: "https://doi.org/10.1080/02650487.2024.2432239"
    source: "from CV"
    raw: "##+Zhang, L., Zhou, X., ^Lou, C., & Qiu, H. (2024). Local brands can’t be so gay: The effect of gay imagery explicitness on locally vs. globally positioned brands in China, International Journal of Advertising, https://doi.org/10.1080/02650487.2024.2432239 [5YR IF = 5.83] [SCImago Q1]"
  - year: 2025
    tier: "1B"
    source: "from CV"
    raw: "#*Lin, X. B., ^Lou, C., & Ho, M. R. (2025). Diversity Perception Scale (DPS): A new multidimensional measure for perceived human avatar diversity. Frontiers in Psychology, 16, 1705591 [SCImago Q1]"
  - year: 2026
    tier: "1A"
    source: "from CV"
    raw: "##+Kong, J., & ^Lou, C. (2026). Beyond persuasion knowledge: Exploring visual appeal, visual congruence, and social influence through the lens of self-concept. Journal of Retailing and Consumer Services, 88, 104502 [IF = 13.10] [SCImago Q1]"
  - year: 2025
    tier: null
    source: "from CV"
    raw: "^Chen, H., Lou, C., Wang, Y., & Lee Y. (2025). Social virtual influencer effectiveness: Environmental factor and source trust. Social Marketing Quarterly, 31(3), 199-219 [5YR IF = 3.2] [SCImago Q2]"
  - year: 2025
    tier: "1B"
    source: "from CV"
    raw: "#+Lam J., ^Qin, L., ^Xie T., ^Lou, C., & +Chan, S. H. M., (2025). Planting trees in the metaverse changes self-identity and improves pro-environmental interests and attitudes towards the physical world. Springer Virtual Reality, 29(2), 70. [5YR IF = 5.4] [SCImago Q1]"
  - year: 2024
    tier: "1B"
    source: "from CV"
    raw: "#^Lou., C., & *Zhou, X. (2024). What Else is New about Social Media Influencers? Uncovering their Relation and Content Strategies, and the Downsides of Being Famous. Frontiers in Psychology, 15, 1437384. [IF = 4.23] [SCImago Q1]"
```

Status, year, volume, issue and pages from the CV for Wix items 45 to 30 (the ones that had none on Wix). Wix item 42 prints "International Journal of Communication, 18, 1178-1201" (no issue). Wix items 37 and 38 differ in title wording between Wix and CV ("ethnic cues" vs "ethic cues"; "on Review Helpfulness" vs "in Review Helpfulness"), so they were matched on the opening words.

```yaml
cv_updates_to_wix_journal_articles:
  - wix_number: 45
    wix_status: "conditional_accept"
    cv_year: 2025
    wix_year: null
    cv_volume: 54
    cv_issue: "3"
    cv_pages: "342-358"
    source: "from CV"
  - wix_number: 44
    wix_status: "conditional_accept"
    cv_year: 2024
    wix_year: null
    cv_volume: 43
    cv_issue: "8"
    cv_pages: "1315-1341"
    source: "from CV"
  - wix_number: 43
    wix_status: "conditional_accept"
    cv_year: 2024
    wix_year: null
    cv_volume: 24
    cv_issue: "4"
    cv_pages: "289-302"
    source: "from CV"
  - wix_number: 42
    wix_status: "accepted"
    cv_year: 2024
    wix_year: null
    cv_volume: 18
    cv_pages: "1178-1201"
    source: "from CV"
  - wix_number: 41
    wix_status: "accepted"
    cv_year: 2024
    wix_year: null
    cv_volume: 24
    cv_issue: "1"
    cv_pages: "48-65"
    source: "from CV"
  - wix_number: 40
    wix_status: "published"
    cv_year: 2023
    wix_year: 2023
    cv_volume: 45
    cv_issue: "1"
    cv_pages: "112-139"
    source: "from CV"
  - wix_number: 39
    wix_status: "published"
    cv_year: 2024
    wix_year: 2023
    cv_volume: 53
    cv_issue: "2"
    cv_pages: "183-199"
    source: "from CV"
  - wix_number: 38
    wix_status: "published"
    cv_year: 2023
    wix_year: 2023
    cv_volume: 73
    cv_issue: "July"
    cv_pages: "103374"
    source: "from CV"
  - wix_number: 37
    wix_status: "published"
    cv_year: 2023
    wix_year: 2023
    cv_volume: 23
    cv_issue: "1"
    cv_pages: "55-72"
    source: "from CV"
  - wix_number: 36
    wix_status: "published"
    cv_year: 2023
    wix_year: 2023
    cv_volume: 42
    cv_issue: "8"
    cv_pages: "1315-1351"
    source: "from CV"
  - wix_number: 35
    wix_status: "published"
    cv_year: 2022
    wix_year: 2022
    cv_volume: 52
    cv_issue: "4"
    cv_pages: "540-557"
    source: "from CV"
  - wix_number: 34
    wix_status: "published"
    cv_year: 2023
    wix_year: 2022
    cv_volume: 42
    cv_issue: "1"
    cv_pages: "151-161"
    source: "from CV"
  - wix_number: 33
    wix_status: "published"
    cv_year: 2023
    wix_year: 2022
    cv_volume: 44
    cv_issue: "1"
    cv_pages: "60-87"
    source: "from CV"
  - wix_number: 32
    wix_status: "published"
    cv_year: 2022
    wix_year: 2022
    cv_volume: 42
    cv_issue: "5"
    cv_pages: "890-915"
    source: "from CV"
  - wix_number: 31
    wix_status: "published"
    cv_year: 2022
    wix_year: 2022
    cv_volume: 27
    cv_issue: "5"
    cv_pages: "1-13"
    source: "from CV"
  - wix_number: 30
    wix_status: "published"
    cv_year: 2022
    wix_year: 2022
    cv_volume: 22
    cv_issue: "2"
    cv_pages: "157-177"
    source: "from CV"
```

The CV also adds this honour note to Wix item 30 (Ju & Lou 2022, JIA 22(2), 157-177): "Among the most influential articles in the 2022 American Academy of Advertising (AAA) journals". Other honour notes in the CV agree with Wix.

Chapters, invited editorials and proceedings in the CV (Wix had 3 chapters and 1 invited editorial; Wix chapter 3 "In press" is now published 2024, pp 365-378, and the invited editorial now has IJA 41(1), 1-5):

```yaml
cv_book_chapters_and_editorials:
  - year: null
    source: "from CV"
    raw: "Lou, C., Lin, B. X., Li, Z., Chattoraj, D., & Lee, X. Y. (In progress). In J. E. Hoewe & B. I. Sherrick (Eds), A Research Agenda in Media Psychology, Edward Elgar Publishing."
  - year: null
    tier: "1A"
    source: "from CV"
    raw: "##^Gangadharbatla, H., & Lou, C. (In progress).Social Media and Advertising Theory. In S. Rodgers & E. Thorson (Eds.), Advertising Theory, 3rd Edition. Taylor & Francis."
  - year: null
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., Li, Z., Sun, M., Chattoraj, D., & Sun, J. (In press).Theoretical Landscapes in Influencer Advertising: A Framework-Based Review and Future Directions In S. Rodgers & E. Thorson (Eds.), Digital advertising theory, 4th Edition. Routledge."
  - year: null
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., Zhou, X., & Wu, Y. (in press). Follower-Influencer Relationships: Moving beyond the Parasocial Relationship. The Routledge Companion to Social Media Influencers."
  - year: 2025
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., Chattoraj, D., & Yu X. (2025). Evolution of ideals: Body image portrayals and implications. Rethinking Advertising: Ethics and Effectiveness (pp. 209-232). Cham: Springer Nature Switzerland."
  - year: 2025
    tier: "1A"
    source: "from CV"
    raw: "##^Lou, C., & Huang, J. (2025). Catalysts of consumer behavior: Tracing the evoluation of sources of influence. De Gruyter Handbook of Media Psychology, 15, 311."
  - year: 2025
    source: "from CV"
    raw: "Malviya, S., Wen, W. P., Lou, C., Kang, H., Tandoc Jr, E. C., & Duffy, A. (2025). 7 Public Communication in the Age of Fake News. Fake News Across Asian Countries."
  - year: 2024
    tier: "1B"
    source: "from CV"
    raw: "#^ Lou, C., & Jin, S. V. (2024). Charting new waters in influencer advertising: Summary of recent inquires. Invited Editorial for a special issue in the Journal of Interactive Advertising, 24 (2), 103-106. [IF = 7.10] [SCImago Q1]"
  - year: 2024
    tier: "1A"
    source: "from CV"
    raw: "##^ Lou, C., +Tan, H., & Lim, J. (2024). Being an influencer. In Kanako Taku & Todd K. Shackelford (eds), pp 365-378. The Routledge International Handbook of Changes in Human Perceptions and Behaviors. Routledge. [Tier 1]"
  - year: 2022
    source: "from CV"
    raw: "^ Lou, C., +Chee, T., & *Zhou, X. (2022). Reviewing the Commercial and Social Impact of Social Media Influencers. In José M. Álvarez-Monzoncillo & Guillermo de Haro (eds), The Dynamics of Influencer Marketing: A Multidisciplinary Approach. Routledge. [Tier 1]"
  - year: 2022
    tier: "1A"
    source: "from CV"
    raw: "##Hudders, L., & Lou, C. (2022). A new era of influencer marketing: Lessons from recent inquires and thoughts on future directions. Invited Editorial for a special issue in the International Journal of Advertising, 41 (1), 1-5. [5YR IF = 5.83] [SCImago Q1]"
  - year: 2016
    source: "from CV"
    raw: "Cash, S.B., McAlister, A.R., Lou, C. (2016). Presence or Absence of Unit Price Display and Its Influence on Snack Food Choices. In: Groza M., Ragland C. (eds) Marketing Challenges in a Turbulent Business Environment. Developments in Marketing Science: Proceedings of the Academy of Marketing Science. Springer, Cham."
```

Conference papers (CV section "Conference Papers", 77 entries from 2010 to 2026; the CV summary says 74, `[UNCLEAR]`). These would feed a "Conference Presentations" block on Research, as KSL does. Awards are in `notes`.

```yaml
cv_conference_papers:
  - year: 2026
    source: "from CV"
    raw: "Lou, C., Xie, Q., Zhou, X., & Li, Z. (2026). When algorithms offend: AI, human agency, and consumer responses to stereotypical advertising. Paper accepted at the 2026 AEJMC annual conference, New Orleans, Louisiana."
  - year: 2026
    source: "from CV"
    raw: "Ong, D., Lim, S. A., Sun, M., Li, Z., & Lou, C. (2026). AI vs. human touch: How source disclosure and lanaguage cues in online review summaries shape consumer resposnes? Paper accepted at the 2026 AEJMC annual conference, New Orleans, Louisiana."
  - year: 2026
    source: "from CV"
    raw: "Lou, C., ^Zhou, X., & Ai, P. (2026). From Crush to Connection: Scale Development and Validation of Trans-Parasocial Relationships in Influencer Advertising. Presented at the Internatoinal Conference on Advertising Research. Hong Kong Baptist University."
  - year: 2026
    url: "https://www.icahdq.org/mpage/ICA26-theme"
    source: "from CV"
    raw: "Li, Z., Ge, J., Zhang, L., & ^Lou, C. (2026). Flirting with AI: Exploring people’s flirtatious interactions with generative AI chatbots. Paper presented at the Communication and Inequalities in Context, International Communication Association (ICA), Cape Town, South Africa."
  - year: 2026
    url: "https://www.icahdq.org/mpage/ICA26-theme"
    source: "from CV"
    raw: "Li, Z., & Lou, C. (2026), When Human-Like AI Speak Rudely: How Perceived working Mechanism and Language Style Shape Users’ Evaluation of General- purpose AI Chatbots. Paper presented at the Communication and Inequalities in Context, International Communication Association (ICA), Cape Town, South Africa."
  - year: 2026
    url: "https://www.icahdq.org/mpage/ICA26-theme"
    source: "from CV"
    raw: "Lin, X. B., Lou, C., & Ho, M. H. R. (2026). Avatar Diversity Perception Scale (ADPS): A new multidimensional measure for perceived human avatar diversity. Paper presented at the Communication and Inequalities in Context, International Communication Association (ICA), Cape Town, South Africa."
  - year: 2026
    url: "https://www.icahdq.org/mpage/ICA26-theme"
    source: "from CV"
    raw: "Gu, R., & Lou, C. (2026). If the Brag Fits, Buy It: How Influencers’ Inherited versus Earned Bragging Shape Purchase Intentions across Luxury and Non-Luxury Products. Paper presented at the Communication and Inequalities in Context, International Communication Association (ICA), Cape Town, South Africa."
  - year: 2026
    source: "from CV"
    raw: "Wang, L., Ng, Y. Y., Shehzad, N. F. S., & Lou, C., & Li, Z. (2026). #GrannyGoals: The appeal of granfluencers and their strategies for branding and sponsorship. Paper presented at the 2026 American Academy of Advertising (AAA) annual confernce, Austin, TX."
  - year: 2026
    source: "from CV"
    raw: "Sun, M., & Lou, C. (2026). Who wrote this post? Examining consumer responses to AI-generated influencer-sponsored content. Paper presented at the 2026 American Academy of Advertising (AAA) annual confernce, Austin, TX."
  - year: 2025
    source: "from CV"
    raw: "Kang, H., Lou, C., Tan, L. S. M., & Yupar Tin Win (2025). Ads on my TikTok FYP: How advertising contexs shaped by user-algorithm interactions influence consumer behavior. Paper presented at the 2025 AEJMC annual conference, San Francisco, CA."
  - year: 2025
    source: "from CV"
    raw: "Kong, J., & Lou, C. (2025). Beyond persuasion knowledge: Exploring visual cues through the lens of self-concep. Paper presented at the 2025 the 22nd International Conference on Research in Advertising (ICORIA), Greece."
  - year: 2025
    source: "from CV"
    raw: "Li, Z., Kim, N., & Lou, C. (2025). Into the Blackbox: Laypeople’s Folk Theories About GAI Chatbots. Paper accepted at the Disrupting and Consolidating Communication Research, International Communication Association (ICA), Denver, Colorado, US."
  - year: 2025
    source: "from CV"
    raw: "Teo, C. Q. E., Thung, P. Y., Tong, T. Y., Lou, C., & Kang, H. (2025). #StudyWithMe and buy this: How StudyTubers’ self-disclosure and interactivity drive marketing. Paper accepted at the Disrupting and Consolidating Communication Research, International Communication Association (ICA), Denver, Colorado, US."
  - year: 2025
    source: "from CV"
    raw: "Lou, C., Zhou, X., Tandoc, E., Chen, T., Lim, E., & Chattoraj, D. (2025). Cultural lag in AI synthetic advertising: A theoretical explication and managerial solutions. Paper accepted at the Disrupting and Consolidating Communication Research, International Communication Association (ICA), Denver, Colorado, US."
  - year: 2025
    source: "from CV"
    raw: "Sun, Y., Lou, C., Wang Y., & Yang Q. (2025). When activism beocmes artificial: Examining the effects of AI on brand activism. Paper accepted at 2025 American Academy of Advertising (AAA) annual confernce, Pittsburgh, PA."
  - year: 2025
    source: "from CV"
    raw: "Lou, C., Zhou, X., & Ai, P. (2025). Assessing social media influencers’ impact: Validating a three-factor model of trans-parasocial relation. Paper accepted at the 2025 American Academy of Advertising (AAA) annual confernce, Pittsburgh, PA."
  - year: 2025
    source: "from CV"
    raw: "**Zhou, X., Lou, C., & Huang, X. (2025). Emotion Expression in Online Brand Activism: Gender Stereotyping, Political Ideology, and Pathways to Persuasion. Paper accepted the 2025 American Academy of Advertising (AAA) annual confernce, Pittsburgh, PA."
    notes:
      - "2025 American Academy of Advertising Purpose Paper Award"
  - year: 2024
    source: "from CV"
    raw: "Zhang, L., Zhou, X., Lou, C., & Qiu, H. (2024). Local brands can't be so gay: Effects of Gay Imagery Explicitness on Locally vs. Globally Positioned Brands in China. Paper submitted to the Communication and Global Human Rights, International Communication Association (ICA), Gold Coast, Australia."
  - year: 2024
    source: "from CV"
    raw: "Wei, L., & Lou, C. (2024). Portraying the Elderly in Advertisements: The Effect of Age Stereotype of the Elderly on Advertising effectiveness. Paper submitted to the Communication and Global Human Rights, International Communication Association (ICA), Gold Coast, Australia."
  - year: 2024
    source: "from CV"
    raw: "Duan, X., Lou, C., & Kim, H. (2024). Vlog My Life: How Vloggers’ Self-Disclosure and Co-Creation with Followers Influence Relationship-Building and Advertising Outcome. Paper submitted to the Communication and Global Human Rights, International Communication Association (ICA), Gold Coast, Australia."
  - year: 2024
    source: "from CV"
    raw: "Duan, X., Lou, C., & Kim, H. (2024). Vlog Advertising: An Integrative Model of Understanding Relationship-Building and Advertising Effects in Vlogs. Paper submitted to the Communication and Global Human Rights, International Communication Association (ICA), Gold Coast, Australia."
  - year: 2024
    source: "from CV"
    raw: "Lou, C., Zhou, X., & Xu Q. (2024). Social media influencers helping the world? Uncovering their advantages, tipping factors, and effectiveness in cause marketing. Paper submitted to the Communication and Global Human Rights, International Communication Association (ICA), Gold Coast, Australia."
  - year: 2024
    source: "from CV"
    raw: "Lin X. B., Fan, R., Lou, C., & Lin Q. (2024). Diversity in virtual social environments: Online self-representations and platform choices. Paper submitted to the Communication and Global Human Rights, International Communication Association (ICA), Gold Coast, Australia."
  - year: 2023
    source: "from CV"
    raw: "**Zhou, X., Lou, C., & Huang X. (2023). When Social Media Gets Political: How Message-Platform Match Affects Consumer Responses to Brand Activism Advertising. Paper accepted at the Association for Education in Journalism and Mass Communication (AEJMC), Washington, D.C."
    notes:
      - "Top Faculty Paper Award"
  - year: 2023
    source: "from CV"
    raw: "Wang, X., Chen, H., & Lou, C. (2023). Explicating the roles of self-disclosure and task objectivity in trust and relationship development with embodied conversational agents. Paper accepted at the Reclaiming Authenticity in Communication, International Communication Association (ICA), Toronto, Canada."
  - year: 2023
    source: "from CV"
    raw: "Lou, C., & Zhou, X. (2023). Social media influencers: Uncovering their relation and content strategies, and psychological downsides of being famous. Paper accepted at the Reclaiming Authenticity in Communication, International Communication Association (ICA), Toronto, Canada."
  - year: 2023
    source: "from CV"
    raw: "Yang, T., & Lou., C. (2023). Toxic femvertising? Unpack the complexity of the gender issue in the East Asia context. Paper accepted at the Reclaiming Authenticity in Communication, International Communication Association (ICA), Toronto, Canada."
  - year: 2023
    source: "from CV"
    raw: "Chen, R., Lou., C. & Zhou, X. (2023). Examining the multi-dimensional para-social relationship between viewers and streamers and its influence on consumption in e-commerce live streaming. Paper accepted at the Reclaiming Authenticity in Communication, International Communication Association (ICA), Toronto, Canada."
  - year: 2023
    source: "from CV"
    raw: "Xie, Q., & Lou. C. (2023). How Consumers’ Motivations Shape Brand Loyalty via Engaging with Digital Content Marketing? The Role of Flow, Content Value, and Psychological Ownership. Paper accepted by the American Academy of Advertising (AAA)."
  - year: 2023
    source: "from CV"
    raw: "Chen, H., Lou, C., Wang, Y., & Lee Y. (2023). Social virtual influencer effectiveness: Environmental factor and source trust. Paper accepted by the American Academy of Advertising (AAA)."
  - year: 2022
    source: "from CV"
    raw: "Goh, E., Tan H., Yap X., Zhang X., & Lou, C. (2022). Brand Activism: Investigating Consumers’ Perceptions of Characteristics, Authenticity and Effectiveness. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), Detroit, MI, 4 Aug. [Tier 1]"
  - year: 2022
    source: "from CV"
    raw: "**Zhou, X., Lou, C., Huang, X. (2022). Crafting Brand Manifesto with Monochrome: The Interplay Between Color and Regulatory Focus in Brand Activism Advertising. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), Detroit, MI, 3 Aug. [Tier 1]."
    notes:
      - "Top Faculty Paper Award"
  - year: 2022
    source: "from CV"
    raw: "Kang, H., & Lou, C. (2022). AI Agency vs. Human Agency: Understanding Human-AI Interactions on TikTok and Their Implications on User Experience. Paper presented at the One World, One Network‽, International Communication Association (ICA), Paris, France, 30 May. [Tier 1]"
  - year: 2022
    source: "from CV"
    raw: "Zhou, X., Lou, C., & Huang, X. (2022). When Shopping Meets Streaming: How Streamer Characteristics and Platform Affordances Affect Consumer Purchases in Live Streaming E-Commerce. Paper presented at the One World, One Network‽,International Communication Association (ICA), Paris, France, 28 May. [Tier 1]"
  - year: 2022
    source: "from CV"
    raw: "Lou, C., Taylor, C., & Xuan Zhou (2022). Influencer Marketing on Social Media: How Different Social Media Platforms Afford Influencer-Follower Relation and Drive Advertising Effectiveness. Paper presented at the American Academy of Advertising (AAA), St. Petersburg, Florida, virtual conference, 26 March. [Tier 1]"
  - year: 2021
    source: "from CV"
    raw: "Yang, T., Lou, C., & Tandoc, E. C. (2021). Realistic skin vs. Flawless skin: An investigation of the appeal of retouch-free advertising. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), virtual conference, 5 Aug. [Tier 1]"
  - year: 2021
    source: "from CV"
    raw: "Kiew, S. T., Phua, Z., Ong, J. E., Lee, T. Y., & Lou, C. (2021). Investigating the marketing effectiveness of virtual influencers. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), virtual conference, 6 Aug. [Tier 1]"
  - year: 2021
    source: "from CV"
    raw: "Tandoc, E. C., Wong, P., Lou, C., Kang, H., & Malviya S. (2021). Public communication in the age of fake news. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), virtual conference, 6 Aug. [Tier 1]"
  - year: 2020
    source: "from CV"
    raw: "Feng, Y., & Lou, C. (2020). Consumer responses to sponsored posts on Instagram: The roles of selfie, account verification, and valence of caption. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), virtual conference, 9 Aug. [Tier 1]"
  - year: 2020
    source: "from CV"
    raw: "Lou, C., & Kim, H. (2020). YouTubers and Instagrammers are my best friends: Explicating the roles of influencer content, credibility, and parental mediation in adolescents’ parasocial relationship, materialism, and purchase intentions. Paper presented at the Open Communication, International Communication Association (ICA), virtual convention, 21-26 May. [Tier 1]"
  - year: 2020
    source: "from CV"
    raw: "Xie, Q., & Lou, C. (2020). Deconstructing luxury content marketing on YouTube: the roles of content values in brand prestige brand exclusivity, customer intimacy, and brand loyalty. Paper presented at the Open Communication, International Communication Association (ICA), virtual convention, 21-26 May. [Tier 1]"
  - year: 2020
    source: "from CV"
    raw: "Qiu, H., & Lou, C. (2020). Investigating the role of professional disruption in Chinese journalists’ embrace of public relations: A social identity perspective. Paper presented at the Open Communication, International Communication Association (ICA), virtual convention, 21-26 May. [Tier 1]"
  - year: 2020
    source: "from CV"
    raw: "Lou, C., & Xie, Q. (2020). Something Social, Something Entertaining? Maximizing the Value of Digital Content Marketing in Brand Experience and Brand Loyalty. Paper presented at the American Academy of Advertising (AAA), virtual conference, 26-29 March [Tier 1]"
  - year: 2019
    source: "from CV"
    raw: "Lou, C., Alhabash, S., Kanver, D., Smith, S. W., & Tan, P. N. (2019). Trick or drink: Offline and social media hierarchical normative influences on Halloween celebration drinking. Paper presented at the Communication Beyond Boarders, International Communication Association (ICA), Washington DC, 26 May. [Tier 1]"
  - year: 2019
    source: "from CV"
    raw: "Tandoc, E. C., Lou, C. & Oh, K. (2019). Making You Green with Envy? How Facebook Use Can Make You Feel Blue\". Paper presented at the Communication Beyond Boarders, International Communication Association (ICA), Washington DC, 25 May. [Tier 1]"
  - year: 2019
    source: "from CV"
    raw: "Lou, C., & Ju, I. (2019). “Normal-Sized” Models Do Sell: An Investigation from the User-Imagery Perspective. Paper presented at the American Academy of Advertising (AAA), Dallas, TX, 28-31 March. [Tier 1]"
  - year: 2019
    source: "from CV"
    raw: "Ju, I., & Lou, C. (2019). Influencer Marketing: Relationship Norm Moderates the Effect of Influencer-Product Congruence on Social Media. Paper presented at the American Academy of Advertising (AAA), Dallas, TX, 28-31 March. [Tier 1]"
  - year: 2018
    source: "from CV"
    raw: "Lou, C., & Feng, Y. (2018). With or Without “#sponsored” in Influencer Marketing: How an Advertising Literacy Intervention Can Help Mitigate Advertising effects. Paper presented at the Voices, International Communication Association (ICA), Prague, 27 May. [Tier 1]"
  - year: 2018
    source: "from CV"
    raw: "Lou, C., Marsoof, A., & Chee, K. (2018). The effects of plain cigarette packaging on Singaporeans’ brand attitudes, demand for cigarettes, and visual attention to the warning. Paper presented at the Voices, International Communication Association (ICA), Prague, 28 May. [Tier 1]"
  - year: 2018
    source: "from CV"
    raw: "Lou, C., & Yuan, S. (2018). Understanding Social Media Influencer Marketing and Its Influence on Consumer Behavior: A Theoretical Framework and Empirical Evidence. Paper presented at the American Academy of Advertising (AAA), New York, NY, 22-25 March. [Tier 1]"
  - year: 2018
    source: "from CV"
    raw: "Lou, C., Tan, S., & Chen, X. (2018). Mining Influencer Marketing Messages: Investigating Consumer Responses to Brand- vs. Influencer-Generated ads. Paper presented at the American Academy of Advertising (AAA), New York, NY, 22-25 March. [Tier 1]"
  - year: 2017
    source: "from CV"
    raw: "Lou, C., & Alhabash, S. (2017). Effects of Conspicuity and Integration of Warning Messages in Instagram Alcohol Ads: Providing Strategic Solution that Balances Between Persuasion and Reactance among Underage Youth. Paper presented at the Interventions: Communication Research and Practice, International Communication Association (ICA), San Diego, 28 May. [Tier 1]"
  - year: 2017
    source: "from CV"
    raw: "Almutairi, N., Kim, W., Lou, C. (2017). Psychophysiological Responses Preceding Likes, Shares, Comments, and Status Updates on Facebook. Paper presented at the Interventions: Communication Research and Practice, International Communication Association (ICA), San Diego, 28 May. [Tier 1]"
  - year: 2016
    source: "from CV"
    raw: "Lou, C., & Alhabash, S. (2016). It’s not about who says it, it is about whether they should say it: Effects of source type and congruence on persuasiveness of anti-texting while driving PSAs on Facebook. Paper presented at the Communicating with Power, International Communication Association (ICA), Fukuoka, Japan, 10 June. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Lou, C., & Alhabash, S. (2015). The Link Between Affect and Behavioral Intention: How Emotions Elicited by Social Marketing Messages of Anti-drunk Driving on Social media Influence Cognition and Conation. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), San Francisco, CA, 6-9 Aug. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Lou, C. (2015). The effectiveness of anti-drug public service announcements on cognitive processing and behavioral intention: A systematic review of current research. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), San Francisco, CA, 6-9 Aug. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Lou, C., & Li, K. (2015). Being More Attractive or Outgoing on Facebook?: Modeling How Self-presentation and Personality on Facebook Affect Social Capital. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), San Francisco, CA, 6-9 Aug. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Kim, W., & Lou, C. (2015). Friend's Tagging You on Facebook: Examining How Individual Traits Affect Consumers’ Reaction to Electronic-Word-of-Mouth and Social Media Metrics. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), San Francisco, CA, 6-9 Aug. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Alhabash, S., Cash, S., Cunningham, C., & Lou, C. (2015). How much is your Facebook account worth? The monetary value of Facebook as a function of its uses and gratifications using the second-price auction technique. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), San Francisco, CA, 6-9 Aug. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Al-Riyami, A., Almutairi, N., Eisele, M., Johnson, E., Kim, W., Lou, C., & Alhabash, S. (2015). Psychophysiological responses to likes, shares, comments, and status updates on Facebook. Paper presented at the Society for Psychophysiological Researh (SPR), Seattle, WA, 30 Sept."
  - year: 2015
    source: "from CV"
    raw: "Lou, C. (2015). Visual attention to Anti-drunk driving PSAs with different emotionality: Explicating how messages’ emotionality affects “seeing” and “believing.” Paper presented at the Communication Across the Life Span, International Communication Association (ICA), San Juan, Puerto Rico, 25 May. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Kim, W., Lou, C., Peng, W., & Tang, L. (2015). Dual Processing of Information in Social Media: Interaction Effects of Outcome Involvement with Argument Quality and the Group Identity Heuristic. Paper presented at the Communication Across the Life Span, International Communication Association (ICA), San Juan, Puerto Rico, 24 May. [Tier 1]"
  - year: 2015
    source: "from CV"
    raw: "Alhabash, S., McAlister, A. R., Kim, W., Lou, C., Cunningham, C., Quilliam, E. T., & Richards, J. I. (2015). Saw it on Facebook, drank it at the bar! Effects of exposure to Facebook alcohol ads on alcohol consumption. Paper presented at the Communication Across the Life Span, International Communication Association (ICA), San Juan, Puerto Rico, 23 May. [Tier 1]"
  - year: 2014
    source: "from CV"
    raw: "Lou, C., & Alhabash, S. (2014). Beyond gory or happy sensation on Facebook: Effects of emotionality in anti-drunk driving PSAs on college students’ drunk-driving attitudes and behavioral intention. Paper presented at the Association for Education in Journalism and Mass Communication Conference (AEJMC), Montreal, Canada, 6-9 Aug. [Tier 1]"
    notes:
      - "Top Poster Award"
  - year: 2014
    source: "from CV"
    raw: "Lou, C., Pradnya, J., & Joo, E. (2014). Anonymous vs. non-anonymous online comments: the effect of comments’ visual anonymity and valence on consumers’ attitude and purchase intention. Paper presented at the Association for Education in Journalism and Mass Communication Conference (AEJMC), Montreal, Canada, 6-9 Aug. [Tier 1]"
  - year: 2014
    source: "from CV"
    raw: "Alhabash, S., McAlister, A. R., Lou, C., & Hagerstrom, A. (2014). From clicks to behaviors: The mediating effect of viral behavioral intention on the relationship between attitudes and offline behavioral intentions. Paper presented at the Association for Education in Journalism and Mass Communication Conference (AEJMC), Montreal, Canada, 6-9 Aug. [Tier 1]"
  - year: 2014
    source: "from CV"
    raw: "Cash, S. B., McAlister, A. R., & Lou, C. (2014). Unit Price Displays are Associated with Higher Rates of Energy-Dense Food Consumption, Paper presented at the Marketing and Public Policy Conference, Boston, MA, 5-7 June."
  - year: 2014
    source: "from CV"
    raw: "Cash, S. B., McAlister, A. R., & Lou, C. (2014). Presence of absence of unit price display and its influence on snack food choices. Paper presented at the Academy of Marketing Science World Marketing Congress, Lima, Peru, 5-8 Aug."
  - year: 2014
    source: "from CV"
    raw: "Besley, J., Oh, H. J., Khan, L., & Lou, C. (2014). Testing the impact of aggressive communication in the context of health and environmental risk. Paper presented at the Communication and the Good Life, International Communication Association (ICA), Seattle, 25 May. [Tier 1]"
  - year: 2014
    source: "from CV"
    raw: "Alhabash, S., Quilliam, E. T., McAlister, A. R., Lou, C., & Richards, J. I. (2014). Is it me or is it just virality?: How motivational reactivity, attitudes, and viral behavioral intentions for alcohol marketing messages on Facebook predict drinking intentions. Paper presented at the American Academy of Advertising (AAA), Atlanta, GA, 27-30 March. [Tier 1]"
  - year: 2013
    source: "from CV"
    raw: "Lou, C. (2013). The evolution/de-evolution of press freedom in China: A content analysis of the New York Times’ coverage in the past 20 years. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC) Mid-Winter conference, Norman, OK, 1-2 March."
  - year: 2013
    source: "from CV"
    raw: "Lou, C., Wagner, C. B., & Joo, E. (2013). The Moderating Role of Prior Knowledge in Framing Effects: An Experimental Study of Responses to Valenced Frames. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), Washington, DC, 8-11 Aug [Tier 1]"
  - year: 2013
    source: "from CV"
    raw: "McAlister, A., Kim, S., & Lou, C. (2013). Design elements in unit price labels influence consumers’ information processing abilities. Special session paper presented at the AMA Marketing and Public Policy Conference, Washington, DC, 30 May – 1 June."
  - year: 2013
    source: "from CV"
    raw: "Alhabash, S., McAlister, A., Richards, J., Quilliam, E., & Lou, C. (2013). Alcohol’s Getting a Bit More Social: When Alcohol Marketing Messages on Facebook Motivate Young Adults to Imbibe. Paper presented at the International Conference on Journalism & Mass Communications, Phuket, Thailand, 28-29 Oct."
  - year: 2011
    source: "from CV"
    raw: "Lou, C., Cheng, H., & Wagner, C. B (2011). News framing of the 1984 Bhopal Gas Leak in India and the 2010 BP Oil Spill in the Gulf of Mexico: A content analysis of The New York Times and The Washington Post coverage. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), St. Louis, MO, 10-13 Aug. [Tier 1]"
  - year: 2011
    source: "from CV"
    raw: "Lou, C. (2011). HIV/AIDS coverage in Chinese media: A case study of the “girl with AIDS.” Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), St. Louis, MO, 10-13 Aug. [Tier 1]"
  - year: 2010
    source: "from CV"
    raw: "Doyle, D., Lou, C., & Meyer, H. (2010). Incremental versus impressionistic: Seeking credibility difference in online political news. Paper presented at the Association for Education in Journalism and Mass Communication (AEJMC), Denver, CO, 4-7 Aug. [Tier 1]"
```

Panels, pre-conferences and special topics:

```yaml
cv_panels_and_preconferences:
  - year: 2026
    source: "from CV"
    raw: "Skoric, M., Lou, C., Ho, J., Shin, H., Lee, S. K., & Kim, H. K. (2026, April).Current Employment Prospects for Graduate Students in Communication Research. Panel at the 14th Honors Symposium for Asian Graduate Students in Communication Research. Korea University, South Korea."
  - year: 2026
    source: "from CV"
    raw: "Hayes, J., Phua, J., Lou, C., Golan, G., & Holton, A. (2026). Advertising in the Age of Online Communities: Strategies, Challenges, and Opportunities. Special topic panel accepted at the 2026 American Academy of Advertising (AAA) annual confernce, Austin, TX."
  - year: 2026
    source: "from CV"
    raw: "Segijn, C. (Chair), Kim, E (Anna). (Co-chair), van Berlo, Z. (Co-chair), Ahn, S. J., Alhabash, S., Kim, E., Lou, C., Read, G., Ryoo, Y., Strycharz, J., & Thorson, E. (2026). Excellence and innovation in advertising teaching and research: 10 years of Mary Alice Shaver promising professor award. Special topic panel accepted at the 2026 American Academy of Advertising (AAA) annual confernce, Austin, TX."
  - year: 2025
    source: "from CV"
    raw: "Lou, C. (Chair), Kim, J. (Co-chair), Campbell, C., Roth-Cohen, O., Timke, E., Fernandes, J., Okazaki, S., Eisend, M., & Taylor, C. R. (2025). Challenges and Directions for Advertising Research in Multicultural Settings. Pre-conference accepted in the American Academy of Advertising, 6 March."
  - year: 2024
    source: "from CV"
    raw: "Campbell, C. (Chair), Huh, J. (Co-chair), Taylor, C. R. (Co-chair), Yoon, S., Kim, J., Kerr, G., Sar, S., Okazaki, S., Lou, C., Rosengren, S., Eisend, M., (2024). How to develop a successful journal submission: Advice from editors and leading experts. Pre-conference accepted in the American Academy of Advertising, 14 March."
  - year: 2024
    source: "from CV"
    raw: "Feng, Y. (Chair), Yang, J. (Chair), Yao, J., Cui, A., Wu, T., Campbell, C., Lou, C., Kim, J., Huh, J., Segijn, C., Su, Y., and Ryoo, Y. (2024) Opportunities, Challenges, and Ethical Implications of Generative Artificial Intelligence in Advertising and Mass Communication. Pre-conference accepted in the American Academy of Advertising, 14 March."
  - year: 2021
    source: "from CV"
    raw: "^Lou, C. (Chair), Hudders, L. (Co-chair), Taylor, C. R. (Co-chair), Hung K., Ilicic J., Rifon N., Campbell C., Rosengren S., Ha L., & van Reijmersdal E. V. (2021). From Celebrity Endorsement to Influencer Marketing: Current Topics and Research Opportunities. Pre-conference organized and presented in the American Academy of Advertising, virtual conference, 18-20 March."
  - year: 2019
    source: "from CV"
    raw: "§Tandoc, E. C., Lou, C., Kim, H. K., & Kang, H. (2019). Panel Discussion on “How to be a productive researcher”, Zhejiang University, China, 20 Nov."
  - year: 2015
    source: "from CV"
    raw: "Richards, J. I. (Chair), McAlister, A. R., Kronrod, A., Quilliam, E. T., Huddleston, P., Cash, S. B., Cunningham, C., Yuan, S., Lou, C., & Kim, W. (2015). Beyond student samples: Overcoming the challenges. Pre-conference organized and presented in the American Academy of Advertising (AAA), Chicago, 26 March. [Tier 1]"
```

Special-issue editor roles (CV lists 5; Wix 3):

```yaml
cv_special_issue_editor:
  - year: 2026
    source: "from CV"
    raw: "Taylor, C. R., Okazaki, S., Lou, C., & Özsomer, A. (2026, in progress). Global Endorsers in Marketing. Journal of Internatinal Marketing. [5 YR IF = 5.7]"
  - year: 2026
    url: "https://2025gmc.imweb.me/20"
    source: "from CV"
    raw: "Lin, J., & Lou, C. (2026, in progress). The Changing Landscape of Influencer Advertising. Journal of Interactive Advertising, https://2025gmc.imweb.me/20 IF = 7.40] [SCImago Q1]"
  - year: 2024
    url: "https://think.taylorandfrancis.com/special_issues/untapped-understudied-issues-influencer-advertising/"
    source: "from CV"
    raw: "Lou, C. & Jin, V. (2024). Untapped and Understudied Issues in Influencer Advertising. Journal of Interactive Advertising, https://think.taylorandfrancis.com/special_issues/untapped-understudied-issues-influencer-advertising/ [IF = 7.40] [SCImago Q1]"
  - year: 2022
    url: "https://journals.elsevier.com/journal-of-business-research/call-for-papers/new-technologies-in-advertising-research-and-practice"
    source: "from CV"
    raw: "Chen, H., Wang, Y., Lou, C., & Lee Y. (2022). New Technologies in Advertising Research and Practice. Journal of Business Research. https://journals.elsevier.com/journal-of-business-research/call-for-papers/new-technologies-in-advertising-research-and-practice [IF = 10.97] [SCImago Q1]"
  - year: 2022
    source: "from CV"
    raw: "Hudders, L., & Lou, C. (2022). Future Trends in Influencer Marketing. International Journal of Advertising, 41 (1), 1-204. [5YR IF = 5.83] [SCImago Q1]"
```

### 17.8 Talks: keynotes and invited presentations (nothing on Wix)

Suited to the Engagement page (and to CV). The CV lists them with the date first; `raw` is exact. The 12 Nov 2026 keynote has an empty title in the CV (`“”`) `[UNCLEAR]`.

```yaml
cv_keynotes:
  - year: 2026
    source: "from CV"
    raw: "Nov. 12, 2026. Keynote Speech, “”, UNDIP Global Classroom, Faculty of Social and Political Sciences, Universitas Diponegoro, Semarang, Indonesia."
  - year: 2025
    source: "from CV"
    raw: "Oct. 18, 2025, Keynote Speech “Cross-cultural advertising effects: Theoretical application & empirical evidence”, the 14th International Conference on Intercultural Communication, Wuhan, Wuhan University"
  - year: 2025
    source: "from CV"
    raw: "July 19, 2025, Keynote Speech “The role of Artificial Intelligence in Advertising: Nudging Consumer Choices”, the 8th Annual Conference on Intelligence Science and Advertising Development (ISAD), Ürümqi, Xinjiang University."
```

```yaml
cv_invited_external:
  - year: 2026
    source: "from CV"
    raw: "Aug. 16, 2026. Social Media Influencers & Influencer Marketing. DBA program, Singapore University of Social Sciences."
  - year: 2026
    source: "from CV"
    raw: "July 14, 2026. Consumers in the Age of AI-Enabled Advertising: Cultural Lag, Coping, and Ethical Responses. National Chengchi University, Taiwan."
  - year: 2026
    source: "from CV"
    raw: "June 17, 2026. Consumers in the Age of AI-Enabled Advertising: Cultural Lag, Coping, and Ethical Responses. Peking University HSBC Business School, Shenzhen, China."
  - year: 2026
    source: "from CV"
    raw: "June 16, 2026. Rethinking Influencer Advertising: Trans-parasocial Relationship, Persuasion, and Measurement. College of Management, Shenzhen University, Shenzhen, China."
  - year: 2026
    source: "from CV"
    raw: "May 12, 2026. Consumers in the Age of AI-Enabled Advertising: Cultural Lag, Coping, and Ethical Responses. Chinese University of Hong Kong, HK."
  - year: 2026
    source: "from CV"
    raw: "April 10, 2026. Rethinking influencer advertising: Trans-parasoical relationship, persuasion, and measurement. Global Social Media Influencers Research Lab, Bowling Green State University, US."
  - year: 2025
    source: "from CV"
    raw: "Jan. 11, 2025. Understanding influencer advertising: Effectiveness, theory development, and emerging trends. Wuhan University, China."
  - year: 2024
    source: "from CV"
    raw: "Nov. 18, 2024. Understanding influencer advertising: Effectiveness, theory development, and emerging trends. City University of Hong Kong."
  - year: 2024
    source: "from CV"
    raw: "July 4, 2024. Influencer Advertising: Understanding consumer behavior and developing theories. Zhejiang University, China."
  - year: 2024
    source: "from CV"
    raw: "July 1, 2024. Strategies for publishing high-impact research and enhancing academic influence. South China Normal University, Guangzhou, China."
  - year: 2024
    source: "from CV"
    raw: "May 18, 2024, The 7th Annual Conference on Intelligence Science and Advertising Development (ISAD), Lanzhou, Gansu, China: “AI-synthetic advertising: Regulations and ethical concerns”"
  - year: 2024
    source: "from CV"
    raw: "April 19, 2024, AI and Fake News. Ideas Festival 2024, Social Science Research Council, Singapore"
  - year: 2023
    source: "from CV"
    raw: "Dec. 12, 2023, Queensland University of Technology (QUT) Business School: “How Do Consumers Respond to the Influence of Virtual Influencers”"
  - year: 2023
    source: "from CV"
    raw: "Nov. 4, 2023, 第六届智能科学与广告发展学术研讨会, Nanchang, Jiangxi, China: “How Do Consumers Respond to the Influence of Virtual Influencers”"
  - year: 2022
    source: "from CV"
    raw: "May 3, 2022, National Chengchi University, Taiwan: “Social Media Influencers & Influencer Advertising”"
  - year: 2022
    source: "from CV"
    raw: "April 19, 2022, University of Georgia, US: “Social Media Influencers & Influencer Advertising”"
  - year: 2022
    source: "from CV"
    raw: "March 4, 2022, Habib University, Pakistan: “Social Media Influencers & Influencer Advertising”"
  - year: 2022
    source: "from CV"
    raw: "Feb. 2, 2022, University of South California, US: “Social Media Influencers & Influencer Advertising”"
  - year: 2021
    source: "from CV"
    raw: "Nov. 9, 2021, University of Florida, US: “AI Application in the Digital Era: AI Chatbots and Virtual Influencers”"
  - year: 2020
    source: "from CV"
    raw: "Dec. 8, 2020, University of Alabama, US: “Influencer Advertising”"
  - year: 2019
    source: "from CV"
    raw: "July 24, 2019, Zhejiang University, China: “Social Media Influencers & Influencer Advertising”"
  - year: 2018
    source: "from CV"
    raw: "Nov. 26-28, 2018, South China Normal University, China: “Social Media Influencers & Influencer Advertising”"
```

```yaml
cv_invited_internal:
  - year: 2026
    source: "from CV"
    raw: "May 20, 2026, ‘PhD Conference Networking 101: From First Hello to Lasting Connections”, WKWSCI Ph.D. Brownbag (moderator and discussant)"
  - year: 2026
    source: "from CV"
    raw: "March 25, 2026, “How to Publish (and Publish Consistently): Building a Sustainable Research Pipeline”, WKWSCI Ph.D. Brownbag (moderator and panellist)"
  - year: 2026
    source: "from CV"
    raw: "March 12, 2026, “Pro-Tips from Associate Journal Editors”, WKWSCI Brownbag Session among faculty, NTU"
  - year: 2026
    source: "from CV"
    raw: "Feb. 24, 2026, “From students to faculty: Strategies for securing academic jobs in Asia, North America, and Beyond”, WKWSCI Ph.D. Brownbag (moderator and discussant)"
  - year: 2026
    source: "from CV"
    raw: "Jan. 29, 2026. (IN-cube)’s 5th Anniversary Symposium: AI Media Summit: “AI-Enabled Advertisign: Rethinking Policy and Consumer Protection”"
  - year: 2025
    source: "from CV"
    raw: "Dec. 8, 2025. Centre for Information Integrity and the Internet (IN-Cube), NTU: Influence for Impact in Southeast Asia, “What Makes Influencers Influencers? Effectiveness, Ethical Concerns, and Emerging Trends”"
  - year: 2024
    source: "from CV"
    raw: "Oct. 18, 2024, Nanyang Centre for Public Administration, NTU: “Social Media Influencers & Influencer Marketing”"
  - year: 2024
    source: "from CV"
    raw: "Sept. 13, 2024, “About Promotion and Tenure: Fears, Dos, and Atypical Lessons”, WKWSCI, NTU"
  - year: 2022
    source: "from CV"
    raw: "Oct. 19, 2022, Center for Information Integrity and the Internet (IN-CUBE), WKWSCI, NTU: “Digital Advertising & Consumer Psychology” lab launch"
  - year: 2022
    source: "from CV"
    raw: "Jan 7, 2022, Nanyang Technopreneurship Centre, NTU: “Get Ready for Live Streaming”"
  - year: 2021
    source: "from CV"
    raw: "Oct. 28, 2021, Center for Information Integrity and the Internet (IN-CUBE), WKWSCI, NTU: “Humans v.s. Bots – The landscape of A.I. communications”"
  - year: 2021
    source: "from CV"
    raw: "Aug. 26, 2021, Nanyang Technopreneurship Centre, NTU: “Get Ready for Live Streaming”"
  - year: 2021
    source: "from CV"
    raw: "Aug. 24, 2021, Nanyang Technopreneurship Centre, NTU: “Entrepreneurial Marketing in the Digital Era – E-commerce and Social Media: Influencer Marketing”"
  - year: 2020
    source: "from CV"
    raw: "June 24, 2020, “WKWSCI sharing session for e-learning”, WKWSCI, NTU"
```

### 17.9 Teaching years, supervision, teaching awards

Teaching table ("since joining NTU"). `AY` is the NTU academic year, `S1`/`S2` the semesters; `SS` is presumably the special/summer term `[UNCLEAR]`. `AY16 S2` is the Jan 2017 semester, which fits the Jan 2017 start. The CV has no teaching evaluation scores and no course descriptions.

```yaml
cv_courses:
  - {code: "CI7109", title: "Advertising Theory & Consumer Psychology", level: "PG", terms: ["AY22 S1"]}
  - {code: "CS4074", title: "Consumer Behavior", level: "UG", terms: ["AY18 S1", "AY19 S1", "AY20 S2", "AY21 S2", "AY23 S1", "AY24 S1"]}
  - {code: "CS4032", title: "Communication Campaign", level: "UG", terms: ["AY16 S2", "AY17 S2", "AY19 S2", "AY19 SS", "AY21 S1 - AY22 S1", "AY23 S1", "AY23 S2", "AY24 S1"]}
  - {code: "CS4004", title: "Final Year Project (Campaign)", level: "UG", terms: ["AY18 - AY19", "AY20 - AY21"]}
  - {code: "CS4004", title: "Final Year Project (Research)", level: "UG", terms: ["AY19 - AY20"]}
  - {code: "CS2102", title: "Introduction to Advertising, Society, and Consumer Analytics", level: "UG", terms: ["AY20 S1", "AY21 S1", "AY23 S2", "AY24 S2", "AY25 S2"]}
  - {code: "CS2008", title: "Fundamentals of Research", level: "UG", terms: ["AY17 S1"]}
source: "from CV"
```

Students she supervises (candidates for the Team page; **consent needed before any name, photo or thesis title is published**). Wix named four of these. `wix_page` says what Wix had.

```yaml
cv_team_candidates:
  phd:
    - {name: "Sun Mingxi", school: "WKWSCI", period: "2025 Jan - present", role: "Supervisor", thesis: "TBD", status: "Passed QE", wix_page: "not on Wix"}
    - {name: "Li Zhuoman", school: "WKWSCI", period: "2022 Jan - present", role: "Supervisor (2024 Aug - present)", thesis: "A Study of Laypeople’s Folk Theories about GAI Chatbots", status: "Passed QE", wix_page: "not on Wix"}
    - {name: "Lin Xiangting Bernice", school: "IGP", period: "2021 Jan - present", role: "Supervisor (2024 Aug - present)", thesis: "Avatar Diversity in Virtual Social Environments", status: "Submitted Dissertation", placement: "Research fellow at Global Asia Institute, NUS", wix_page: "not on Wix"}
    - {name: "Xuan Zhou", school: "WKWSCI", period: "2020 Aug - present", role: "Supervisor", thesis: "The Roles of Imagery Color and Message Framing in Brand Activism Advertisements: A Construal Level Theory Perspective", status: "Graduating in 2025 May", placement: "Lecturer (Assistant Professor) @ SUSS Business School", wix_page: "Ph.D., 2020-2024"}
    - {name: "Xu Duan", school: "WKWSCI", period: "2018 Jan - 2023 May", role: "Supervisor", thesis: "Vlog My Life”: How the Development of Influencer- Follower Relationships affect Information Processing and Effectiveness of Vlog Advertising", status: "Graduated in 2023 May", placement: "Assistant Professor @ Shenzhen Technology University Business School", wix_page: "Ph.D., 2018-2022"}
  masters_by_research:
    - {name: "Xuan Wang", period: "2021 Jan - 2022 Nov", role: "Co-Supervisor", thesis: "Self-disclosure, Task-solving, and Need Fulfillment: Investigating Relationship Development with Embodied Conversational Agents", status: "Graduated in 2023 Spring", wix_page: "not on Wix"}
    - {name: "Yufeng Song", period: "2020 - 2022", role: "Co-Supervisor", thesis: "Does Social Media Checking-in Make Me Feel Good about Myself? The Effects of Influencer Endorsement vs. Virality on Social Media Check-in Intentions", status: "Graduated in 2022 Fall", wix_page: "M.A., co-supervisor, no years"}
    - {name: "Tingting Yang", period: "2019 - 2021", role: "Supervisor", thesis: "Realistic Skin vs. Flawless Skin: An Investigation of the Appeal of Retouch-free Advertising Among Asian Women", status: "Graduated", wix_page: "M.A., no years"}
  msc_by_coursework:
    - {name: "Zhou Huanyi", school: "MMC", period: "2022 Aug - present", role: "Supervisor", thesis: "Emotional Tug of Virtual Live Streamers: Exploring the psychological Mechanism between Interactions and Customer Emotional Attachment", status: "Graduated in 2025 May", wix_page: "not on Wix"}
source: "from CV"
```

Counts only (names are not copied; they are third parties or internal records):

```yaml
cv_supervision_counts:
  visiting_scholars_supervised: 12            # 2017 to 2028 periods, mostly Ph.D. candidates from universities in mainland China and Hong Kong; one entry shows the period "2027 Jan - 2028 Jan" [UNCLEAR typo]
  undergraduate_internship_supervision: 4     # 3 in Jan-June 2026, 1 in Jan-June 2021
  thesis_advisory_committee_students: 5       # 2 current, 3 completed
  thesis_examiner_or_oral_panel_entries: 25   # PhD/MA/MS/JC candidates; internal record
  mentees_in_AAA_mentor_program: 2            # 2021-2022 and 2022-2023
  mscs_fyp_ureca_summary_table: "garbled: reads as graduated MSc 1, FYP 21, URECA 16; currently supervising 0, 0, 0 [UNCLEAR]"
  summary_line: "Supervision: 5 PhDs (3 graduated); 4 MAs (all graduated)"
source: "from CV"
```

Do not publish the examiner, advisory-committee, visiting-scholar or internship lists; if shown at all, show counts on CV only.

Teaching and student-achievement recognition (CV "Teaching Awards / Recognition", all of them are awards won by supervised students; individual FYP student names are not copied):

```yaml
cv_teaching_recognition:
  - {year: 2026, text: "Supervised Ph.D. student Sun Mingxi won the American Academy of Advertising Graduate Student Travel Grant", new_vs_wix: true}
  - {year: 2025, text: "Supervised Ph.D. student Zhou Xuan won the 2024-2025 Graduate College’s Research Excellence Award at NTU", new_vs_wix: true}
  - {year: 2025, text: "Supervised Ph.D. student Zhou Xuan won the 2025 American Academy of Advertising Graduate Student Conference Scholarship (US$750)", new_vs_wix: true}
  - {year: "2021 - 2022", text: "Supervised FYP students (4) who won the Top Student Paper Award at the 2022 AEJMC annual conference", new_vs_wix: false}
  - {year: "2019 - 2020", text: "Supervised FYP students (2) who won the Top Student Paper Award at the 2020 AEJMC annual conference", new_vs_wix: false}
  - {year: "2019 - 2020", text: "Supervised FYP students (4) who won the Top Research FYP Award at WKWSCI, NTU", new_vs_wix: false}
  - {year: "2018 - 2019", text: "Supervised URECA student who won 2nd prize for Best poster, 1st prize for peer assessment, & 1st prize for most popular poster of Social Sciences", new_vs_wix: false}
source: "from CV"
```

Own teaching honour: the 2024 nomination for the AEJMC Advertising Division Early Career Teaching Excellence Award (17.5). No teaching evaluations or course-level awards for herself appear in the CV either.

### 17.10 Service: what the CV adds to the Wix Service page

```yaml
cv_service_additions:
  school:
    - {period: "2024 July 1 to 2026 June 30", role: "Department Lead"}
    - {period: "2024 May - 2026 June", role: "Programme Director, Graduate Programmes (MA/PhD)"}
    - {period: "2021 - 2026 Oct", role: "Graduate Research Committee", note: "Interview MS/PhD applicants for admission & scholarship, and discuss graduate program and student matters"}
    - {period: "2024 Oct.; 2023 Sept.; 2022 Nov (online); 2020 Oct (online)", role: "Liaison & Discussant for Zhejiang University – Nanyang Technological University Joint PhD Symposium, Singapore"}
    - {period: "2021", role: "Undergraduate admission interviewer"}
    - {period: "2020, 2021", role: "Undergraduate Admission - Online Interview rater"}
    - {period: "2020 - present", role: "Undergraduate Curriculum Review Committee", note: "Review curriculum, assess course demand and make recommendations"}
    - {period: "2020", role: "Advertising Lecturer Hire Search Committee"}
    - {period: "2020 June", role: "WKWSCI Sharing Session for E-learning"}
    - {period: "2019 - present", role: "International Liaison with Zhejiang University UG summer school + Ph.D. symposium & Undergraduate Summer program"}
  university_and_college:
    - {period: "2025 Nov - present", role: "CoHASS (SSS) Standing Search Committee"}
    - {period: "2025 Aug - present", role: "NTU Senate Steering Committee (Faculty Development)"}
    - {period: "2019 - present", role: "Faculty Fellow in the NTU-University Scholars Programme"}
    - {period: "2018 - 2019", role: "Asia Pacific Advertising Symposium, NTU Central Secretariat & Controller", wix: "same"}
  academic_community:
    - {period: "2025 March - present", role: "American Academy of Advertising (AAA) Publications Committee member", new_vs_wix: true}
    - {period: "2022 - present", role: "Executive Committee member of the Advertising Division at AEJMC", detail: "2026 - 2027 Chair; 2025-2026 Vice Chair; 2024-2025 Research Chair; 2023-2024 Special Topics Chair; 2022-2023 Communication Chair", new_vs_wix: "adds the officer path"}
    - {period: "2019 - 2024", role: "AAA Global and Multicultural Committee Chair (GMC)", detail: "chair 2023 March - 2024 March and 2024 March - 2025 March; member 2019 March - 2023 March", conflict: "Wix says chair 2023-present"}
    - {period: "2022 - present", role: "Editorial Review Board - Frontiers in Psychology (Media Psychology)", new_vs_wix: true}
    - {period: "2015 - present", role: "Ad-hoc journal reviewer: 25 journals", new_vs_wix: "adds International Journal of Human-Computer Interaction, Journal of the Academy of Marketing Science (2022 - present), New Media & Society (2024 - present), Psychology & Marketing (2024 - present); dates for Journal of Computer-Mediated Communication (2023 - present) and Journal of Retailing and Consumer Services (2022 - present)"}
    - {period: "2014 - present", role: "Conference paper reviewer", detail: "AEJMC (2015 - present; 2026 discussant/moderator), AAA (2019 - present), AMA Marketing and Public Policy (2018 - present), ICA (2014 - present), ICORIA (2026 - present, new)"}
    - {period: "2019 to 2020", role: "External grant/book proposal reviewer: one Routledge book proposal (2020), one Hong Kong Baptist University start-up grant proposal (2019), one Beijing Normal University-Hong Kong Baptist University United International College research grant (2019)", new_vs_wix: true}
    - {period: "2021 - 2022 and 2022 - 2023", role: "Mentor for PhD candidates in the American Academy of Advertising Mentor Program (2 mentees)", new_vs_wix: true}
source: "from CV"
```

Associate editor roles, special-issue guest editor roles (5 in CV vs 3 on Wix, see 17.7), the 2015 to 2016 AEJMC GSIG role, the 2017 to 2019 AEJMC task force, and the 2019 to 2022 ICA liaison are the same as on Wix.

### 17.11 Media: what the CV adds

The CV section "Selected media coverage, interviews, & commentaries" (2018 to present) has 21 entries. 9 are not on Wix. The CV also gives the outlet for two videos that Wix left blank (Frontline Connects and 狮城有约 十分访谈 are MediaCorp Channel 8).

```yaml
cv_media_additions:
  - {date: "2026-09-20", outlet: "The Straits Times", title: "More young Singaporeans seeking recovery treatment at longevity-related wellness centres and clinics", url: "https://www.straitstimes.com/singapore/more-young-sporeans-seeking-recovery-treatments-at-longevity-related-wellness-centres-and-clinics", language: "en"}
  - {date: "2026-06-13", outlet: "Channel News Asia", title: "Less than peachy: Why orange Yakult fans are mourning a classic", url: "https://www.channelnewsasia.com/singapore/yakult-orange-discontinue-replace-peach-flavour-why-fans-mourn-6179116", language: "en"}
  - {date: "2026-03-19", outlet: "The Straits Times", title: "Of mega bathhouses and hanfu: These viral C-wellness businesses are taking root in Singapore", url: "https://www.straitstimes.com/life/style/of-mega-bathhouses-and-hanfu-these-viral-c-wellness-businesses-are-taking-root-in-singapore", language: "en"}
  - {date: "2025-01-11", outlet: "The Straits Times", title: "How food diary videos on social media can impact your body image", url: "https://www.straitstimes.com/multimedia/graphics/2024/12/social-media-body-image/index.html", language: "en"}
  - {date: "2024-09-09", outlet: "APAC Network", title: "The trust issue with virtual influencers", url: "https://apacnetwork.com/story/the-trust-issue-with-virtual-influencers/", language: "en"}
  - {date: "2024-03-15", outlet: "Pushing Frontiers", title: "Virtual influencers bring brands to life (Pushing Frontiers Isse #22, Dec. 2023)", url: "https://www.ntu.edu.sg/research/research-hub/news/detail/virtual-influencers-bring-brands-to-life", language: "en"}
  - {date: "2024-03-13", outlet: "China Daily", title: "Chinese street dance craze shakes up the world", url: "https://www.chinadaily.com.cn/a/202403/13/WS65f0e93ca31082fc043bc449.html", language: "en"}
  - {date: "2023-07-01", outlet: "The Straits Times", title: "‘Taylor Swift is my mother’: How parasocial mania has overtaken pop culture", url: "https://www.straitstimes.com/life/taylor-swift-is-my-mother-how-parasocial-mania-has-overtaken-pop-culture", language: "en"}
  - {date: "2022-10-14", outlet: "MediaCorp Channel", title: "前线追踪 | 网络诈骗多 如何防受骗？", url: "https://www.8world.com/stories/frontline/internet-scam-prevention-1945111", language: "zh", note: "the CV link carries a tracking parameter (fbclid), removed here"}
video_outlet_fixes:
  - {video_id: "diJlRp222a4", outlet: "MediaCorp Channel 8 Frontline Connects (S2)", title_in_cv: "The Good, the Bad and the Ugly of Social Media", url: "https://www.youtube.com/watch?v=diJlRp222a4"}
  - {video_id: "119bLtwoQMU", outlet: "MediaCorp Channel 8", title_in_cv: "狮城有约 | 十分访谈：虚拟网红 (virtual influencers)", url: "https://youtu.be/119bLtwoQMU"}
cv_omits_from_wix: ["Institute for Public Relations 2018-08-01", "Forbes 2016-05-29", "Daily Mail.com 2015-02-09", "AAA Pathfinders Interview 2021-09-24 (video)", "The AAA Podcast 2020-07-29 (video)"]
source: "from CV"
```

The 8world/MediaCorp items are Chinese-language. The CV gives the Lianhe ZaoBao headlines in English only, as Wix does.

### 17.12 Candidate Home news items (all from CV; none is on the Wix News page)

Dates are as the CV gives them (month or year only). Confirm each with the owner before use.

```yaml
news_candidates_from_cv:
  - {date: "2026-11-12", text: "Keynote Speech, UNDIP Global Classroom, Faculty of Social and Political Sciences, Universitas Diponegoro, Semarang, Indonesia (title blank in the CV)"}
  - {date: "2026-09-20", text: "Quoted in The Straits Times (see 17.11)"}
  - {date: "2026", text: "Nanyang Research Award (Young Investigator) 2025/26 Finalist"}
  - {date: "2026-03-01", text: "Co-PI, A*STAR project 'Susceptibility To Computational And Automated Manipulations (SCAM)', 1 March 2026 to 29 February 2028, S$817,570.00"}
  - {date: "2026-2027", text: "Chair of the AEJMC Advertising Division (2026 - 2027)"}
  - {date: "2025", text: "2025 American Academy of Advertising Best Purpose Paper Award (Zhou, Lou & Huang)"}
  - {date: "2025-10-18", text: "Keynote Speech, 14th International Conference on Intercultural Communication, Wuhan University: 'Cross-cultural advertising effects: Theoretical application & empirical evidence'"}
  - {date: "2025-07-19", text: "Keynote Speech, 8th Annual Conference on Intelligence Science and Advertising Development (ISAD), Xinjiang University, Ürümqi: 'The role of Artificial Intelligence in Advertising: Nudging Consumer Choices'"}
source: "from CV"
```

### 17.13 Gaps that remain after the CV

- Still no photo credits or licences for any image (section 12).
- Teaching evaluations, course descriptions and syllabi: none in either source.
- Full Chinese name: none in either source (the user also confirmed the header is English only).
- Hobbies, interests or other personal items: none in either source (see section 18).
- Home-page headline numbers (60 articles, citations, h-index) need a dated, sourced check (A4); the Scholar profile link is inferred.
- Departmental roles ended in June 2026 on paper; present status is unknown.
- The CV's conference-paper count (74 in the summary vs 77 listed) and the duplicate page start for journal items 36 and 44 need the owner's confirmation.
- Whether the owner wants impact-factor and tier labels shown on the website at all.

## 18. Miscellaneous page: re-proposal following wenjunzhu's MISCELLANEOUS page

Rule from the coordinator (user decision 4): Miscellaneous holds things that do not go on the other pages. This supersedes the first proposal in section 9 where they differ.

### 18.1 What wenjunzhu's page contains (read only, `MISCELLANEOUS – Wenjun Zhu.html`)

Page title `MISCELLANEOUS`, then the persistent profile column (portrait, name with credentials, three role lines, a row of external profile links: Google Scholar, university homepage, SSRN, ResearchGate, LinkedIn), then a plain list of personal and practical items: office address line, date of birth, programming languages, hobbies, favourite books, an "idol", a favourite TV series (Chinese titles with Wikipedia links, one quoted classical text). The navbar there is Home, CV, Publications, Working Papers, Research, Teaching, Miscellaneous and a language switch to Chinese. In short: **a short personal and practical page, not a service page.** Do **not** copy the date-of-birth item (user rule) and do not invent hobbies or books: neither the Wix site nor the CV has any.

### 18.2 What goes on Chen Lou's Miscellaneous page

Nothing on Miscellaneous exists as a Wix page, and the CV has no hobby or personal section, so the page is built from the leftovers of the other pages. Proposed order:

| # | Block | Source | Why it is not on another page |
|---|-------|--------|-------------------------------|
| 1 | Short intro line and role lines (Associate Professor, WKWSCI; current administrative roles once the owner confirms them) | Wix Welcome; CV 17.3 (`Department Lead`, `Programme Director` ended June 2026 on paper) | Profile column repeats on every page |
| 2 | External profile links | Google Scholar (inferred id from the CV, `[UNVERIFIED]`), NTU profile (A4 to find) | Wix and CV give none on their face; keep as a link row like wenjunzhu |
| 3 | **Professional service** (Wix Service content, enriched from the CV): associate editor, editorial review boards (adds Frontiers in Psychology), special-issue guest editor (5 roles), committee and board roles (AAA Publications Committee, AAA GMC, AEJMC Advertising Division chair path, ICA liaison), conference paper reviewer, external grant and book-proposal reviewer, ad hoc reviewer list (25 journals) | Section 9 and 17.10 | The new site has no Service page |
| 4 | **Service awards**: Outstanding Reviewer Award (JIA, 2021), Best Reviewer Award (IJA, 2023), AEJMC task-force Certificate of Excellence (2018 to 2019) | CV 17.5 | They are reviewer/service recognition; also listed on Grants & Awards, so link, do not duplicate |
| 5 | **Internal service** (school, university, college): Graduate Research Committee, Undergraduate Curriculum Review Committee, search committees, NTU Senate (Faculty Development), Faculty Fellow of the NTU-University Scholars Programme, Zhejiang University liaison | CV 17.10 | Administrative, not research or teaching |
| 6 | **Mentoring and community**: AAA Mentor Program (2021 to 2023), WKWSCI Ph.D. brownbag panels, "About Promotion and Tenure" talk (internal talks) | CV 17.8, 17.10 | Internal and community, not public engagement |
| 7 | **Professional memberships** (ICA Information Systems Division 2014, AEJMC Advertising Division 2015, AAA 2019) | CV 17.3 | Small list, fits wenjunzhu's plain-list style |
| 8 | **Methods and tools** (optional): lab and online experiment, survey, in-depth interview, focus group, data mining, eye-tracking, psychophysiological measures, topic modeling, sentiment analysis | Wix Welcome bio | The wenjunzhu "Programming Languages" line has this role. Better on Research; include here only as a one-line block if the owner wants the same feel as wenjunzhu. No software list exists in either source. |
| 9 | Hobbies, favourite books, idol, favourite TV | none | **No source. Leave out, or ask the owner.** Never invent. |
| 10 | Date of birth, home address, phone | none wanted | Never published (user rule) |

What does **not** go on Miscellaneous (it has a better home):

| Content | Goes to |
|---------|---------|
| Keynotes and external invited presentations (25 in total) | Engagement (public talks) and CV |
| Conference papers (77), panels (9) | Research (Conference Presentations block) and CV |
| Media coverage (Wix 13 + 5 videos; CV adds 9) | Engagement |
| Grants and awards | Grants & Awards |
| Students, supervision, teaching years | Team and Teaching |
| Examiner, thesis committee, visiting-scholar and internship lists | nowhere (internal; show counts on CV at most) |

Language: wenjunzhu keeps parallel `/zh/` pages. Chen Lou's sources have a Chinese programme title or two on the Media page and no Chinese name (user decision 7); A5 decides translation, nothing on Miscellaneous needs Chinese.

### 18.3 Proposed `_data/service.yml` shape (field names plain English, `title`/`url`/`years` like the reference sites)

```yaml
# Merge of section 9 (Wix) and 17.10 (CV). Keep each Wix entry; add the CV entries marked new_vs_wix.
sections:
  - title: "Editorial roles"
    items:
      - {title: "Associate Editor, International Journal of Advertising", years: "2022 -- present", url: "https://www.tandfonline.com/toc/rina20/current"}
      - {title: "Associate Editor, Journal of Interactive Advertising", years: "2021 -- present", url: "https://www.tandfonline.com/toc/ujia20/current"}
      - {title: "Editorial Review Board, Journal of Advertising", years: "2022 -- present", url: "https://www.tandfonline.com/toc/ujoa20/current"}
      - {title: "Editorial Review Board, Journal of Advertising Research", years: "2022 -- present", url: "http://www.journalofadvertisingresearch.com/"}
      - {title: "Editorial Review Board, Journal of Current Issues & Research in Advertising", years: "2021 -- present", url: "https://www.tandfonline.com/action/journalInformation?show=editorialBoard&journalCode=ujci20"}
      - {title: "Editorial Review Board, Frontiers in Psychology (Media Psychology)", years: "2022 - present", url: null, source: "from CV"}
  - title: "Special issue guest editor"
    items: "see `special_issue_guest_editor` in section 9 (3 on Wix) plus the 2 extra in 17.7 (from CV)"
  - title: "Committees and boards"
    items: "Wix list in section 9, with the corrected AAA GMC dates and AEJMC officer path from 17.10"
  - title: "Reviewing"
    items: "ad_hoc_reviewer (Wix 21 plus 4 from CV), conference_paper_reviewer (Wix 4 plus ICORIA from CV), external proposal reviewer (from CV, counts only)"
  - title: "Internal service"
    items: "17.10 `school` and `university_and_college` lists (from CV)"
  - title: "Mentoring"
    items: "AAA Mentor Program 2021 - 2023, 2 mentees (from CV; mentee names not published)"
  - title: "Memberships"
    items: "17.3 `professional_memberships` (from CV)"
```
