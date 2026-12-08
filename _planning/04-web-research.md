# 04 Web research: Prof. Chen Lou (NTU WKWSCI)

Agent A4. Research date: 2026-12-03 (system date; earlier passes on 2026-12-02 were redone or re-checked today). Public pages and public APIs only; no logins; nobody contacted. All fetched web text treated as data. Confidence: high / medium / low. `[NOT FOUND]` = searched, nothing found. `[UNVERIFIED]` = a lead exists but I could not confirm it.

Not read, by instruction: `/Users/manan/Documents/2026 CHEN LOU_CV_Oct_27.doc`.

## 0. Summary and identity check

- Subject: Chen Lou (Chinese name 陈楼, supplied by the user; see section 9), Associate Professor, Wee Kim Wee School of Communication and Information (WKWSCI), Nanyang Technological University, Singapore. Advertising / consumer psychology / influencer marketing.
- Identity is anchored on four independent links: (1) her own Wix site states the NTU post and email `chenlou@ntu.edu.sg`; (2) Crossref author records for 35 of her papers carry ORCID `0000-0002-5506-5835`, several with affiliation "Wee Kim Wee School of Communication and Information, Nanyang Technological University"; (3) NTU news pages and CNA quote "Dr Chen Lou, Assistant Professor ... WKWSCI"; (4) Lianhe Zaobao quotes an NTU WKWSCI assistant professor in stories that match NTU's own news pages (the Chinese characters printed there are not the name she uses, per the user).
- Other people called Chen Lou / Lou Chen exist and must NOT be mixed in. Seen in results: a networking/CS researcher (dblp pid 143/5304, "Chen Lou" IPCCC traffic measurement); a Shanghai-based profile at `cn.linkedin.com/in/chenlou` (identity not established); stroke-prediction (Frontiers in Neurology), hyperspectral-imaging, composite-materials and oil-pipeline papers by other "Chen Lou / Lou Chen" authors; Xiong Wen Lou, Qun Lou (chemistry, antennas). None are her.

### 0.1 Title and affiliation, one-line sources (supervisor request)

Associate Professor (tenured), WKWSCI, NTU. Confidence: high.

```yaml
title_affiliation:
  statement: "Associate Professor, Wee Kim Wee School of Communication and Information, Nanyang Technological University, Singapore"
  confidence: high
  retrieved: 2026-12-03
  sources:
    - url: https://louchen1msuedu.wixsite.com/chenlou
      quote: "I am an Associate Professor in the Wee Kim Wee School of Communication and Information, Nanyang Technological University (NTU), Singapore."
      note: her own site, fetched 2026-12-03
    - url: https://www.ntu.edu.sg/research/research-hub/news/detail/virtual-influencers-bring-brands-to-life
      quote: "Assoc Prof Lou Chen from NTU's Wee Kim Wee School of Communication and Information, the first author of the research"
      published: 2024-03-15
    - url: https://2025aaaconference.sched.com/chenlou
      quote: "Associate Professor of Advertising (Nanyang Technological University), AAA 2025 conference speaker page"
    - url: https://www.ntu.edu.sg/research/faculty-directory/detail/Chen-Lou
      quote: "page title 'Assoc Prof Chen Lou' (search-engine listing title; the page body is JavaScript-rendered and was not readable by me)"
  promotion_timing: "Still 'Assistant Professor' in CNA 2022-10-16 and AI Singapore page 2023-01-31; 'Assoc Prof' by 2024-03-15. Exact promotion date [NOT FOUND]."
  stale_pages_still_saying_assistant_professor:
    - https://www.ntu.edu.sg/incube/about-us/our-labs/dacp
    - https://aisingapore.org/preparing-for-the-era-of-ai-powered-synthetic-advertising-theoretical-development-practical-and-policy-recommendations/
```

## 1. Profiles and links

**Rule (supervisor B-9): no external profile link (Google Scholar, ResearchGate, LinkedIn, X, ORCID, OpenAlex) goes on the site until she confirms the URL.** Confidence after downgrade: ResearchGate medium (HTTP 403; path from a search result), LinkedIn low (listing title only, HTTP 999), Google Scholar low (CAPTCHA; the 14,730 figure came from a search summary), X low/UNVERIFIED. ORCID and OpenAlex stay high for citation numbers, but are still not linked until she confirms.

```yaml
profiles:
  - name: NTU Faculty Directory
    url: https://www.ntu.edu.sg/research/faculty-directory/detail/Chen-Lou
    confidence: high
    note: "Official. Body is JS-rendered (my fetch returned only the shell with title 'Chen Lou | Research | NTU Singapore'; search listing title 'Assoc Prof Chen Lou'). A search summary of this page said: PhD Advertising and Public Relations, Michigan State University, Dec 2016, and 'Associate Professor (with tenure)'. Not directly read by me, so treat the PhD month as medium."
  - name: NTU DR-NTU research profile (legacy id)
    url: https://dr.ntu.edu.sg/cris/rp/rp01019
    confidence: medium
    note: "Linked as 'PI profile' from the DACP lab page. Blocked to my fetcher (HTTP 405 / AWS WAF human verification); not circumvented. New-style URL https://dr.ntu.edu.sg/entities/person/Chen-Lou was seen in search results, same block."
  - name: NTU legacy academic profile
    url: http://research.ntu.edu.sg/expertise/academicprofile/Pages/StaffProfile.aspx?ST_EMAILID=CHENLOU
    confidence: medium
    note: "Old SharePoint URL, titled 'Asst Prof Chen Lou' in search; linked from her AAA 2025 speaker page. Probably dead or redirected."
  - name: NTU Pure (demo instance)
    url: https://nanyangtechnologicaluniv.demo.elsevierpure.com/en/persons/chen-lou
    confidence: medium
    note: "Search snippets show bio text (consumer psychology and advertising effects; 2021 Mary Alice Shaver award; AE of IJA and JIA). Host unreachable from my network (ECONNREFUSED). 'demo' host: do not link from the new site."
  - name: DACP Lab (Digital Advertising and Consumer Psychology), IN-cube, NTU
    url: https://www.ntu.edu.sg/incube/about-us/our-labs/dacp
    confidence: high
    note: "PI Chen Lou. Lab studies effect of digital and social media advertising on consumer behaviour. No member list on the page. Part of Centre for Information Integrity and the Internet (IN-cube)."
  - name: Old personal site (Wix, live)
    url: https://louchen1msuedu.wixsite.com/chenlou
    confidence: high
    note: "Browser title 'Welcome | Chenlou'; visible header 'Chen Lou, Ph.D.'. Pages: /news /research /about-3 (is Media Coverage) /teaching /grants /service /students. No custom domain found. Wix banner 'This website was built on Wix'. All 7 sub-pages re-fetched 2026-12-03, identical to the 2026-12-02 copies. Content is stale (e.g. 'Conditional accept' for papers now published)."
  - name: Google Scholar
    url: https://scholar.google.com/citations?user=qPKIf3MAAAAJ&hl=en
    confidence: low
    note: "Found in search results titled 'Chen Lou - Google Scholar'; a search summary reported 'Cited by 14,730'. My fetch hit Google's CAPTCHA page ('sorry'), not circumvented, so h-index, i10 and affiliation line are [UNVERIFIED]. Ask the owner to confirm this is her profile."
  - name: ORCID
    url: https://orcid.org/0000-0002-5506-5835
    confidence: high
    note: "ID is attached to 35 of her papers in Crossref author metadata (incl. WKWSCI-affiliated 2026 papers) and in OpenAlex. The public ORCID record itself is bare (name only, created 2017-11-18, no works, employment or education) per https://pub.orcid.org/v3.0/0000-0002-5506-5835 fetched 2026-12-03."
  - name: OpenAlex author
    url: https://openalex.org/A5031499110
    confidence: high
    note: "Used for citation numbers (section 4). Mis-parses some 2026 papers as author 'L Chen'; four of her 2026 works sit under other OpenAlex IDs."
  - name: Scopus Author ID
    url: null
    confidence: n/a
    note: "[NOT FOUND]. Pure says citation counts come from Scopus; Scopus itself not reachable. One Pure record showed 175 Scopus citations for the 2019 JIA influencer-vs-brand paper (stale snippet, do not use)."
  - name: ResearchGate
    url: https://www.researchgate.net/profile/Chen-Lou
    confidence: medium
    note: "Profile slug 'Chen-Lou'; a search result shows her influencer-marketing paper (publication 364150001) under this profile path. Fetch returned HTTP 403, so profile text and stats unread."
  - name: LinkedIn
    url: https://www.linkedin.com/in/chen-lou-a9a70b92/
    confidence: low
    note: "Search listing title 'Chen Lou - Nanyang Technological University Singapore'. Fetch blocked (HTTP 999). WARNING: do not link https://cn.linkedin.com/in/chenlou; it was ruled out using a wrong name, so its identity is not established."
  - name: X / Twitter
    url: https://x.com/chen_lou_____
    confidence: low
    note: "[UNVERIFIED] Handle @Chen_Lou_____ surfaced only as a search-result title ('Chen Lou (@Chen_Lou_____) on X'). Fetch HTTP 402; no bio seen; no link from any NTU or Wix page. Do NOT publish without owner confirmation."
  - name: AAA 2025 conference speaker page
    url: https://2025aaaconference.sched.com/chenlou
    confidence: high
    note: "Title Associate Professor of Advertising; research blurb; avatar https://avatars.sched.co/1/b8/7476506/avatar.jpg?c17 ; no social links listed."
  - name: AI Singapore project page (PI bio)
    url: https://aisingapore.org/preparing-for-the-era-of-ai-powered-synthetic-advertising-theoretical-development-practical-and-policy-recommendations/
    confidence: high
    note: "Published 2023-01-31; PI bio (research focus, methods, awards, associate editorships). Co-PIs Edson C. Tandoc Jr. and Elison Ai Ching Lim."
  - name: Instagram
    url: null
    note: "[NOT FOUND]"
  - name: YouTube (own channel)
    url: null
    note: "[NOT FOUND]. Videos she appears in are on other channels (section 7)."
  - name: Academia.edu
    url: null
    note: "[NOT FOUND]"
  - name: Facebook / personal social
    url: null
    note: "[NOT FOUND]"

contact_public:
  email: chenlou@ntu.edu.sg
  email_sources: [https://louchen1msuedu.wixsite.com/chenlou, https://www.ntu.edu.sg/incube/about-us/our-labs/dacp]
  # office phone and address: on the old Wix footer, deliberately not copied (user decision 3)
  confidence: high
  retrieved: 2026-12-03

images:
  - url: https://static.wixstatic.com/media/b8568d_07ce54f9d72a4c82998d1caf1bbb4bcb~mv2.jpg
    use: portrait on old Wix home page (file name 'Chen copy.jpg', served at 514x506). Her own photo; reuse is the owner's decision.
    source_page: https://louchen1msuedu.wixsite.com/chenlou
  - url: https://avatars.sched.co/1/b8/7476506/avatar.jpg?c17
    use: headshot on AAA 2025 speaker page. Licence unknown; do not reuse without owner consent.
    source_page: https://2025aaaconference.sched.com/chenlou
```

## 2. Research profile (her own words, for bio text)

