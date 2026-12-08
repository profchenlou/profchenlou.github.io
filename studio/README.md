<p align="center">
  <img src="docs/banner.svg" alt="Site Studio: edit the lab websites like a document, publish with one click" width="100%">
</p>

<p align="center">
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="macOS first" src="https://img.shields.io/badge/macOS-first-000000?logo=apple&logoColor=white">
  <img alt="Windows and Linux supported" src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-supported-0078D4">
  <img alt="Built on GrapesJS" src="https://img.shields.io/badge/built%20on-GrapesJS%200.23-f97316">
  <img alt="Jekyll on GitHub Pages" src="https://img.shields.io/badge/Jekyll-GitHub%20Pages-cc0000?logo=jekyll&logoColor=white">
  <img alt="Runs on this computer only" src="https://img.shields.io/badge/runs%20on-127.0.0.1%20only-18181b">
  <img alt="Tests: 78 unit, 47 end-to-end" src="https://img.shields.io/badge/tests-78%20unit%20%C2%B7%2047%20end--to--end-2ea44f">
</p>

<p align="center">
  <a href="#start-on-a-mac-step-by-step"><b>Start</b></a> &nbsp;·&nbsp;
  <a href="#everyday-editing"><b>Edit</b></a> &nbsp;·&nbsp;
  <a href="#saving-and-publishing"><b>Publish</b></a> &nbsp;·&nbsp;
  <a href="#5-updates"><b>Updates</b></a> &nbsp;·&nbsp;
  <a href="#for-developers"><b>Developers</b></a>
</p>

---

**Site Studio** is a visual editor for three websites. It runs on your own computer and opens in the browser: edit pages the way you would in Word or Canva, then press **Publish** to update the live website. No terminal, no code.

