# Chen Lou Studio

A visual editor for [profchenlou.github.io](https://profchenlou.github.io) that runs on your own computer. You edit the real pages in place, save the changes on your computer, preview them, and publish them to GitHub when you are ready. GitHub Pages then rebuilds the public website.

Studio is used by two people independently, each on their own computer with their own GitHub account: Prof. Chen Lou (content) and Manan Sethia (maintenance). The GitHub repository `profchenlou/profchenlou.github.io` (branch `main`) is the shared copy; Studio never talks to the other person's computer.

---

## Part 1: Quick guide

### Start

- **Mac:** double-click **Start Chen Lou Studio.command**.
- **Windows:** double-click **start.bat**.
- **Linux or a Mac terminal:** run `./start.sh`.

Keep the window that opens running while you edit. The editor opens in your browser at <http://127.0.0.1:4610>. If it says "Open Chen Lou Studio with the launcher", close the tab and start it again from the launcher.

The first start (and the first start after an update) installs a few parts, which needs the internet for about a minute.

### Edit

- **Text:** double-click any heading or paragraph and type. **Enter** starts a new paragraph or bullet, **Shift+Enter** a new line, and **Backspace** at the start joins the text to the one above.
- **Blocks:** click a block to select it. The small bar above it moves it up or down, drags it, adds something below it, duplicates it or deletes it. **+ Add to this page** is at the end of every page, and the **Insert** tab lists everything you can add. New blocks use the website's own colours and come with English and 中文.
- **English and 中文:** the **EN / 中文** button at the top switches the language the page shows. Typing changes the language that is shown, and the other language is never touched. The **Selected** panel on the right shows the English and the 中文 of the selected block together. The moon button previews dark mode. It does not change the website's colours.
- **Lists from the site data** (news, publications, talks, media, grants, awards, courses, students, CV rows, service entries, profile links): double-click a text to change it on the page. It is saved as soon as you press Enter or click elsewhere; Escape cancels. Text that the website puts together itself, such as a date, opens its form. Point at an item to get **↑ ↓**, **Duplicate**, **Edit** and **Delete**. **+ Add** sits above each list. Every list is also under **Site → Site data**.
- **English / 中文 fields:** each pair is shown side by side with a label: *Translated*, *中文 missing*, *English kept* or *Needs review*. Where 中文 is missing, the website shows the English text, with no marker. Use **Keep in English** for names and official titles that stay in English.
- **Finding missing translations:** **Site → Translations** lists every list with how much has 中文, and opens the items that are missing it.
- **Research record** (the figures on the Research page: citations, h-index, Top 2%, ScholarGPS): **Site → Research record**. Each figure has its English and 中文 label and, for your own records, where and when it was checked. Those notes are not shown on the website.
- **Publications:** summary (English and 中文), DOI, SSRN, PDF (upload to `assets/papers`; it opens in the browser's PDF viewer), research topics, and figures for the carousel (image, caption, 中文 caption, in display order).
- **Dates:** type full years, e.g. `2024 - 2026`, `2025 - present`, `2023 - 2025 (IGP)`, `1 March 2026 - 29 February 2028`. The English website shows them compactly (2024–26, 2025–present). Chinese keeps the full years. Use British dates in text: `12 November 2026`.
- **Images:** drop a photo from your computer onto the page, or use **Insert → Image**. Select an image to replace it or change its description. Photos are resized and their location data is removed.
- **Name, roles, photo, office, menu, page title:** double-click the text to change it. Click the photo to change it, or click the sidebar and choose **Edit profile details** for everything together. The roles under the name are in **Site data → Profile: roles under the name**.
- **Colours and sizes:** **Design → Colours & fonts** and **Design → Page layout** preview on the page first and are saved only when you press **Apply**. Choose **Approved design (default)** and press **Apply** to undo all changes.

### Save, preview and publish

| | What it does | Where it goes |
|---|---|---|
| **Save** (⌘S / Ctrl+S) | Keeps your edits | This computer only. The website does not change. |
| **Preview** | Opens the page in a new tab, with unsaved edits | This computer only |
| **Publish** | Shows what changed, then sends the changes you tick to GitHub | GitHub, then the public website |

Unsaved edits are also kept as a draft every few seconds. If the browser closes, Studio offers to restore them next time.

**Publish** opens a review first:

- the website, branch and GitHub account;
- whether GitHub has newer changes from the other person (they are combined with yours first);
- what changed, grouped by part of the website (e.g. *Publications*, *Page: Research*), with lines added and removed. Deletions are shown in red. Click a file to see every line.
- problems that would break the website (these stop publishing) and notes worth a look (these do not).

Only ticked files are published. Design and code files are not ticked unless you tick them yourself.

After publishing, the status bar shows the rebuild: **Website rebuilding…**, then **Website updated** or **Website rebuild failed**. If your token cannot read the rebuild status, it says **rebuild status not available**. The website normally updates within a few minutes.

### When something goes wrong

- **"GitHub has newer changes" (yellow banner):** the other person published something. Click **See what changed**, then **Get them now**. Your own saved and unsaved edits are kept: Studio saves the open page first (on this computer only) and combines the two.
- **"Overlapping changes need a decision":** you both changed the same lines. Open **Git → Changes** and choose **Keep mine** or **Keep GitHub's** for each file, or click **Cancel the merge** to go back to how it was before. Nothing is published until this is settled.
- **"Not published yet":** your changes are saved as a version on this computer, but they did not reach GitHub. This happens when there is no internet or the sign-in has expired. Fix that and press **Publish** again. The same version is sent, and it is not saved twice.
- **Sign-in expired:** the account button shows *Sign-in expired*. Choose **Replace or renew the token…** and paste a new token. Nothing on your computer is lost.
- **Offline:** you can still edit, save and preview. Publishing and **Check for updates** wait until the connection is back.
- **Undo something already published:** **Git → History**, then **Undo** on that change. This creates a new version that reverses it, and you then publish that.

---

## Part 2: Setting up a computer

### Requirements

- **Node.js 20 or newer** (<https://nodejs.org>, LTS version) and **Git** (<https://git-scm.com>). The launchers check for both and say what is missing.
- **macOS, Windows or Linux.** Development and the automated tests run on Windows 11 (Node 26, Git 2.56). The macOS launcher and `start.sh` were checked for syntax only in this round.

### Where Studio lives

Studio is the `studio/` folder **inside the website folder**:

```
profchenlou.github.io/        ← the website, a clone of profchenlou/profchenlou.github.io
  _data/  _pages/  …
  studio/                     ← Chen Lou Studio
```

`studio/` is part of the website's GitHub repository, but it is listed in `_config.yml` → `exclude`, so GitHub Pages does not publish it. Personal files (`studio/config.json`, `studio/node_modules`) are ignored by Git and never leave your computer. On a new computer:

1. Clone the website: `git clone https://github.com/profchenlou/profchenlou.github.io.git`. You can also use GitHub Desktop, choosing any folder you like.
2. Start Studio with the launcher in the `studio` folder. It installs the right parts for that computer.
3. Connect GitHub (see below), so that you can publish.

No path is fixed: Studio works wherever the website folder is.

### Connect GitHub (each person, their own account)

Account button (top right) → **Connect GitHub**. Paste a personal access token:

- **The account that owns the repository** (Prof. Chen Lou): create a **fine-grained token** (<https://github.com/settings/personal-access-tokens/new>).
  - *Repository access*: **Only select repositories** → `profchenlou.github.io`.
  - *Permissions → Repository*: **Contents: Read and write**. This is required: it lets Studio push the published changes. *Metadata: Read* is added automatically.
  - Optional: **Pull requests: Read and write** (only for the pull-request button in Git → Website), **Pages: Read** and **Actions: Read** (to show the rebuild status).
  - Choose an expiry date, and replace the token when it expires.
- **A collaborator** (Manan), whose own account is not the owner: GitHub's fine-grained tokens usually do not offer repositories owned by another personal account. Create a **classic token** instead (<https://github.com/settings/tokens/new>) with only **`public_repo`** ticked. That is enough because the website repository is public.

The token needs no `workflow` permission: Studio does not change GitHub Actions files.

Push access is decided by GitHub: the account must be the owner or a collaborator with write access. Studio checks this and shows *Cannot publish* otherwise.

**How the token is kept.** It is sent once from the browser to the local Studio server, checked with GitHub, and then handed to Git's own credential helper. That is Git Credential Manager on Windows, the Keychain on macOS, or libsecret or similar on Linux. It is passed through standard input, never as a command argument. Studio then reports what happened:

- *Kept in this computer's secure credential store*: you stay connected after restarting.
- *Kept in a plain-text file*: Git is set to `credential.helper=store`. It works, but the file is not encrypted.
- *Kept only while Studio is open*: no credential helper is set up, so you paste the token again next time.
- *Using the GitHub sign-in saved by Git*: Studio reused a token that Git already had for github.com.

The token is never written into the website, the history, Studio's settings, logs or error messages. Git output is redacted before it is shown. **Disconnect GitHub** removes only a token that Studio stored itself. A token borrowed from Git or another tool is left alone.

The Studio server has its own separate local key (a random value in your user data folder, given to the browser as a cookie by the launcher link). It only lets your browser talk to the local server. It is unrelated to GitHub, and the server listens on 127.0.0.1 only.

Browser sign-in instead of a token is possible if you register a GitHub OAuth App and put its client ID in `config.json` as `"githubClientId"`.

### Publishing switch

Publishing is **on**. Nothing is sent by itself: **Publish** always shows a review first. For a practice copy that must never publish, copy `studio/config.example.json` to `studio/config.json`, set `"allowPublish": false` and restart Studio. It then saves on that computer only. `config.json` is personal and is not shared.

### Checking for the other person's changes

Studio asks GitHub for news at start, when you choose **Check for updates** (status bar or Git tab), before and after publishing, and every 15 minutes while the window is in front. If your copy has no local changes, it brings the news in automatically, because that cannot lose anything. Otherwise it shows the banner and waits for you. Studio never force-pushes and never resets your work.

### Updating Studio itself

Studio is in the repository, so **Check for updates** brings new versions of it together with the website. Restart Studio afterwards. The launchers reinstall parts automatically when `package-lock.json` changes, or when `node_modules` came from another type of computer.

---

## Part 3: Technical notes (maintenance)

- **Layout:** `server/` holds the local Node server (hub on `127.0.0.1:4610`, site and editor on `127.0.0.1:4611`; both loopback only, with Host, Origin, cookie and `X-Studio` header checks). `public/` holds the editor UI: GrapesJS, plain ES modules, Lucide icons and `studio.css` with design tokens. `sites/1-chenlou.json` says what Studio knows about the site: lists, fields, menu, theme and layout sliders.
- **Rendering:** the canvas and Preview use LiquidJS and markdown-it with Jekyll-compatible filters (`server/render.js`). In this round every public page was compared with `bundle exec jekyll build` output and matched after normalising serialisation (`/>` versus `>`, entity spelling).
- **Edit markers:** the site marks editable lists with `data-edit-list` and `data-edit-item`, and wraps page parts in `<section class="page-section">`. Keep them when changing a template.
- **Data files:** `_data/research_record.yml` holds the displayed research figures, maintained by hand. `_data/metrics.yml` holds OpenAlex figures, kept for the record and not shown since the citation chart was removed. Nothing in the repository refreshes `metrics.yml` automatically. If a refresh script is added, it must only write `metrics.yml`.
- **Dates:** `_includes/year-range.html` formats ranges for display. `full=true` (used for 中文) keeps whole years. Long full-date ranges may wrap only at the dash.
- **Translations:** `_includes/t.html` prints `t-en` and `t-zh` when 中文 exists, otherwise one `t-fallback` span with the English text. An optional `zh_review: true` on a data item marks it for review in Studio only. `data-alt-zh` and `data-title-zh` localise image descriptions and frame titles.
- **Saving:** YAML is edited in place (`server/yaml-edit.js`), so comments, quoting and order of untouched entries are kept. Files are written through a temporary file and a rename. Saving a page that changed on disk since it was opened asks first.
- **Checks** (`server/validate.js`): data that the website cannot read, or editor leftovers in a page, stop publishing. Odd URLs, DOIs, years, ranges, missing image files and duplicate identifiers are advice only. Missing 中文 is never an error.
- **Git** (`server/git.js`): no shell, one Git process at a time, the token passed through the environment (`http.extraheader`), never force-push, branch delete is `-d`, discarding a new file needs confirmation. Publish = fetch, merge GitHub's changes (`--no-rebase --autostash`), push, and retry once on a race. Conflicts stop it with the merge left for you to resolve or cancel.
- **Advanced Git** (Git tab and **Git & GitHub** panel): commit all, push, pull, branches, merge, merge abort, conflict resolution, history with View and Undo (revert), stash, and pull requests. "Commit all" commits every changed file, so use **Publish** to choose files.
- **Tests:** `npm test` runs `node --test test/unit/`. The tests cover round-trips of every page and include, YAML editing, rendering of dates and translations, the research record, theme defaults, content checks, credential redaction, the API gate, and two-person Git scenarios in temporary repositories. The optimizer test needs the `sharp` build for the current computer (run the launcher once, which installs it).
- **Files:** `config.json` is personal and not shared. `scripts/preflight.cjs` holds the launcher checks. `scripts/optimize.js` shrinks images, videos and PDFs (also under Site → Make files smaller).