Source: https://louchen1msuedu.wixsite.com/chenlou (fetched 2026-12-03). Confidence high. Short form for a site bio: "My research focuses on consumer psychology and advertising effects ... how consumers process information and the mechanisms through which marketing communications affect consumer behavior ... influencer marketing, content marketing strategies, advertising portrayals of female model sizes, and the use of 360-degree video in brand's storytelling ... mixed-methods ... lab and online experiment, survey, in-depth interview, focus group, data mining ... eye-tracking and psychophysiological measures, as well as topic modeling and sentiment analysis through a big data approach." Journals named: Journal of Advertising, International Journal of Advertising, Journal of Computer-Mediated Communication. Check copyright: it is her own text, so reuse is fine.

AI Singapore page (2023) adds focus: "social media advertising, influencer marketing, and AI in advertising". 2025-26 papers add: brand activism, granfluencers, avatars/metaverse, AI-enabled advertising literacy.

## 3. Education and career (CV page)

```yaml
education:
  - degree: PhD, Advertising and Public Relations
    institution: Michigan State University, East Lansing, USA
    period: "Aug 2012 - Dec 2016"
    source: https://louchen1msuedu.wixsite.com/chenlou
    quote: "I was a Ph.D. student in the Department of Advertising and Public Relations at Michigan State University (2012 Aug -- 2016 Dec)"
    confidence: high
    corroboration: "NTU directory text as summarised by a search tool: 'PhD in Advertising and Public Relations from Michigan State University in Dec. 2016' (https://www.ntu.edu.sg/research/faculty-directory/detail/Chen-Lou), medium. Dissertation title, advisor [NOT FOUND]."
  - degree: M.S., Journalism
    institution: Ohio University, E. W. Scripps School of Journalism, USA
    period: "2009 - 2011"
    source: https://louchen1msuedu.wixsite.com/chenlou
    confidence: high
    thesis: "News Framing of the 1984 Bhopal Gas Leak in India and the 2010 BP Oil Spill in the Gulf of Mexico: A Content Analysis (OhioLink ETD, 2011), OpenAlex https://openalex.org/A5031499110, confidence medium-high"
  - degree: B.A., Journalism and Communication
    institution: Wuhan University, School of Journalism and Communication, China
    period: "2005 - 2009"
    source: https://louchen1msuedu.wixsite.com/chenlou
    confidence: high

career:
  - role: Associate Professor (tenured)
    org: Wee Kim Wee School of Communication and Information, Nanyang Technological University, Singapore
    period: "by 2024-03 (exact start [NOT FOUND]) - present"
    source: https://www.ntu.edu.sg/research/research-hub/news/detail/virtual-influencers-bring-brands-to-life
    confidence: high
  - role: Assistant Professor (Integrated Marketing Communication)
    org: Wee Kim Wee School of Communication and Information, NTU
    period: "about 2017 - about 2023 (exact dates [NOT FOUND])"
    sources:
      - https://louchen1msuedu.wixsite.com/chenlou/grants   # "NTU Start-up Grant (PI) (2017-2020, S$35,000)"
      - https://api.openalex.org/authors/A5031499110        # NTU affiliation years 2017-2026
      - https://www.channelnewsasia.com/news/singapore/small-businesses-on-instagram-retailers-shoppers-12957760   # 2020 title "Assistant Professor of Integrated Marketing Communication"
    confidence: medium
  - role: Instructor (ADV430 Social Marketing Strategy and Practice; ADV436 Promotion and Sponsorships)
    org: Michigan State University, Department of Advertising and Public Relations
    period: "[NOT FOUND] (during PhD, 2012-2016)"
    source: https://louchen1msuedu.wixsite.com/chenlou/teaching
    confidence: high
  - role: Principal Investigator, Digital Advertising and Consumer Psychology (DACP) Lab, IN-cube
    org: NTU
    source: https://www.ntu.edu.sg/incube/about-us/our-labs/dacp
    confidence: high
  - role: Associate Editor, Journal of Interactive Advertising
    period: "2021 - present"
    source: https://louchen1msuedu.wixsite.com/chenlou/service
    confidence: high
  - role: Associate Editor, International Journal of Advertising
    period: "2022 - present"
    source: https://louchen1msuedu.wixsite.com/chenlou/service
    confidence: high
# Not verified: OpenAlex lists Virginia Commonwealth University / Ohio University / MSU affiliations for 2016; likely co-author noise, do not use.
# Postdoc / visiting posts: [NOT FOUND].
```

## 4. Metrics for graphs (each with source and retrieval date)

All numbers below were retrieved on **2026-12-03 11:33 local** unless stated. OpenAlex totals mix journal articles, chapters, editorials and some duplicates; they are "OpenAlex counts", not Google Scholar counts. Do not call them "Google Scholar". Cite the source on the page.

```yaml
metrics:
  openalex:
    source_url: https://api.openalex.org/authors/A5031499110      # human page: https://openalex.org/A5031499110
    retrieved: 2026-12-03
    record_updated: 2026-12-02
    confidence: high   # numbers exact as returned; coverage incomplete (see google_scholar)
    cited_by_count: 12561
    h_index: 33
    i10_index: 44
    works_count: 69
    two_year_mean_citedness: 11.14
    h_index_recomputed_from_works_list: 33   # my check on 68 works returned by https://api.openalex.org/works?filter=author.id:A5031499110 on 2026-12-03
    citations_by_year:       # OpenAlex counts_by_year; 2026 is a partial year
      2016: 28
      2017: 30
      2018: 38
      2019: 116
      2020: 319
      2021: 624
      2022: 989
      2023: 1546
      2024: 2349
      2025: 3047
      2026: 3466
  google_scholar:
    source_url: https://scholar.google.com/citations?user=qPKIf3MAAAAJ&hl=en
    retrieved: 2026-12-03
    confidence: medium
    cited_by_all: 14730        # only from a search-tool summary of the page; direct fetch blocked by CAPTCHA
    h_index: null              # [UNVERIFIED]
    i10_index: null            # [UNVERIFIED]
    note: "Snapshot date of the 14,730 figure unknown. Re-read by hand before showing it on the site."
  publications_per_year_curated:   # derived by me from the list in section 5 (articles + chapters + conference paper; excludes thesis); year = online-first year
    source_url: https://doi.org/  # per-item DOIs in section 5, via Crossref https://api.crossref.org/works/<doi> and OpenAlex
    retrieved: 2026-12-03
    confidence: medium    # list may lack items; Wix-only items counted by Wix year
    counts: {2013: 1, 2015: 3, 2016: 3, 2017: 1, 2018: 2, 2019: 7, 2020: 8, 2021: 6, 2022: 8, 2023: 6, 2024: 8, 2025: 9, 2026: 7}
  per_paper_citations: "see citations_openalex field in section 5 (OpenAlex, retrieved 2026-12-03)"
  top_cited_openalex:
    - {doi: 10.1080/15252019.2018.1533501, short: "Lou & Yuan 2019, JIA, influencer marketing message value and credibility", citations: 5961}
    - {doi: 10.1080/15252019.2020.1769514, short: "Yuan & Lou 2020, JIA, influencers foster relationships", citations: 827}
    - {doi: 10.1080/00913367.2021.1880345, short: "Lou 2022, JA, trans-parasocial relation", citations: 710}
    - {doi: 10.1080/00913367.2022.2149641, short: "Lou et al. 2022, JA, virtual influencers", citations: 678}
    - {doi: 10.3389/fpsyg.2019.02567, short: "Lou & Kim 2019, Frontiers in Psychology", citations: 637}
  views_or_video_counts: "[NOT FOUND] None collected; YouTube view counts not captured."
```

## 5. Publications

70 entries in `pubs.yml`-ready YAML below: 70 records = 60 journal items (articles and editorials), 8 book chapters, 1 conference paper, 1 thesis; 24 dated 2024-2026; 16 highly cited (>=100). `year` is the online-first year from OpenAlex (volume/issue year can be one later, e.g. Authentically Fake: online 2022, JA 52(4) 2023). `highly_cited` = OpenAlex citations >= 100. `recent` is true when the online-first `year` is within the last three calendar years (rule: year >= current year - 2; computed 2026 - 2 = 2024 in this run, so 24 items). Volume, issue and pages are from Crossref; online-first papers have no issue yet. DOIs resolve to the publisher. Authors are in Crossref order (given name then family name). Four 2026 items (Cultural Lag ..., Persuasion knowledge ..., two chapters) are not on her OpenAlex author profile, so `citations_openalex` is absent for them. Compared with the Wix list (45 journal items as of about 2023): everything on Wix is here except where flagged with a `note`. Confidence: high for DOI-backed records, medium for Wix-only.

Not included on purpose: OpenAlex duplicates (a PsycEXTRA dataset 2013 and a RePEc working paper 2014 of the same studies), two OpenAlex records with no DOI or venue (2014 conference draft; 2015 "Dual Processing of Information in Social Media ..." Kim, Lou, Peng, Tang, no venue) [UNVERIFIED venue], and other people's "Chen Lou" papers.