| | Website | GitHub repository |
|---|---|---|
| <img alt="" src="https://img.shields.io/badge/%20-18181b?style=flat-square" height="14"> | [kwanminlee.com](https://kwanminlee.com) | `profkwanminlee/profkwanminlee.github.io` |
| <img alt="" src="https://img.shields.io/badge/%20-a62b2b?style=flat-square" height="14"> | [Korean Studies Lab](https://ksl.kwanminlee.com) | `profkwanminlee/ksl` |
| <img alt="" src="https://img.shields.io/badge/%20-1e3a8a?style=flat-square" height="14"> | [Human-AI Interaction Lab](https://hail.kwanminlee.com) | `profkwanminlee/hail` |

Nothing from the editor ends up on the live websites. Site Studio only changes the sites' own page files, the same files GitHub Pages already publishes.

### Highlights

| | |
|---|---|
| ✏️ **Edit in place.** Double-click any text and type. The ribbon shows the formatting that is already there. | 🔴 **Each site's own look.** Red KSL bullets, HAIL dots, the page's own headings and detail lines, reused for anything new. |
| 🧱 **Sections and layout.** Select any section or sub-section, move it, duplicate it, set its spacing, drag in new ones. | ↔️ **Drag to resize.** Photos, YouTube, LinkedIn posts and embedded pages, kept within the page on phones. |
| 🗂️ **Smart files.** Drop any photo, video or PDF: it lands in the right folder, made smaller for the web. | 🚀 **One-click publishing.** Changes from someone else are combined automatically; only true clashes ask. |
| 🔄 **Updates itself.** A new version shows an "Update & restart" bar; new parts install after one click. | 🔒 **Local and safe.** Listens on `127.0.0.1` only, needs a GitHub account with access, never force-pushes. |

## Start on a Mac (step by step)

This section is for first-time users. You do not need to know what a terminal is. You will only double-click a file.

### 1. One-time setup

1. **Install Node.js.** Go to <https://nodejs.org>. Download the **LTS** version. Open the downloaded file and click through the installer. You need version 20 or newer.
2. **Git.** Git is a free tool Site Studio uses to talk to GitHub. You do not install it by hand. The first time Site Studio starts without Git, your Mac shows a window asking to install the "Command Line Tools". Click **Install** and wait for it to finish. Then double-click the launcher again.
3. **Download the Site Studio code.** The code is in a private GitHub repository: <https://github.com/profkwanminlee/site-studio>. Sign in to GitHub in your browser first. Then pick one of these:
   - **Option A (recommended): `git clone`.** Site Studio can then update itself (see section 5). Open **Terminal** (press ⌘ Space, type `Terminal`, press Return). Paste this, then press Return:
     ```sh
     cd ~/Documents && git clone https://github.com/profkwanminlee/site-studio.git
     ```
     Git asks you to sign in. Use your GitHub username and a personal access token as the password (see "First sign-in" below).
   - **Option B: ZIP file.** On the repository page, click the green **Code** button, then **Download ZIP**. Open your **Downloads** folder and double-click the ZIP file. A folder named `site-studio-main` appears. Rename it to `site-studio`. A ZIP copy can't update itself; you download a new ZIP for each update.
4. **Choose where the folder lives.** Drag the `site-studio` folder into **Documents**. Any place works, but keep the folder name in mind: the website folders go next to it.
5. **Website folders.** Site Studio looks for each website in the same folder that contains `site-studio`. For example, if `site-studio` is in Documents, it expects:

   | Website | GitHub repository | Folder name it looks for |
   |---|---|---|
   | kwanminlee.com | `profkwanminlee/profkwanminlee.github.io` | `profkwanminlee.github.io` |
   | Korean Studies Lab | `profkwanminlee/ksl` | `koreanstudieslab` |
   | Human-AI Interaction Lab | `profkwanminlee/hail` | `hail` |

   Note that the Korean Studies Lab folder is called `koreanstudieslab`, not `ksl`.
6. **If a website folder is missing, do nothing now.** When you open that website, Site Studio shows a **Download website** button. After you sign in to GitHub, it downloads the website into the right folder for you.
7. **`config.json` is optional.** You only need it to change folder locations or to add a GitHub client ID. To make it, copy `config.example.json` in the `site-studio` folder and name the copy `config.json`. Leave values as `""` to use the defaults. For the "Sign in with GitHub" button, see [Browser sign-in](#browser-sign-in-one-time-admin-step) below. Without it, you can still sign in with a token.

### 2. Start Site Studio each day

1. Open the `site-studio` folder in Finder.
2. Double-click **`Start Site Studio.command`**.
3. A Terminal window opens. The first time, it installs Site Studio's parts (`npm install`). This takes a minute or two. Wait.
4. Your browser opens a tab at <http://127.0.0.1:4600/>. This is the Site Studio home page (the "hub"). Pick a website to edit.
5. If the tab does not open, look in the Terminal window for the line that starts with **Open:**. Copy that whole link into your browser's address bar. The link ends with `?t=` and a long code. You need the whole link.
6. **Keep the Terminal window open while you edit.**

On Windows, double-click `start.bat` instead; on Linux, run `./start.sh`.

**If your Mac blocks the file the first time.** You may see "cannot be opened because it is from an unidentified developer". Do one of these:
- Right-click (or Control-click) `Start Site Studio.command`, choose **Open**, then click **Open** in the window that appears. You only do this once.
- Or open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to the message about Site Studio. Then double-click the file again.

**If double-click opens the file in a text editor instead.** The file is missing its "can run" permission. Fix it once:
1. Open **Terminal**.
2. Type `chmod +x ` (with a space at the end). Do not press Return yet.
3. Drag `Start Site Studio.command` from Finder into the Terminal window. Its path is filled in for you.
4. Press Return. Then double-click the file again.

The command looks like this (use your own path):
```sh
chmod +x ~/Documents/site-studio/"Start Site Studio.command"
```

### 3. First sign-in to GitHub

The first time you open a website, Site Studio asks you to sign in. Use a GitHub account that can edit that website. Pick one method:

- **Paste a personal access token (always works).**
  1. On <https://github.com>, click your profile picture, then **Settings**.
  2. Scroll down and click **Developer settings**, then **Personal access tokens**.
  3. Choose **Tokens (classic)**, then **Generate new token (classic)**. Give it a name such as `Site Studio`. Tick the **`repo`** box. Set an expiry that suits you.
  4. Click **Generate token**. Copy the token now. GitHub shows it only once.
  5. Paste it into the Site Studio sign-in box.

  A fine-grained token also works if it can read and write **Contents** on the website's repository. A classic token with `repo` is simpler.
- **Reuse existing git credentials.** If this Mac is already signed in to GitHub through Git, Site Studio can use that.
- **Sign in with GitHub (browser button).** This only works after an admin adds a client ID to `config.json`. See [Browser sign-in](#browser-sign-in-one-time-admin-step).

Only accounts with permission to change the website's repository can save and publish.

### 4. Stop Site Studio

1. Go to the Terminal window.
2. Press **Ctrl+C**, or close the window.
3. Site Studio stops. Your browser tab no longer works until you start it again.

Save and publish your work before you stop.

### 5. Updates

- **Site Studio updates itself** (when it was installed with `git clone`). When a new version is on GitHub, a yellow bar says **"A new version of Site Studio is ready"**. Click **Update & restart**. If the update needs new parts, your Mac asks **"Install now?"**: click it and wait a minute. The page reloads by itself.
- **Website changes from someone else** (for example Manan fixed something) come in automatically when you have nothing unpublished. If you do, a bar says **"GitHub has newer changes"**: **See what changed** lists them file by file, **Get them now** brings them in. Your own edits are kept; both are combined.
- **Installed before automatic updates existed?** Update once by hand, then it is automatic from then on: stop Site Studio, open **Terminal** and run `cd ~/Documents/site-studio && git pull` (change the path if the folder is elsewhere), then double-click `Start Site Studio.command`. It asks to install a few new parts; click **Install now**.
- **ZIP copies:** stop Site Studio, download a new ZIP, replace the old `site-studio` folder, and copy your `config.json` (if you made one) into the new folder.

### 6. Troubleshooting

<details>
<summary>Something didn't start or doesn't work</summary>

- **"Port … is busy: Site Studio is probably already running."** Another copy is open. Find its Terminal window and close it. Then start again. Site Studio uses ports 4600 (hub) and 4601, 4602, 4603 (one per website).
- **"Reconnect Site Studio" dialog in the browser.** Site Studio was restarted and the page lost its connection. Start Site Studio again with `Start Site Studio.command`, then click **Reload** or reload the page.
- **"Site Studio needs Node.js" alert.** Node.js is missing. Install the LTS version from <https://nodejs.org>, then start again.
- **Node is too old.** Site Studio needs Node.js 20 or newer. Install the current LTS from <https://nodejs.org>. To check your version, open Terminal and type `node -v`.
- **Blocked by macOS ("unidentified developer").** See the steps in section 2.
- **Git is missing.** The launcher shows the "Command Line Tools" install window. Click **Install**, wait, then start again. If no window appears, open Terminal and run `xcode-select --install`.
- **The browser tab did not open.** Copy the **Open:** link from the Terminal window.

</details>

## Everyday editing

| To… | Do this |
|---|---|
| Change text | Double-click it and type. Spelling is checked by your computer's own spell checker. |
| Bold, colours, size, font | Select words, then use the **Home** tab. The buttons light up to show what is already applied. |
| Make text look like other text on the page | **Home → Style**: the bottom of the list has the page's own headings, sub-headings and detail lines. **Insert → Page styles** adds new text in one of them. |
| Bullets and numbering | **Home → Bullets / Numbering**. New bullets use the site's own red bullets. The arrow next to them picks a style (Site bullet, disc, circle, square, 1. a. i. …) for the selected list, or for every list inside a selected section. **Remove bullets** turns the list into normal paragraphs (no bullet, no indent). **Tab** makes a sub-bullet, **Shift+Tab** undoes it. |
| Add a link | Select words, then **Link** (⌘K). Pick a page or paste an address. |
| Add a section | **Insert → Sections** opens the list on the left: drag one onto the page (or click it). "Copies of this page's sections" add a look-alike of a section that is already there. |
| Select a whole section or sub-section | Click anything inside it: the path at the top of the right panel (Page › Section: Books › …) lets you select each surrounding block. Selecting a sub-heading offers **Move up / Move down / Duplicate / Delete** for the whole sub-section under it. |
| Space above/below, padding, width | Select a block; **Size & spacing** in the right panel. Type a number (pixels) or use − and +. |
| Resize a photo, YouTube video, LinkedIn post or embedded page | Click it and drag the square handles on its edges. It stays within the page on phones. |
| Event details line ("October 2024 • Visit • Place") | Click one part to edit or delete it; **Add detail** adds one more in the same style. |
| Add photos, videos, PDFs, documents | **Insert → Add files**. Drop any files: Site Studio picks the right folder (asks if unsure), makes them smaller and can put them on the page. |
| Make all files on the site smaller | **Site → Make files smaller** (or double-click `Make Files Smaller.command`). Photos become AVIF or JPEG, videos MP4, PDFs lighter. New uploads are done automatically. |
| Add an event, news item or person | Click an existing one, then **New …** in the right panel (or **Insert → Add item**). It copies the style of the existing ones. |
| Move something up or down | Select it, then **Up / Down** in the right panel (or **Layout → Move up / Move down**), or drag the move icon on its blue toolbar. |
| Change the page banner or title | **Page** panel on the right. |
| Page width, header height, sidebar width | **Design → Page layout**. Drag the sliders; the page updates as you go. |
| Change the menu | **Site → Navigation**, or click the menu at the top of the page. |
| Edit the footer, header or sidebar | **Site** tab, or click them on the page. |
| HAIL projects and alumni | Hover over one: **Edit** and **Delete** buttons appear. **+ Add** at the top adds a new one. |
| HAIL publications | A normal page now: click into a list and press Enter for a new entry, or copy an existing line. |
| KSL Events & News | Edit **Events & News** only. The /news/ address shows the same page automatically. |
| Try the page like a visitor | **Explore** (top bar): tabs, menus and links work. **Back to editing** returns. |
| Change colours and fonts for the whole site | **Design → Colours & fonts**. Save as a theme, switch themes, or go back to the default. |
| See it on a phone | **View → Phone** or **Tablet**. **Preview** opens the real page in a new tab. |

## Saving and publishing

- **Save** (⌘S) keeps your changes on this computer. Unsaved edits are also kept as a draft every few seconds, so a crash doesn't lose work.
- **Publish** sends your saved changes to GitHub, and the live website updates about a minute later. Write a short note about what changed.
- If someone else published in the meantime, Publish combines their changes with yours automatically. Only when you both changed the very same lines does it ask which version to keep (**Git → Changes & history**).
- **Git → Changes & history** shows what changed and what was published before. It also lets you **undo** an old change.
- **Branches** let you try changes without touching the live site. **Git → Branch → New branch**: publishing then goes to that branch only. Use **Website → Create pull request** to propose it for the live site.

## Browser sign-in (one-time admin step)

Without this step, you sign in by pasting a GitHub token. That always works. To get the **Sign in with GitHub** button instead:

1. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Fill in:
   - Name: `Site Studio`
   - Homepage URL: `http://127.0.0.1:4600`
   - Callback URL: `http://127.0.0.1:4600`
3. Click **Register**, then tick **Enable Device Flow** and save.
4. Copy the **Client ID**. In the `site-studio` folder, copy `config.example.json` to `config.json` and paste the ID into `"githubClientId"`.

## Where things are

- **Websites:** next to the `site-studio` folder by default. Different folders can be set in `config.json` (`sitesDir`, or `sites.<id>.path`).
- **Drafts and session:** `~/Library/Application Support/Site Studio`. On Windows, `%APPDATA%\Site Studio`.
- **Per-site settings:** `sites/*.json`. These hold the menu file, editable parts, data lists, repeatable items, the site's bullet style, mirrored pages and the theme file.
- **What was already made smaller:** `.studio-optimized.json` in each website folder (not published), so files are never compressed twice.

## Safety

- Site Studio only listens on `127.0.0.1`, so other computers can't reach it.
- Every change needs the private session cookie created when it starts, plus a GitHub sign-in with push access.
- Pages are saved by changing only the parts you edited. Untouched parts of a file stay byte-for-byte identical.
- Site code such as `{{ … }}` and `{% … %}` is shown as locked blocks and kept exactly as written.
- It never force-pushes, never deletes the `main` branch, and never deletes files you didn't choose.

## For developers

```sh
npm install       # with the test tools (the launcher installs without them)
npm test          # round-trip tests: every page/include saves byte-identical, YAML edits stay local
npm run e2e       # drives the real editor in Chromium against throwaway clones (never pushes)
npm run optimize -- all --dry-run   # what "Make files smaller" would do, without writing
node server/index.js
```

```text
server/    local web server: pages, saving, git and GitHub, files, updates
public/    the editor in the browser (ribbon, panels, GrapesJS canvas)
sites/     one settings file per website (order = order on the start page)
scripts/   optimize.js: make photos, videos and PDFs smaller
test/      unit tests and end-to-end tests on throwaway copies of the sites
```

How a save works:
- `server/segment.js` splits a page the way kramdown does.
- `server/canvas-html.js` gives every element a source id.
- `public/js/serialize.js` sends back only what changed.
- `server/assemble.js` rebuilds the file, reusing the original bytes for everything unchanged.

The full GrapesJS source (v0.23.9) can be cloned into `reference/` for reading. It is not shipped.