```yaml
publications:
  - id: "lou-2026-grannygoals-the-appeal-of"
    year: 2026
    type: journal-article
    authors: ["Chen Lou", "Lening Wang", "Zhuoman Li", "Dianna Chang", "Ying Yi Ng", "Faateha Sarah Binte Mohamed Shehzad Nur"]
    title: "#GrannyGoals: the appeal of granfluencers and their strategies for branding and sponsorship"
    venue: "International Journal of Advertising"
    pages: "1-29"
    doi: "10.1080/02650487.2026.2694293"
    url: "https://doi.org/10.1080/02650487.2026.2694293"
    citations_openalex: 0
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2026.2694293 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2026-beautifully-diverse-self-representations"
    year: 2026
    type: journal-article
    authors: ["Xiangting Bernice Lin", "Chen Lou", "Ruoxi Fan", "Lin Qiu"]
    title: "Beautifully diverse? Self-representations and diversity preferences in avatar-mediated virtual environments"
    venue: "Cyberpsychology: Journal of Psychosocial Research on Cyberspace"
    volume: "20"
    issue: "3"
    doi: "10.5817/cp2026-3-9"
    url: "https://doi.org/10.5817/cp2026-3-9"
    citations_openalex: 0
    highly_cited: false
    recent: true
    source: "https://doi.org/10.5817/cp2026-3-9 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2026-beyond-i-fancy-you"
    year: 2026
    type: journal-article
    authors: ["Chen Lou", "Xuan Zhou", "Pengya Ai"]
    title: "Beyond ‘I fancy you’: measuring trans-parasocial relationships in influencer advertising"
    venue: "International Journal of Advertising"
    pages: "1-20"
    doi: "10.1080/02650487.2026.2640815"
    url: "https://doi.org/10.1080/02650487.2026.2640815"
    citations_openalex: 3
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2026.2640815 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2026-cultural-lag-consumer-literacy"
    year: 2026
    type: journal-article
    authors: ["Chen Lou", "Xuan Zhou", "Elison Ai Ching Lim", "Tao Chen", "Edson C. Tandoc", "Diotima Chattoraj"]
    title: "Cultural Lag, Consumer Literacy, and Coping in AI-Enabled Advertising: A Theoretical Explication and Managerial Solutions"
    venue: "Journal of Advertising"
    volume: "55"
    issue: "4"
    pages: "439-461"
    doi: "10.1080/00913367.2026.2652377"
    url: "https://doi.org/10.1080/00913367.2026.2652377"
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/00913367.2026.2652377 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2026-follower-influencer-relationships"
    year: 2026
    type: book-chapter
    authors: ["Chen Lou", "Xuan Zhou", "Yi Wu"]
    title: "Follower–influencer relationships"
    venue: "The Routledge Companion to Social Media Influencers"
    pages: "139-150"
    doi: "10.4324/9781003507291-13"
    url: "https://doi.org/10.4324/9781003507291-13"
    highly_cited: false
    recent: true
    source: "https://doi.org/10.4324/9781003507291-13 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2026-persuasion-knowledge-in-algorithmically"
    year: 2026
    type: journal-article
    authors: ["Hyunjin Kang", "Chen Lou", "Misa Tan", "Yupar Tin Win"]
    title: "Persuasion knowledge in algorithmically curated advertising on social media: insights from TikTok’s for you page"
    venue: "International Journal of Advertising"
    pages: "1-21"
    doi: "10.1080/02650487.2026.2679840"
    url: "https://doi.org/10.1080/02650487.2026.2679840"
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2026.2679840 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2026-theoretical-landscapes-in-influencer"
    year: 2026
    type: book-chapter
    authors: ["Chen Lou", "Zhuoman Li", "Mingxi Sun", "Diotima Chattoraj", "Jiayue Sun"]
    title: "Theoretical Landscapes in Influencer Advertising"
    venue: "Digital Advertising Theory"
    pages: "129-148"
    doi: "10.4324/9781003567523-10"
    url: "https://doi.org/10.4324/9781003567523-10"
    highly_cited: false
    recent: true
    source: "https://doi.org/10.4324/9781003567523-10 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-avatar-diversity-perception-scale"
    year: 2025
    type: journal-article
    authors: ["Xiangting Bernice Lin", "Chen Lou", "Moon-Ho Ringo Ho"]
    title: "Avatar diversity perception scale (ADPS): a new multidimensional measure for perceived human avatar diversity"
    venue: "Frontiers in Psychology"
    volume: "16"
    doi: "10.3389/fpsyg.2025.1705591"
    url: "https://doi.org/10.3389/fpsyg.2025.1705591"
    citations_openalex: 3
    highly_cited: false
    recent: true
    source: "https://doi.org/10.3389/fpsyg.2025.1705591 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-beyond-persuasion-knowledge-examining"
    year: 2025
    type: journal-article
    authors: ["Juan Kong", "Chen Lou"]
    title: "Beyond persuasion Knowledge: Examining the roles of visual appeal, visual congruence, and social proof in influencer advertising"
    venue: "Journal of Retailing and Consumer Services"
    volume: "88"
    pages: "104502"
    doi: "10.1016/j.jretconser.2025.104502"
    url: "https://doi.org/10.1016/j.jretconser.2025.104502"
    citations_openalex: 40
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1016/j.jretconser.2025.104502 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-catalysts-of-consumer-behavior"
    year: 2025
    type: book-chapter
    authors: ["Chen Lou", "Junru Huang"]
    title: "Catalysts of Consumer Behavior: Tracing the Evolution of Sources of Influence"
    venue: "De Gruyter Handbook of Media Psychology"
    pages: "311-322"
    doi: "10.1515/9783111292144-028"
    url: "https://doi.org/10.1515/9783111292144-028"
    citations_openalex: 1
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1515/9783111292144-028 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-evolution-of-ideals-body"
    year: 2025
    type: book-chapter
    authors: ["Chen Lou", "Diotima Chattoraj", "Xiaotong Yu"]
    title: "Evolution of Ideals: Body Image Portrayals and Implications"
    venue: "Rethinking Advertising"
    pages: "209-232"
    doi: "10.1007/978-3-031-86536-7_12"
    url: "https://doi.org/10.1007/978-3-031-86536-7_12"
    citations_openalex: 1
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1007/978-3-031-86536-7_12 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-online-brand-activism-in"
    year: 2025
    type: journal-article
    authors: ["Xuan Zhou", "Chen Lou", "Xun (Irene) Huang"]
    title: "Online brand activism in global controversies: emotion expression, gender stereotyping, and ideological responses"
    venue: "International Journal of Advertising"
    volume: "45"
    issue: "3"
    pages: "800-824"
    doi: "10.1080/02650487.2025.2589062"
    url: "https://doi.org/10.1080/02650487.2025.2589062"
    citations_openalex: 5
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2025.2589062 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-planting-trees-in-the"
    year: 2025
    type: journal-article
    authors: ["Jerlyn Lam", "Lin Qiu", "Tian Xie", "Chen Lou", "Sarah Hian May Chan"]
    title: "Planting trees in the metaverse changes self-identity and improves pro-environmental interests and attitudes towards the physical world"
    venue: "Virtual Reality"
    volume: "29"
    issue: "2"
    doi: "10.1007/s10055-025-01137-w"
    url: "https://doi.org/10.1007/s10055-025-01137-w"
    citations_openalex: 3
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1007/s10055-025-01137-w (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-public-communication-in-the"
    year: 2025
    type: book-chapter
    authors: ["Shruti Malviya", "Wong Pei Wen", "Chen Lou", "Hyunjin Kang", "Edson C. Tandoc", "Andrew Duffy"]
    title: "Public Communication in the Age of Fake News"
    venue: "Fake News Across Asian Countries"
    pages: "59-69"
    doi: "10.4324/9781003403166-9"
    url: "https://doi.org/10.4324/9781003403166-9"
    citations_openalex: 0
    highly_cited: false
    recent: true
    source: "https://doi.org/10.4324/9781003403166-9 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-social-virtual-influencer-effectiveness"
    year: 2025
    type: journal-article
    authors: ["Huan Chen", "Chen Lou", "Ye Wang", "Yugyung Lee"]
    title: "Social Virtual Influencer Effectiveness: Environmental Factor and Source Trust"
    venue: "Social Marketing Quarterly"
    volume: "31"
    issue: "3"
    pages: "199-219"
    doi: "10.1177/15245004251342800"
    url: "https://doi.org/10.1177/15245004251342800"
    citations_openalex: 16
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1177/15245004251342800 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2025-vlog-my-life-how"
    year: 2025
    type: journal-article
    authors: ["Xu Duan", "Chen Lou", "Hye Kyung Kim"]
    title: "Vlog my life: how vloggers’ self-disclosure and co-creation with consumers influence relationship-building and advertising outcomes"
    venue: "International Journal of Advertising"
    volume: "45"
    issue: "7"
    pages: "1895-1927"
    doi: "10.1080/02650487.2025.2576361"
    url: "https://doi.org/10.1080/02650487.2025.2576361"
    citations_openalex: 4
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2025.2576361 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-being-an-influencer"
    year: 2024
    type: book-chapter
    authors: ["Chen Lou", "Tan Hui Yi", "Amelie Lim Jia Yan"]
    title: "Being an Influencer"
    venue: "The Routledge International Handbook of Changes in Human Perceptions and Behaviors"
    pages: "365-378"
    doi: "10.4324/9781003316602-26"
    url: "https://doi.org/10.4324/9781003316602-26"
    citations_openalex: 0
    highly_cited: false
    recent: true
    source: "https://doi.org/10.4324/9781003316602-26 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-charting-new-waters-in"
    year: 2024
    type: journal-article
    authors: ["Chen Lou", "S. Venus Jin"]
    title: "Charting New Waters in Influencer Advertising: Summary of Recent Inquiries"
    venue: "Journal of Interactive Advertising"
    volume: "24"
    issue: "2"
    pages: "103-106"
    doi: "10.1080/15252019.2024.2330254"
    url: "https://doi.org/10.1080/15252019.2024.2330254"
    citations_openalex: 6
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/15252019.2024.2330254 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-i-feel-like-owning"
    year: 2024
    type: journal-article
    authors: ["Quan Xie", "Chen Lou"]
    title: "I Feel Like Owning It! Exploring the Antecedents of Psychological Ownership and Its Impact on Brand Loyalty in Digital Content Marketing"
    venue: "Journal of Interactive Advertising"
    volume: "24"
    issue: "1"
    pages: "48-65"
    doi: "10.1080/15252019.2023.2295258"
    url: "https://doi.org/10.1080/15252019.2023.2295258"
    citations_openalex: 40
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/15252019.2023.2295258 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-local-brands-can-t"
    year: 2024
    type: journal-article
    authors: ["Langcheng Zhang", "Xuan Zhou", "Chen Lou", "Haoran Qiu"]
    title: "Local brands can’t be so gay: the effect of gay imagery explicitness on locally vs. globally positioned brands in China"
    venue: "International Journal of Advertising"
    volume: "45"
    issue: "3"
    pages: "715-743"
    doi: "10.1080/02650487.2024.2432239"
    url: "https://doi.org/10.1080/02650487.2024.2432239"
    citations_openalex: 8
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2024.2432239 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-social-media-influencers-helping"
    year: 2024
    type: journal-article
    authors: ["Chen Lou", "Xuan Zhou", "Qinyue Xu"]
    title: "Social media influencers helping the world? uncovering their advantages and tipping factors in cause-related marketing"
    venue: "International Journal of Advertising"
    volume: "43"
    issue: "8"
    pages: "1315-1341"
    doi: "10.1080/02650487.2024.2348943"
    url: "https://doi.org/10.1080/02650487.2024.2348943"
    citations_openalex: 39
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/02650487.2024.2348943 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-what-is-brand-activism"
    year: 2024
    type: journal-article
    authors: ["Chen Lou", "Eunice Yee Si Goh", "Dianna Chang", "Hui Lei Tan", "Xin Yi Yap", "Xiaoyan Zhang"]
    title: "What Is Brand Activism? Explicating Consumers’ Perceptions of Its Characteristics, Authenticity, and Effectiveness"
    venue: "Journal of Interactive Advertising"
    volume: "24"
    issue: "4"
    pages: "289-302"
    doi: "10.1080/15252019.2024.2346889"
    url: "https://doi.org/10.1080/15252019.2024.2346889"
    citations_openalex: 42
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/15252019.2024.2346889 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-what-else-is-new"
    year: 2024
    type: journal-article
    authors: ["Chen Lou", "Xuan Zhou"]
    title: "What else is new about social media influencers? Uncovering their relation and content strategies, and the downsides of being famous"
    venue: "Frontiers in Psychology"
    volume: "15"
    doi: "10.3389/fpsyg.2024.1437384"
    url: "https://doi.org/10.3389/fpsyg.2024.1437384"
    citations_openalex: 37
    highly_cited: false
    recent: true
    source: "https://doi.org/10.3389/fpsyg.2024.1437384 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2024-when-social-media-gets"
    year: 2024
    type: journal-article
    authors: ["Xuan Zhou", "Chen Lou", "Xun (Irene) Huang"]
    title: "When Social Media Gets Political: How Message–Platform Match Affects Consumer Responses to Brand Activism Advertising"
    venue: "Journal of Advertising"
    volume: "54"
    issue: "3"
    pages: "342-358"
    doi: "10.1080/00913367.2024.2347271"
    url: "https://doi.org/10.1080/00913367.2024.2347271"
    citations_openalex: 20
    highly_cited: false
    recent: true
    source: "https://doi.org/10.1080/00913367.2024.2347271 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2023-do-cultural-orientations-moderate"
    year: 2023
    type: journal-article
    authors: ["Juan Kong", "Chen Lou"]
    title: "Do cultural orientations moderate the effect of online review features on review helpfulness? A case study of online movie reviews"
    venue: "Journal of Retailing and Consumer Services"
    volume: "73"
    pages: "103374"
    doi: "10.1016/j.jretconser.2023.103374"
    url: "https://doi.org/10.1016/j.jretconser.2023.103374"
    citations_openalex: 56
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1016/j.jretconser.2023.103374 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2023-explicating-the-effects-of"
    year: 2023
    type: journal-article
    authors: ["Lou, C.", "Yap, C. N. R.", "Zhou, X.", "Lim, J. A.", "Koh, M. T.", "Tan, A."]
    title: "Explicating the effects of in- vs. out-group membership and collective action framing on social media activism messages"
    venue: "International Journal of Communication"
    highly_cited: false
    recent: false
    note: "Wix lists it as \"Accepted\" (item 42); not found in Crossref or OpenAlex on 2026-12-03; publication status [UNVERIFIED]; initials only from Wix."
    source: "https://louchen1msuedu.wixsite.com/chenlou/research"
    confidence: medium
  - id: "lou-2023-flattering-me-in-the"
    year: 2023
    type: journal-article
    authors: ["Chen Lou", "Xuan Zhou", "Xun (Irene) Huang", "Goh Xin Yun", "Lee Yan Jie", "Loon Kin Tat Bryan", "Por Xin Rong"]
    title: "Flattering Me in the Right Way: Exploring Language Use and Ethnic Cues in Localized Advertising Among Singaporean Consumers"
    venue: "Journal of Interactive Advertising"
    volume: "23"
    issue: "1"
    pages: "55-72"
    doi: "10.1080/15252019.2022.2163858"
    url: "https://doi.org/10.1080/15252019.2022.2163858"
    citations_openalex: 8
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/15252019.2022.2163858 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2023-modeling-the-effects-of"
    year: 2023
    type: journal-article
    authors: ["Xuan Zhou", "Chen Lou"]
    title: "Modeling the Effects of Streamer Characteristics and Platform Affordances in Livestreaming E-Commerce: A Mixed-Methods Approach"
    venue: "Journal of Current Issues & Research in Advertising"
    volume: "45"
    issue: "1"
    pages: "112-139"
    doi: "10.1080/10641734.2023.2252036"
    url: "https://doi.org/10.1080/10641734.2023.2252036"
    citations_openalex: 33
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/10641734.2023.2252036 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2023-realistic-skin-vs-flawless"
    year: 2023
    type: journal-article
    authors: ["Tingting Yang", "Chen Lou", "Edson C. Tandoc"]
    title: "Realistic skin vs. flawless skin: explicating the appeal of retouch-free advertising among Chinese women"
    venue: "International Journal of Advertising"
    volume: "42"
    issue: "8"
    pages: "1315-1351"
    doi: "10.1080/02650487.2022.2164835"
    url: "https://doi.org/10.1080/02650487.2022.2164835"
    citations_openalex: 17
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/02650487.2022.2164835 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2023-transcendent-brand-activism-advertising"
    year: 2023
    type: journal-article
    authors: ["Xuan Zhou", "Chen Lou", "Xun (Irene) Huang"]
    title: "Transcendent Brand Activism Advertising: Explicating the Roles of Color and Message Framing in Advertising Effectiveness"
    venue: "Journal of Advertising"
    volume: "53"
    issue: "2"
    pages: "183-199"
    doi: "10.1080/00913367.2023.2217866"
    url: "https://doi.org/10.1080/00913367.2023.2217866"
    citations_openalex: 62
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/00913367.2023.2217866 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-a-new-era-of"
    year: 2022
    type: journal-article
    authors: ["Liselot Hudders", "Chen Lou"]
    title: "A new era of influencer marketing: Lessons from Recent Inquires and Thoughts on Future Directions"
    venue: "International Journal of Advertising"
    volume: "41"
    issue: "1"
    pages: "1-5"
    doi: "10.1080/02650487.2022.2031729"
    url: "https://doi.org/10.1080/02650487.2022.2031729"
    citations_openalex: 125
    highly_cited: true
    recent: false
    award_note: "Highly Commended Paper Prize, International Journal of Advertising, papers of 2022 (source: Wix research page)"
    source: "https://doi.org/10.1080/02650487.2022.2031729 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-ai-agency-vs-human"
    year: 2022
    type: journal-article
    authors: ["Hyunjin Kang", "Chen Lou"]
    title: "AI agency vs. human agency: understanding human–AI interactions on TikTok and their implications for user engagement"
    venue: "Journal of Computer-Mediated Communication"
    volume: "27"
    issue: "5"
    doi: "10.1093/jcmc/zmac014"
    url: "https://doi.org/10.1093/jcmc/zmac014"
    citations_openalex: 423
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1093/jcmc/zmac014 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-authentically-fake-how-consumers"
    year: 2022
    type: journal-article
    authors: ["Chen Lou", "Siu Ting Josie Kiew", "Tao Chen", "Tze Yen Michelle Lee", "Jia En Celine Ong", "ZhaoXi Phua"]
    title: "Authentically Fake? How Consumers Respond to the Influence of Virtual Influencers"
    venue: "Journal of Advertising"
    volume: "52"
    issue: "4"
    pages: "540-557"
    doi: "10.1080/00913367.2022.2149641"
    url: "https://doi.org/10.1080/00913367.2022.2149641"
    citations_openalex: 678
    highly_cited: true
    recent: false
    award_note: "Finalist, 2023 Journal of Advertising Best Article Award (source: Wix research page)"
    source: "https://doi.org/10.1080/00913367.2022.2149641 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-does-influencer-follower-relationship"
    year: 2022
    type: journal-article
    authors: ["Ilyoung Ju", "Chen Lou"]
    title: "Does Influencer–Follower Relationship Matter? Exploring How Relationship Norms and Influencer–Product Congruence Affect Advertising Effectiveness across Product Categories"
    venue: "Journal of Interactive Advertising"
    volume: "22"
    issue: "2"
    pages: "157-177"
    doi: "10.1080/15252019.2022.2087809"
    url: "https://doi.org/10.1080/15252019.2022.2087809"
    citations_openalex: 63
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/15252019.2022.2087809 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-fostering-consumer-engagement-during"
    year: 2022
    type: journal-article
    authors: ["Chen Lou", "Xuan Zhou", "Xun (Irene) Huang", "Chen Qiu", "Mingquan Yuan"]
    title: "Fostering consumer engagement during an omnipresent victim crisis: understanding the role of values in pandemic-themed advertising"
    venue: "International Journal of Advertising"
    volume: "42"
    issue: "5"
    pages: "890-915"
    doi: "10.1080/02650487.2022.2111830"
    url: "https://doi.org/10.1080/02650487.2022.2111830"
    citations_openalex: 21
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/02650487.2022.2111830 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-influencer-marketing-on-social"
    year: 2022
    type: journal-article
    authors: ["Chen Lou", "Charles R. Taylor", "Xuan Zhou"]
    title: "Influencer Marketing on Social Media: How Different Social Media Platforms Afford Influencer–Follower Relation and Drive Advertising Effectiveness"
    venue: "Journal of Current Issues & Research in Advertising"
    volume: "44"
    issue: "1"
    pages: "60-87"
    doi: "10.1080/10641734.2022.2124471"
    url: "https://doi.org/10.1080/10641734.2022.2124471"
    citations_openalex: 123
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1080/10641734.2022.2124471 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-reviewing-the-commercial-and"
    year: 2022
    type: book-chapter
    authors: ["Chen Lou", "Tiffany Chee", "Xuan Zhou"]
    title: "Reviewing the Commercial and Social Impact of Social Media Influencers"
    venue: "The Dynamics of Influencer Marketing"
    pages: "60-79"
    doi: "10.4324/9781003134176-5"
    url: "https://doi.org/10.4324/9781003134176-5"
    citations_openalex: 24
    highly_cited: false
    recent: false
    source: "https://doi.org/10.4324/9781003134176-5 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2022-the-rosy-world-of"
    year: 2022
    type: journal-article
    authors: ["Liselot Hudders", "Chen Lou"]
    title: "The rosy world of influencer marketing? Its bright and dark sides, and future research recommendations"
    venue: "International Journal of Advertising"
    volume: "42"
    issue: "1"
    pages: "151-161"
    doi: "10.1080/02650487.2022.2137318"
    url: "https://doi.org/10.1080/02650487.2022.2137318"
    citations_openalex: 183
    highly_cited: true
    recent: false
    award_note: "IJA 40th anniversary special issue (source: Wix research page)"
    source: "https://doi.org/10.1080/02650487.2022.2137318 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2021-bots-vs-humans-how"
    year: 2021
    type: journal-article
    authors: ["Chen Lou", "Hyunjin Kang", "Caleb H. Tse"]
    title: "Bots vs. humans: how schema congruity, contingency-based interactivity, and sympathy influence consumer perceptions and patronage intentions"
    venue: "International Journal of Advertising"
    volume: "41"
    issue: "4"
    pages: "655-684"
    doi: "10.1080/02650487.2021.1951510"
    url: "https://doi.org/10.1080/02650487.2021.1951510"
    citations_openalex: 161
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1080/02650487.2021.1951510 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2021-investigating-the-role-of"
    year: 2021
    type: journal-article
    authors: ["Hongfeng Qiu", "Chen Lou"]
    title: "Investigating the role of professional disruption in Chinese journalists’ embrace of public relations: a social identity perspective"
    venue: "Chinese Journal of Communication"
    volume: "15"
    issue: "1"
    pages: "54-74"
    doi: "10.1080/17544750.2021.1951314"
    url: "https://doi.org/10.1080/17544750.2021.1951314"
    citations_openalex: 6
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/17544750.2021.1951314 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2021-navigating-sexual-racism-in"
    year: 2021
    type: journal-article
    authors: ["Ming Wei Ang", "Justin Ching Keng Tan", "Chen Lou"]
    title: "Navigating Sexual Racism in the Sexual Field: Compensation for and Disavowal of Marginality by Racial Minority Grindr Users in Singapore"
    venue: "Journal of Computer-Mediated Communication"
    volume: "26"
    issue: "3"
    pages: "129-147"
    doi: "10.1093/jcmc/zmab003"
    url: "https://doi.org/10.1093/jcmc/zmab003"
    citations_openalex: 38
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1093/jcmc/zmab003 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2021-social-media-influencers-and"
    year: 2021
    type: journal-article
    authors: ["Chen Lou"]
    title: "Social Media Influencers and Followers: Theorization of a Trans-Parasocial Relation and Explication of Its Implications for Influencer Advertising"
    venue: "Journal of Advertising"
    volume: "51"
    issue: "1"
    pages: "4-21"
    doi: "10.1080/00913367.2021.1880345"
    url: "https://doi.org/10.1080/00913367.2021.1880345"
    citations_openalex: 710
    highly_cited: true
    recent: false
    award_note: "Journal of Advertising Best Article of the Year (Wix says 2022); lead article, JA 50th anniversary series (source: Wix research page; year conflicts with A3 plaque note)"
    source: "https://doi.org/10.1080/00913367.2021.1880345 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2021-understanding-the-impact-of"
    year: 2021
    type: journal-article
    authors: ["Liselot Hudders", "Chen Lou", "Marloes de Brabandere"]
    title: "Understanding the impact of influencers’ responses to negative follower comments on the persuasiveness of sponsored Instagram posts"
    venue: "International Journal of Advertising"
    volume: "41"
    issue: "1"
    pages: "178-204"
    doi: "10.1080/02650487.2021.1963554"
    url: "https://doi.org/10.1080/02650487.2021.1963554"
    citations_openalex: 61
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/02650487.2021.1963554 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2021-when-motivations-meet-affordances"
    year: 2021
    type: journal-article
    authors: ["Chen Lou", "Edson C. Tandoc Jr.", "Li Xuan Hong", "Xiang Yuan (Brenda) Pong", "Wan Xin (Rachelle) Lye", "Ngiag Gya (Trisha) Sng"]
    title: "When Motivations Meet Affordances: News Consumption on Telegram"
    venue: "Journalism Studies"
    volume: "22"
    issue: "7"
    pages: "934-952"
    doi: "10.1080/1461670x.2021.1906299"
    url: "https://doi.org/10.1080/1461670x.2021.1906299"
    citations_openalex: 66
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/1461670x.2021.1906299 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-a-sponsorship-disclosure-is"
    year: 2020
    type: journal-article
    authors: ["Chen Lou", "Wenjuan Ma", "Yang Feng"]
    title: "A Sponsorship Disclosure is Not Enough? How Advertising Literacy Intervention Affects Consumer Reactions to Sponsored Influencer Posts"
    venue: "Journal of Promotion Management"
    volume: "27"
    issue: "2"
    pages: "278-305"
    doi: "10.1080/10496491.2020.1829771"
    url: "https://doi.org/10.1080/10496491.2020.1829771"
    citations_openalex: 76
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/10496491.2020.1829771 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-alcohol-brands-being-socially"
    year: 2020
    type: journal-article
    authors: ["Chen Lou", "Saleem Alhabash"]
    title: "Alcohol Brands Being Socially Responsible on Social Media? When and How Warning Conspicuity and Warning Integration Decrease the Efficacy of Alcohol Brand Posts among Under-Drinking-Age Youth"
    venue: "Journal of Interactive Advertising"
    volume: "20"
    issue: "2"
    pages: "148-163"
    doi: "10.1080/15252019.2020.1780651"
    url: "https://doi.org/10.1080/15252019.2020.1780651"
    citations_openalex: 11
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/15252019.2020.1780651 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-curating-luxe-experiences-online"
    year: 2020
    type: journal-article
    authors: ["Quan Xie", "Chen Lou"]
    title: "Curating Luxe Experiences Online? Explicating the Mechanisms of Luxury Content Marketing in Cultivating Brand Loyalty"
    venue: "Journal of Interactive Advertising"
    volume: "20"
    issue: "3"
    pages: "209-224"
    doi: "10.1080/15252019.2020.1811177"
    url: "https://doi.org/10.1080/15252019.2020.1811177"
    citations_openalex: 70
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/15252019.2020.1811177 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-how-social-media-influencers"
    year: 2020
    type: journal-article
    authors: ["Shupei Yuan", "Chen Lou"]
    title: "How Social Media Influencers Foster Relationships with Followers: The Roles of Source Credibility and Fairness in Parasocial Relationship and Product Interest"
    venue: "Journal of Interactive Advertising"
    volume: "20"
    issue: "2"
    pages: "133-147"
    doi: "10.1080/15252019.2020.1769514"
    url: "https://doi.org/10.1080/15252019.2020.1769514"
    citations_openalex: 827
    highly_cited: true
    recent: false
    award_note: "Among most influential AAA journal articles of 2020 (source: Wix research page)"
    source: "https://doi.org/10.1080/15252019.2020.1769514 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-opportunities-and-challenges-professional"
    year: 2020
    type: journal-article
    authors: ["Jerry Crawford", "Jan Lauren Boyles", "Terri Hernandez", "Chen Lou", "Hong Cheng", "David Perlmutter"]
    title: "Opportunities and Challenges: Professional Development Programming in Media and Communication Education"
    venue: "Journalism & Mass Communication Educator"
    volume: "75"
    issue: "4"
    pages: "436-452"
    doi: "10.1177/1077695820926835"
    url: "https://doi.org/10.1177/1077695820926835"
    citations_openalex: 4
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1177/1077695820926835 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-something-social-something-entertaining"
    year: 2020
    type: journal-article
    authors: ["Chen Lou", "Quan Xie"]
    title: "Something social, something entertaining? How digital content marketing augments consumer experience and brand loyalty"
    venue: "International Journal of Advertising"
    volume: "40"
    issue: "3"
    pages: "376-402"
    doi: "10.1080/02650487.2020.1788311"
    url: "https://doi.org/10.1080/02650487.2020.1788311"
    citations_openalex: 449
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1080/02650487.2020.1788311 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-trick-or-drink-offline"
    year: 2020
    type: journal-article
    authors: ["Saleem Alhabash", "Duygu Kanver", "Chen Lou", "Sandi W. Smith", "Pang-Ning Tan"]
    title: "Trick or Drink: Offline and Social Media Hierarchical Normative Influences on Halloween Celebration Drinking"
    venue: "Health Communication"
    volume: "36"
    issue: "14"
    pages: "1942-1948"
    doi: "10.1080/10410236.2020.1808406"
    url: "https://doi.org/10.1080/10410236.2020.1808406"
    citations_openalex: 18
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/10410236.2020.1808406 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2020-which-model-looks-most"
    year: 2020
    type: journal-article
    authors: ["Chen Lou", "Caleb H. Tse"]
    title: "Which model looks most like me? Explicating the impact of body image advertisements on female consumer well-being and consumption behaviour across brand categories"
    venue: "International Journal of Advertising"
    volume: "40"
    issue: "4"
    pages: "602-628"
    doi: "10.1080/02650487.2020.1822059"
    url: "https://doi.org/10.1080/02650487.2020.1822059"
    citations_openalex: 75
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/02650487.2020.1822059 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2019-does-non-hard-sell"
    year: 2019
    type: journal-article
    authors: ["Chen Lou", "Quan Xie", "Yang Feng", "Wonkyung Kim"]
    title: "Does non-hard-sell content really work? Leveraging the value of branded content marketing in brand building"
    venue: "Journal of Product & Brand Management"
    volume: "28"
    issue: "7"
    pages: "773-786"
    doi: "10.1108/jpbm-07-2018-1948"
    url: "https://doi.org/10.1108/jpbm-07-2018-1948"
    citations_openalex: 152
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1108/jpbm-07-2018-1948 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2019-fancying-the-new-rich"
    year: 2019
    type: journal-article
    authors: ["Chen Lou", "Hye Kyung Kim"]
    title: "Fancying the New Rich and Famous? Explicating the Roles of Influencer Content, Credibility, and Parental Mediation in Adolescents’ Parasocial Relationship, Materialism, and Purchase Intentions"
    venue: "Frontiers in Psychology"
    volume: "10"
    doi: "10.3389/fpsyg.2019.02567"
    url: "https://doi.org/10.3389/fpsyg.2019.02567"
    citations_openalex: 637
    highly_cited: true
    recent: false
    source: "https://doi.org/10.3389/fpsyg.2019.02567 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2019-influencer-marketing-how-message"
    year: 2019
    type: journal-article
    authors: ["Chen Lou", "Shupei Yuan"]
    title: "Influencer Marketing: How Message Value and Credibility Affect Consumer Trust of Branded Content on Social Media"
    venue: "Journal of Interactive Advertising"
    volume: "19"
    issue: "1"
    pages: "58-73"
    doi: "10.1080/15252019.2018.1533501"
    url: "https://doi.org/10.1080/15252019.2018.1533501"
    citations_openalex: 5961
    highly_cited: true
    recent: false
    award_note: "2019 Journal of Interactive Advertising Best Article Award; among most influential AAA journal articles of 2019 (source: Wix research + grants pages)"
    source: "https://doi.org/10.1080/15252019.2018.1533501 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2019-investigating-consumer-engagement-with"
    year: 2019
    type: journal-article
    authors: ["Chen Lou", "Sang-Sang Tan", "Xiaoyu Chen"]
    title: "Investigating Consumer Engagement with Influencer- vs. Brand-Promoted Ads: The Roles of Source and Disclosure"
    venue: "Journal of Interactive Advertising"
    volume: "19"
    issue: "3"
    pages: "169-186"
    doi: "10.1080/15252019.2019.1667928"
    url: "https://doi.org/10.1080/15252019.2019.1667928"
    citations_openalex: 328
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1080/15252019.2019.1667928 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2019-plain-packaging-and-tobacco"
    year: 2019
    type: journal-article
    authors: ["Marsoof, A.", "Lou, C.", "Kim, H."]
    title: "Plain packaging and tobacco trade marks: A constitutional and empirical study from Singapore"
    venue: "European Intellectual Property Review"
    volume: "9"
    pages: "555-563"
    highly_cited: false
    recent: false
    note: "Listed only on her Wix research page (item 9) with initials only; no DOI in Crossref on 2026-12-03; co-author full names [UNVERIFIED]."
    source: "https://louchen1msuedu.wixsite.com/chenlou/research"
    confidence: medium
  - id: "lou-2019-the-key-to-360"
    year: 2019
    type: journal-article
    authors: ["Yang Feng", "Quan Xie", "Chen Lou"]
    title: "The Key to 360-Degree Video Advertising: An Examination of the Degree of Narrative Structure"
    venue: "Journal of Advertising"
    volume: "48"
    issue: "2"
    pages: "137-152"
    doi: "10.1080/00913367.2019.1585305"
    url: "https://doi.org/10.1080/00913367.2019.1585305"
    citations_openalex: 89
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/00913367.2019.1585305 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2019-average-sized-models-do"
    year: 2019
    type: journal-article
    authors: ["Chen Lou", "Caleb H. Tse", "May O. Lwin"]
    title: "“Average-Sized” Models Do Sell, But What About in East Asia? A Cross-Cultural Investigation of U.S. and Singaporean Women"
    venue: "Journal of Advertising"
    volume: "48"
    issue: "5"
    pages: "512-531"
    doi: "10.1080/00913367.2019.1668890"
    url: "https://doi.org/10.1080/00913367.2019.1668890"
    citations_openalex: 24
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/00913367.2019.1668890 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2018-pathways-to-virality-psychophysiological"
    year: 2018
    type: journal-article
    authors: ["Saleem Alhabash", "Nasser Almutairi", "Chen Lou", "Wonkyung Kim"]
    title: "Pathways to Virality: Psychophysiological Responses Preceding Likes,Shares, Comments, and Status Updates on Facebook"
    venue: "Media Psychology"
    volume: "22"
    issue: "2"
    pages: "196-216"
    doi: "10.1080/15213269.2017.1416296"
    url: "https://doi.org/10.1080/15213269.2017.1416296"
    citations_openalex: 95
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/15213269.2017.1416296 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2018-platform-swinging-in-a"
    year: 2018
    type: journal-article
    authors: ["Edson C Tandoc", "Chen Lou", "Velyn Lee Hui Min"]
    title: "Platform-swinging in a poly-social-media context: How and why users navigate multiple social media platforms"
    venue: "Journal of Computer-Mediated Communication"
    volume: "24"
    issue: "1"
    pages: "21-35"
    doi: "10.1093/jcmc/zmy022"
    url: "https://doi.org/10.1093/jcmc/zmy022"
    citations_openalex: 203
    highly_cited: true
    recent: false
    source: "https://doi.org/10.1093/jcmc/zmy022 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2017-understanding-non-profit-and"
    year: 2017
    type: journal-article
    authors: ["Chen Lou", "Saleem Alhabash"]
    title: "Understanding Non-Profit and For-Profit Social Marketing on Social Media: The Case of Anti-Texting While Driving"
    venue: "Journal of Promotion Management"
    volume: "24"
    issue: "4"
    pages: "484-510"
    doi: "10.1080/10496491.2017.1380109"
    url: "https://doi.org/10.1080/10496491.2017.1380109"
    citations_openalex: 20
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/10496491.2017.1380109 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2016-does-being-a-jerk"
    year: 2016
    type: journal-article
    authors: ["Shupei Yuan", "John C. Besley", "Chen Lou"]
    title: "Does being a jerk work? Examining the effect of aggressive risk communication in the context of science blogs"
    venue: "Journal of Risk Research"
    volume: "21"
    issue: "4"
    pages: "502-520"
    doi: "10.1080/13669877.2016.1223159"
    url: "https://doi.org/10.1080/13669877.2016.1223159"
    citations_openalex: 21
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/13669877.2016.1223159 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2016-press-nationalism-emerges-in"
    year: 2016
    type: journal-article
    authors: ["Chen Lou", "Carson B. Wagner", "Hong Cheng"]
    title: "Press nationalism emerges in pollution disaster reporting"
    venue: "Newspaper Research Journal"
    volume: "37"
    issue: "2"
    pages: "124-137"
    doi: "10.1177/0739532916648958"
    url: "https://doi.org/10.1177/0739532916648958"
    citations_openalex: 2
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1177/0739532916648958 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2016-saw-it-on-facebook"
    year: 2016
    type: journal-article
    authors: ["Saleem Alhabash", "Anna R. McAlister", "Wonkyung Kim", "Chen Lou", "Carie Cunningham", "Elizabeth Taylor Quilliam", "Jef I. Richards"]
    title: "Saw It on Facebook, Drank It at the Bar! Effects of Exposure to Facebook Alcohol Ads on Alcohol-Related Behaviors"
    venue: "Journal of Interactive Advertising"
    volume: "16"
    issue: "1"
    pages: "44-58"
    doi: "10.1080/15252019.2016.1160330"
    url: "https://doi.org/10.1080/15252019.2016.1160330"
    citations_openalex: 44
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1080/15252019.2016.1160330 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2015-alcohol-s-getting-a"
    year: 2015
    type: journal-article
    authors: ["Saleem Alhabash", "Anna R. McAlister", "Elizabeth Taylor Quilliam", "Jef I. Richards", "Chen Lou"]
    title: "Alcohol's Getting a Bit More Social: When Alcohol Marketing Messages on Facebook Increase Young Adults’ Intentions to Imbibe"
    venue: "Mass Communication and Society"
    volume: "18"
    issue: "3"
    pages: "350-375"
    doi: "10.1080/15205436.2014.945651"
    url: "https://doi.org/10.1080/15205436.2014.945651"
    citations_openalex: 135
    highly_cited: true
    recent: false
    award_note: "2016 Mass Communication and Society Article of the Year (source: Wix research + grants pages)"
    source: "https://doi.org/10.1080/15205436.2014.945651 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2015-from-clicks-to-behaviors"
    year: 2015
    type: journal-article
    authors: ["Saleem Alhabash", "Anna R. McAlister", "Chen Lou", "Amy Hagerstrom"]
    title: "From Clicks to Behaviors: The Mediating Effect of Intentions to Like, Share, and Comment on the Relationship Between Message Evaluations and Offline Behavioral Intentions"
    venue: "Journal of Interactive Advertising"
    volume: "15"
    issue: "2"
    pages: "82-96"
    doi: "10.1080/15252019.2015.1071677"
    url: "https://doi.org/10.1080/15252019.2015.1071677"
    citations_openalex: 182
    highly_cited: true
    recent: false
    award_note: "2015 Journal of Interactive Advertising Best Article Award (source: Wix research + grants pages)"
    source: "https://doi.org/10.1080/15252019.2015.1071677 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2015-presence-or-absence-of"
    year: 2015
    type: book-chapter
    authors: ["Sean B. Cash", "Anna R. McAlister", "Chen Lou"]
    title: "Presence or Absence of Unit Price Display and Its Influence on Snack Food Choices"
    venue: "Developments in Marketing Science: Proceedings of the Academy of Marketing Science"
    pages: "179-182"
    doi: "10.1007/978-3-319-19428-8_49"
    url: "https://doi.org/10.1007/978-3-319-19428-8_49"
    citations_openalex: 1
    highly_cited: false
    recent: false
    source: "https://doi.org/10.1007/978-3-319-19428-8_49 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2013-alcohol-s-getting-a"
    year: 2013
    type: conference-paper
    authors: ["Saleem Alhabash", "Anna R. McAlister", "Jef I. Richards", "Elizabeth T. Quilliam", "Chen Lou"]
    title: "Alcohol’s Getting a Bit More Social: When Alcohol Marketing Messages on Facebook Motivate Young Adults to Imbibe"
    venue: "Proceeding for the 2nd Annual International Conference on Journalism & Mass Communications (JMComm 2013)"
    doi: "10.5176/2301-3710_jmcomm13.15"
    url: "https://doi.org/10.5176/2301-3710_jmcomm13.15"
    citations_openalex: 0
    highly_cited: false
    recent: false
    source: "https://doi.org/10.5176/2301-3710_jmcomm13.15 (Crossref + OpenAlex)"
    confidence: high
  - id: "lou-2011-news-framing-of-the"
    year: 2011
    type: thesis
    authors: ["Chen Lou"]
    title: "News Framing of the 1984 Bhopal Gas Leak in India and the 2010 BP Oil Spill in the Gulf of Mexico: A Content Analysis"
    venue: "Ohio University (MS thesis), OhioLink ETD Center"
    citations_openalex: 5
    highly_cited: false
    recent: false
    note: "MS thesis record in OpenAlex (title and year only). MS at Ohio University 2009-2011 per Wix home page. Identity medium-high."
    source: "https://api.openalex.org/works?filter=author.id:A5031499110"
    confidence: medium
```

## 6. Grants, awards, honours, editorial roles, service

Source for this whole section: https://louchen1msuedu.wixsite.com/chenlou/grants and /service (fetched 2026-12-03, unchanged from 2026-12-02), confidence high for what the page says, medium for currency (page is dated; many entries end 2025). A3 has the same data in full in `03-content-inventory.md`; a trimmed version is kept here for cross-checking. AI Singapore grant corroborated at the AI Singapore page below.

```yaml
grants:
  - {title: "Preparing for the Era of AI-powered Synthetic Advertising: Theoretical Development, Practical and Policy Recommendations", funder: "AI Singapore (AI Governance grant call 2022)", role: PI, period: "2022-2025", amount: "S$299,904.80", source: "https://aisingapore.org/preparing-for-the-era-of-ai-powered-synthetic-advertising-theoretical-development-practical-and-policy-recommendations/", confidence: high}
  - {title: "Leveraging Social Media Influencers and Artificial Intelligence for Psychosocial wellbeing Interventions among the Elderly", funder: "MOE AcRF Tier 1 Thematic Grant", role: PI, period: "2022-2025", amount: "S$100,000.00", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "Social Science & Humanities Research (SSHR) 2025 Seed grant", role: PI, period: "2022-2024", amount: "S$20,000.00", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "Social Science & Humanities Research (SSHR) 2025 Seed grant", role: Co-PI, period: "2022-2024", amount: "S$20,000.00", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "A Longitudinal Assessment of Children's Advertising Guidelines on Child Food Consumption and Preferences in Singapore", funder: "National Medical Research Council (NMRC)", role: Co-PI, period: "2022-2025", amount: "S$424,800.00", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "The Impact of New Media Use on Subjective Well-being among the Elderly: from the Perspective of Social Support", funder: "The National Social Science Fund of China", role: Co-PI, period: "2021-2026", amount: "RMB 200,000", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "AAA Association Research Fellowship", funder: "American Academy of Advertising", role: PI, period: "2021-2022", amount: "US$2,824", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "Navigating Online Advertising and Artificial Intelligence", funder: "CoHASS Incentive Scheme", role: PI, period: "2020-2022", amount: "S$3,000", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "Redefining parasocial relationship in social media marketing and ensuring adequate consumer protection", funder: "MOE AcRF Tier 1", role: PI, period: "2019-2022", amount: "S$66,640", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "AAA Association Research Fellowship", funder: "American Academy of Advertising", role: PI, period: "2019-2020", amount: "US$2,000", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}
  - {title: "NTU Start-up Grant", role: PI, period: "2017-2020", amount: "S$35,000", source: "https://louchen1msuedu.wixsite.com/chenlou/grants", confidence: medium}

awards:   # all from Wix grants page unless noted
  - {year: 2023, title: "Highly Commended Paper Award, International Journal of Advertising (articles published in 2022)"}
  - {year: 2023, title: "Top Faculty Paper Award, Open Research Competition, Advertising Division, AEJMC"}
  - {year: 2022, title: "Journal of Advertising Best Article Award", note: "Wix says 2022; A3 reports a plaque that says 2023: conflict, ask owner"}
  - {year: 2022, title: "Top Faculty Paper Award, Open Research Competition, Advertising Division, AEJMC (Detroit)"}
  - {year: 2021, title: "Mary Alice Shaver Promising Professor Award, American Academy of Advertising", extra_source: "https://aisingapore.org/preparing-for-the-era-of-ai-powered-synthetic-advertising-theoretical-development-practical-and-policy-recommendations/ and https://2025aaaconference.sched.com/chenlou"}
  - {year: 2021, title: "Outstanding Reviewer Award, Journal of Interactive Advertising (AAA)"}
  - {year: 2019, title: "Journal of Interactive Advertising Best Article Award (also among AAA journals' most influential articles of 2019)"}
  - {year: 2016, title: "Mass Communication and Society Article of the Year"}
  - {year: 2016, title: "Rasmussen Scholarship, Michigan State University"}
  - {year: 2015, title: "Journal of Interactive Advertising Best Article Award"}
  - {year: 2015, title: "Outstanding Doctoral Student Award, Dept of Advertising and Public Relations, Michigan State University"}
  - {year: 2014, title: "Top Poster Award, ComSHER Division, AEJMC (Montreal)"}
  - {year: 2014, title: "Marie Louise Gephart Donnell Scholarship, Dept of Advertising and Public Relations, MSU"}
  - {year: "2019-2022", title: "Awards under her supervision: AEJMC Top Student Paper 2022 (CTM Division) and 2020 (LGBTQ Interest Group); Top Research FYP Award 2020 (WKWSCI); NTU URECA 2019 (2nd Best poster, 1st peer assessment, 1st Most popular poster, Social Sciences)"}
  - {note: "The 2025 'Best Purpose Paper' plaque A3 mentions is on no web page I found: [NOT FOUND] online."}
# Verified externally: the Mary Alice Shaver award exists (AAA Career Awards https://www.aaasite.org/other describes it); the list of winners naming her for 2021 was not found on an AAA page, so her own pages are the only source for the year. Confidence medium.

editorial_roles:   # source https://louchen1msuedu.wixsite.com/chenlou/service
  associate_editor:
    - {journal: "International Journal of Advertising", period: "2022-present"}
    - {journal: "Journal of Interactive Advertising", period: "2021-present"}
  editorial_review_board:
    - {journal: "Journal of Advertising", period: "2022-present"}
    - {journal: "Journal of Advertising Research", period: "2022-present"}
    - {journal: "Journal of Current Issues & Research in Advertising", period: "2021-present"}
  special_issue_guest_editor:
    - "Lou, C. & Jin, V. Untapped and Understudied Issues in Influencer Advertising, Journal of Interactive Advertising (call: https://think.taylorandfrancis.com/special_issues/untapped-understudied-issues-influencer-advertising/); a 2024 JIA editorial by Lou & Jin ('Charting New Waters in Influencer Advertising', doi 10.1080/15252019.2024.2330254) may belong to it, link [UNVERIFIED]; Wix says 'In Progress'."
    - "Chen, H., Wang, Y., Lou, C. & Lee, Y. New Technologies in Advertising Research and Practice, Journal of Business Research (call: https://journals.elsevier.com/journal-of-business-research/call-for-papers/new-technologies-in-advertising-research-and-practice); Wix says 'In Progress'."
    - "Hudders, L. & Lou, C. (2022). Future Trends in Influencer Marketing, International Journal of Advertising (closed); editorial doi 10.1080/02650487.2022.2031729."
  committees:
    - {role: "Chair, Global and Multicultural Committee, American Academy of Advertising", period: "2023-present"}
    - {role: "Executive Committee, Advertising Division, AEJMC", period: "2022-present", extra_source: "https://community.aejmc.org/advertisingdivision/committee/officers506424 (search listing, page not read)"}
    - {role: "International Liaison, Information Systems Division, ICA", period: "2019-2022"}
    - {role: "Central Secretariat and Controller, Asia Pacific Advertising Symposium, NTU", period: "2018-2019"}
    - {role: "Member, AEJMC Presidential Task Force on Careers", period: "2017-2019"}
    - {role: "Assistant Research Chair, AEJMC Graduate Student Interest Group", period: "2015-2016"}
  ad_hoc_reviewer_for: [Journal of Interactive Marketing, Journal of Business Research, Journal of Retailing and Consumer Services, Journal of Computer-Mediated Communication, Media Psychology, Computers in Human Behavior, Journalism & Mass Communication Quarterly, Journal of Broadcasting & Electronic Media, Environmental Communication, Journal of the Association for Information Science and Technology, Health Communication, Journal of Marketing Communications, Journal of Customer Behaviour, Journal of Marketing Management, International Marketing Review, Journal of Research in Interactive Marketing, Big Data & Society, Journal of Organizational Computing and Electronic Commerce, Chinese Journal of Communication, Asian Journal of Communication, Social Media and Society]
  conference_reviewer: ["ICA (2014-present)", "AEJMC (2015-present; discussant, Ad Division 2020)", "AAA (2019-present)", "AMA Marketing and Public Policy Conference (2018-present)"]
  confidence: high   # for what the Wix service page says; currency medium
```

## 7. Media coverage and engagement

Method: her own Wix "Media Coverage" page (https://louchen1msuedu.wixsite.com/chenlou/about-3, 18 items, fetched 2026-12-03) plus NTU WKWSCI news mirrors, CNA, Zaobao and NTU Research Hub pages that I opened. `verified` says what I actually read. Chinese-language items are marked `language: zh`. Thumbnails are `og:image` URLs found on the page (no image downloaded). Confidence high = page opened and she is named or is the author; medium = listed on her Wix page but the page did not open or does not name her.

```yaml
media:
  - date: 2015-02-09
    outlet: Daily Mail Online
    headline: "Facebook really CAN drive you to drink: Researchers find those who comment on alcohol related posts more likely to fancy a tipple"
    url: http://www.dailymail.co.uk/sciencetech/article-2946647/Facebook-really-drive-drink-Researchers-comment-alcohol-related-posts-likely-drink.html
    language: en
    type: article
    role: "Coverage of her co-authored study (Alhabash, McAlister, Quilliam, Richards, Lou; Mass Communication and Society 2015); page quotes Alhabash, not her"
    thumbnail: null
    verified: "page opened 2026-12-03"
    confidence: medium
  - date: 2016-05-29
    outlet: Forbes (David DiSalvo)
    headline: "Alcohol ads on social media encourage drinking (But what's an alcohol ad on social media?)"
    url: https://www.forbes.com/sites/daviddisalvo/2016/05/29/alcohol-ads-on-social-media-encourage-drinking-but-whats-an-alcohol-ad-on-social-media/
    language: en
    type: article
    role: "Coverage of her co-authored alcohol-ad research"
    thumbnail: null
    verified: "listed on her Wix page only; HTTP 403 to my fetcher"
    confidence: medium
  - date: 2018-02-18
    outlet: Lianhe Zaobao 联合早报 (p. 5)
    headline: "公积金会员可看视频查询存款"
    url: http://www.zaobao.com.sg/znews/singapore/story20180218-835906
    language: zh
    type: article
    role: "Quoted expert: NTU WKWSCI assistant professor, on personalised CPF videos"
    thumbnail: https://static.zaobao.com.sg/s3fs-public/styles/article_large_crop/public/images/201802/20180218/ZB_0218_CJ_doc6ywojzs781ukxmnuhnt_17213358_lipsin.jpg
    verified: "page opened 2026-12-03; the Chinese characters for her name in this article are not her name (user)"
    confidence: high
  - date: 2018-05-03
    outlet: CNA (Channel NewsAsia) Commentary
    headline: "Commentary: Live life without having to prove it on social media"
    url: https://www.channelnewsasia.com/news/commentary/commentary-live-life-without-having-to-prove-it-on-social-media-10193936
    language: en
    type: op-ed (she is the author)
    mirror: https://www.ntu.edu.sg/wkwsci/news-events/news/detail/-commentary-live-life-without-having-to-prove-it-on-social-media
    thumbnail: https://dam.mediacorp.sg/image/upload/s--T2g5QTNV--/c_fill,g_auto,h_676,w_1200/f_auto,q_auto/marty-martinez.jpg?itok=O89iPBbs
    verified: "page opened 2026-12-03; byline Chen Lou; NTU mirror says Asst Prof Chen Lou, teaches consumer behaviour at WKWSCI"
    confidence: high
  - date: 2018-08-01
    outlet: Institute for Public Relations
    headline: "Understanding non-profit and for-profit social marketing on social media"
    url: https://instituteforpr.org/understanding-non-profit-and-for-profit-social-marketing-on-social-media/
    language: en
    type: research summary (her paper Lou & Alhabash, Journal of Promotion Management)
    thumbnail: null
    verified: "listed on her Wix page only; HTTP 403 to my fetcher"
    confidence: medium
  - date: 2019-09-19
    outlet: Lianhe Zaobao 联合早报 (p. 4)
    headline: "职总英康与公积金局弄巧反拙？ 两广告被指刻意丑化年长者惹非议"
    url: https://www.zaobao.com.sg/news/singapore/story20190919-990211
    language: zh
    type: article
    role: "Quoted expert: NTU WKWSCI assistant professor, on NTUC Income and CPF Board ads and filial piety"
    mirror: https://www.ntu.edu.sg/wkwsci/news-events/news/detail/-have-ads-by-ntuc-income-and-cpf-board-backfired-two-ads-accused-of-vilifying-elderly   # English title "Have ads by NTUC Income and CPF Board backfired? Two ads accused of vilifying elderly"
    thumbnail: https://static.zaobao.com.sg/s3fs-public/styles/article_large_crop/public/images/201909/20190919/ZB_1909_CJ_doc775qrwz8ffl1j313ihx0_18202456_pansy.jpg
    verified: "page opened 2026-12-03; NTU mirror opened; the Chinese characters for her name in this article are not her name (user)"
    confidence: high
  - date: 2020-07-29
    outlet: American Academy of Advertising, "The AAA Podcast" (YouTube, channel AAA Communication)
    headline: "The AAA Podcast: 2019 Journal of Interactive Advertising Best Article"
    url: https://www.youtube.com/watch?v=fznNH3Ok28o
    language: en
    type: video / podcast
    thumbnail: https://i.ytimg.com/vi/fznNH3Ok28o/hqdefault.jpg
    verified: "YouTube oEmbed title and channel read 2026-12-03; date from her Wix page (July 29, 2020); guest identity assumed from her Wix listing"
    confidence: medium
  - date: 2020-07-30
    outlet: Forbes (Charles R. Taylor column)
    headline: "Is COVID making marketing influencers more influential?"
    url: https://www.forbes.com/sites/charlesrtaylor/2020/07/30/is-covid-making-marketing-influencers-more-influential/
    language: en
    type: article (column by co-author)
    thumbnail: null
    verified: "listed on her Wix page only; HTTP 403 to my fetcher"
    confidence: medium
  - date: 2020-07-31
    outlet: CNA
    headline: "From handmade soap to kombucha: How small businesses get their start on Instagram"
    url: https://www.channelnewsasia.com/news/singapore/small-businesses-on-instagram-retailers-shoppers-12957760
    language: en
    type: article
    role: "Quoted: 'Dr Chen Lou, who is Assistant Professor of Integrated Marketing Communication at the Wee Kim Wee School'"
    thumbnail: https://dam.mediacorp.sg/image/upload/s---PQ7mw9I--/c_fill,g_auto,h_676,w_1200/f_auto,q_auto/mira-singapore-instagram-soap-business.jpg?itok=YUHCoz9v
    verified: "page opened 2026-12-03"
    confidence: high
  - date: 2021-04-08
    outlet: MediaCorp Channel 8 (8world), 狮城有约
    headline: "十分访谈：虚拟网红"
    url: null     # 8world URL [NOT FOUND]; NTU mirror titled 'Interview: Rise of virtual influencers', published 09 Apr 2021: https://www.ntu.edu.sg/wkwsci/news-events/news/detail/inteview-rise-of-virtual-influencers (search listing; returned 404 to my fetch)
    language: zh
    type: TV interview (about 10 min live per NTU summary)
    verified: "title and date from her Wix page; NTU mirror seen only in search results"
    confidence: medium
  - date: 2021-07-16
    outlet: MediaCorp Channel 8 (8world), Frontline Connects S2 livestream
    headline: "【直播】前线开讲2 Frontline Connects S2：社交媒体：“好东西”？“坏东西”？ (English on NTU: Social media is 'poison'?)"
    url: https://www.youtube.com/watch?v=diJlRp222a4
    language: zh
    type: panel / livestream
    mirror: https://www.ntu.edu.sg/wkwsci/news-events/news/detail/frontline-connects-2-social-media-is-poison
    thumbnail: https://i.ytimg.com/vi/diJlRp222a4/hqdefault.jpg
    verified: "YouTube oEmbed read; NTU page (15 Jul 2021) names Asst Prof Chen Lou as a panellist, show 'Friday 9pm' = 16 Jul 2021"
    confidence: high
  - date: 2021-09-07
    outlet: MediaCorp Channel 8 (8world), 狮城有约
    headline: "虚实新维度：虚拟网红现象"
    url: https://www.8world.com/stories/hello-singapore/virtual-influencer-phenomenon-1581911
    language: zh
    type: TV news feature (about 8 min per NTU summary)
    mirror: https://www.ntu.edu.sg/wkwsci/news-events/news/detail/the-virtual-influencers-phenomenon   # NTU item dated 06 Sep 2021 (search listing)
    thumbnail: null
    verified: "from her Wix page; URL returned 404 to my fetcher on 2026-12-03 (may have moved)"
    confidence: medium
  - date: 2021-09-24
    outlet: American Academy of Advertising, "AAA Pathfinders"
    headline: "AAA Pathfinders Interview"
    url: null
    language: en
    type: interview
    verified: "her Wix page only; no URL there"
    confidence: low
  - date: 2021-10-08
    outlet: MediaCorp CAPITAL 958 (radio), 城市频道 城市早点名
    headline: "Live interview, 城市早点名"
    url: https://fb.watch/8vE9KUhYR-/
    language: zh
    type: live radio interview (video on Facebook)
    verified: "link from her Wix page; not opened"
    confidence: medium
  - date: 2021-10-22
    outlet: MediaCorp Channel 8 (8world), 焦点
    headline: "“老外”网红在中国闯出一片天"
    url: https://www.8world.com/stories/focus/foreigner-influencers-in-china-1624486
    language: zh
    type: TV news feature
    thumbnail: null
    verified: "from her Wix page; URL returned 404 to my fetcher"
    confidence: medium
  - date: 2021-11-05
    outlet: Deutsche Welle (DW)
    headline: "Why does influencer marketing work?"
    url: https://www.dw.com/en/why-does-influencer-marketing-work/av-59731632
    language: en
    type: video interview
    thumbnail: https://static.dw.com/image/59731075_6.jpg
    verified: "page opened; page text does not name her (video); listed on her Wix page"
    confidence: medium
  - date: 2022-06-06
    outlet: MediaCorp Channel 8 (8world), 狮城有约
    headline: "玩转新潮：银发族短视频热潮 (granfluencers on TikTok)"
    url: https://www.8world.com/stories/hello-singapore/new-trends-senior-citizens-in-social-media-1828426
    language: zh
    type: TV news feature
    thumbnail: null
    verified: "from her Wix page; URL returned 404 to my fetcher"
    confidence: medium
  - date: 2022-10-16
    outlet: CNA
    headline: "Hundreds of sponsorships, thousands of followers: Why brands are turning to computer-generated influencers"
    url: https://www.channelnewsasia.com/business/brands-computer-generated-artificial-intelligence-virtual-influencers-2999206
    language: en
    type: article
    role: "Quoted: virtual influencers are 'safer choices' than human influencers who may be involved in scandals"
    mirror: https://www.ntu.edu.sg/wkwsci/news-events/news/detail/hundreds-of-sponsorships-thousands-of-followers-why-brands-are-turning-to-computer-generated-influencers
    thumbnail: "https://dam.mediacorp.sg/image/upload/s--zGgU4Pdx--/c_fill,g_auto,h_676,w_1200/f_auto,q_auto/v1/mediacorp/cna/image/2022/10/10/hero image comp.jpg?itok=KJBQY0uV"
    verified: "both pages opened 2026-12-03"
    confidence: high
  - date: 2024-03-15
    outlet: NTU Research Hub (NTU news)
    headline: "Virtual influencers bring brands to life"
    url: https://www.ntu.edu.sg/research/research-hub/news/detail/virtual-influencers-bring-brands-to-life
    language: en
    type: university research feature (her JA 2022 paper 'Authentically Fake?')
    thumbnail: https://www.ntu.edu.sg/media/images/librariesprovider108/default-album/vr.jpg?sfvrsn=cad7733c_1
    verified: "page opened 2026-12-03; 'Assoc Prof Lou Chen ... first author'"
    confidence: high

media_gaps:
  searched_not_found:   # as of 2026-12-03, WebSearch only; no outlet search boxes used
    - "The Straits Times / Sunday Times: no article quoting her found (NTU WKWSCI mirrors of ST items on influencers named other faculty, e.g. 2019-04-08 'More influencers tapped to promote government schemes' quotes lecturer Wong Pei Wen, NOT her)"
    - "TODAY, Mothership, Business Times: nothing found"
    - "2023-2026 news quotes: none found beyond the 2024 NTU feature. The NTU WKWSCI 'Faculty News and Highlights' first page (17 items) did not mention her."
    - "Podcasts other than the 2020 AAA Podcast; keynotes and invited talks: no list found (CV not read)"
  rejected_as_not_naming_her:   # opened and checked; keep out of the media list
    - https://www.depaul.edu/news/beyond-the-buzz
    - https://www.xjtlu.edu.cn/en/news/2026/05/shaping-digital-influence-ibss-seminar-delves-into-social-media-content-strategy   # speaker is Prof Chen Xingyu
    - https://ntu.edu.sg/business/news-events/news/story-detail/ai-and-hyper-personalisation--transforming-consumer-engagement
    - https://ntu.edu.sg/news/detail/how-brands-can-reach-out-to-digital-natives-ntu-panel-discussion
    - https://www.ntu.edu.sg/ncmt/knowledge-hub
```

## 8. Teaching (NTU and MSU)

Source: https://louchen1msuedu.wixsite.com/chenlou/teaching (fetched 2026-12-03). No years given; current-semester assignment [UNVERIFIED]. Course codes may have changed. Confidence high for the list as written on Wix, medium for currency. A short "teaches consumer behaviour / advertising and consumer psychology" statement is also in the NTU 2018 commentary mirror and the CNA 2022 article.

```yaml
teaching:
  - {code: CI7109, title: "Advertising Theory & Consumer Psychology", level: "MA/PhD", institution: NTU}
  - {code: CS4074, title: "Consumer Behavior", level: undergraduate, institution: NTU}
  - {code: CS4032, title: "Communication Campaigns", level: undergraduate, institution: NTU}
  - {code: CS2008, title: "Fundamentals of Research", level: undergraduate, institution: NTU}
  - {code: CS2102, title: "Introduction to Advertising, Society and Consumer Analytics", level: undergraduate, institution: NTU}
  - {code: "CS4004", title: "Final Year Project (Research)", level: undergraduate, institution: NTU}
  - {code: "CS4004", title: "Final Year Project (Campaigns)", level: undergraduate, institution: NTU}
  - {code: ADV430, title: "Social Marketing Strategy & Practice", role: Instructor, institution: "Michigan State University"}
  - {code: ADV436, title: "Promotion & Sponsorships", role: Instructor, institution: "Michigan State University"}
```

## 9. Chinese name

**陈楼**, given by the user on 2026-12-03. No web source was found for the characters; the user is the authority.

```yaml
chinese_name:
  characters: "陈楼"
  source: "user-supplied"
  notes:
    - "An earlier draft used a different name taken from two newspaper articles. That was wrong and is removed. The articles stay only as media coverage."
    - "The 2018-02-18 and 2019-09-19 Zaobao stories stay as media coverage (section 7), but the Chinese characters printed there for her name are not her name (user, 2026-12-03). Do not copy any name from those articles."
    - "Keep 'Lou, C.' in citations as filed by journals. Do not split or reorder the name."
    - "Wix site, NTU directory and Google Scholar use 'Chen Lou'; the NTU 2024 feature uses 'Lou Chen'."
chinese_language_coverage:   # see section 7 for URLs
  - "Zaobao 2018-02-18, 2019-09-19"
  - "MediaCorp Channel 8 / 8world: 2021-04-08, 2021-07-16 (Frontline Connects), 2021-09-07, 2021-10-22, 2022-06-06"
  - "MediaCorp CAPITAL 958 radio 2021-10-08"
```

## 10. Team and lab

```yaml
lab:
  name: "Digital Advertising and Consumer Psychology (DACP) Lab"
  host: "Centre for Information Integrity and the Internet (IN-cube), NTU"
  url: https://www.ntu.edu.sg/incube/about-us/our-labs/dacp
  pi: Chen Lou
  members_listed_on_page: none
  confidence: high
students:   # source https://louchen1msuedu.wixsite.com/chenlou/students (fetched 2026-12-03)
  phd:
    - {name: "Xu Duan", period: "2018-2022", note: "co-author of 'Vlog my life' (IJA 2025)"}
    - {name: "Xuan Zhou", period: "2020-2024", note: "listed as affiliated with Singapore University of Social Sciences in 2026 Crossref records; heavy co-author (see publications)"}
  masters:
    - {name: "Tingting Yang", note: "co-author of 'Realistic skin vs. flawless skin' (IJA 2023); Master of Communication Studies"}
    - {name: "Yufeng Song", role: "co-supervised"}
  confidence: high   # for the Wix list; currency unknown
recent_ntu_co_authors_2025_2026:   # Crossref affiliation WKWSCI; roles (RA/PhD/MA) [UNVERIFIED], do not label them as students
  source: "Crossref author metadata for 10.1080/02650487.2026.2694293, 10.1080/00913367.2026.2652377, 10.1080/02650487.2026.2679840, 10.4324/9781003567523-10"
  names: [Zhuoman Li, Lening Wang, Diotima Chattoraj, Ying Yi Ng, Mingxi Sun, Jiayue Sun, Misa Tan, Yupar Tin Win, Elison Ai Ching Lim, Tao Chen, Edson C. Tandoc Jr., Hyunjin Kang]
```

## 11. Gaps, risks, hand-offs

- Not found: Scopus Author ID; Instagram; own YouTube channel; Academia.edu; verified X account; Google Scholar h-index and i10 (CAPTCHA); promotion date; PhD thesis title and advisor; list of keynotes and invited talks; podcasts other than 2020 AAA; Straits Times, TODAY, Mothership, Business Times items; a public Chinese-language NTU page.
- Blocked to my fetcher (not circumvented): Google Scholar (CAPTCHA), dr.ntu.edu.sg (WAF), ResearchGate (403), LinkedIn (999), X (402), Forbes and Institute for PR (403), NTU Pure demo (host down). NTU faculty directory is JS-rendered. The next person can open these by hand.
- Stale data to fix before use: Wix research list shows 'Conditional accept' for papers now published; DACP lab page and AI Singapore page still say Assistant Professor; Wix awards year for JA Best Article conflicts with A3's plaque note; Wix grants end 2022-2026 (currency unknown).
- Metrics: OpenAlex (12,561 citations, h 33) vs Google Scholar summary (14,730): different counters; choose one source per number and print it on the page.
- Rights: her own Wix text and photo are hers; media thumbnails (CNA, Zaobao, DW, YouTube) belong to the outlets, so link out rather than copy.
- I did not read the unapproved CV file. I wrote nothing outside `_planning/`; scratch files are in the session scratchpad only.

## 12. Retrieval log

- 2026-12-03: OpenAlex author A5031499110 and works list (pages 1-2); Crossref per-DOI lookups; ORCID public API; Wix site (home + 7 pages, compared with 2026-12-02 copies, identical); Zaobao x2; CNA x3; NTU WKWSCI news x8; NTU Research Hub; DW; Daily Mail; AI Singapore; DACP lab page; YouTube oEmbed x2; AAA 2025 Sched page.
- WebSearch queries (about 20) covered NTU profile, Scholar, ORCID/Scopus, ResearchGate, LinkedIn, X, Instagram/YouTube/Academia, Zaobao/ST/TODAY/BT/Mothership, podcasts/keynotes.
