# 02a - Site Studio frontend strings (exact inventory)

Companion to `02-site-studio.md` (section 7). Source: `/Users/manan/Documents/site-studio` (read-only, read on 2026-12-03).

## How this list was made

A small JavaScript lexer (not a line regex) read every string literal and template literal in `public/js/**` with its line number. Template literals keep variables as `{name}` (simple identifier path) or `{…}` (an expression: open the source line). Strings inside `${ ... }` ternaries are listed too. A heuristic filter then removed CSS values, selectors, class names, API paths, icon names, HTML tags and event names; a manual pass removed 8 leftovers (`&display=swap`, `{start}{unit}`, `{v}{unit}`, `{t}px`, `tg-{k}`, `pane-{…}`, `align-{a}`, `copy-{i}`). Result: **739 string entries (unique per file; about 660 unique overall)**.
Expected error: about +-3 % (a single lowercase word may be missing; a code token may remain). The `i18n:check` script in the plan (task 9) must close that gap by failing on any visible string not wrapped in `t()`.

Legend: left column = source line(s) in that file. A `·` marks a leading/trailing space that is part of the string (usually next to an icon, e.g. `' Save'`). `{noun}` etc. = interpolation.

| Area | Entries |
|---|---|
| `public/index.html` (static markup, section A) | 39 |
| `js/app.js` (boot, bars, panels, selection, ribbon definition at lines 842-945) | 291 |
| `js/panels/git.js` | 141 |
| `js/panels/assets.js` | 46 |
| `js/panels/theme.js` | 37 |
| `js/structure.js` | 32 |
| `js/editor.js` | 30 |
| `js/panels/data.js` | 26 |
| `js/panels/auth.js` | 24 |
| `js/panels/dialogs.js` | 24 |
| `js/blocks.js` | 23 |
| `js/panels/nav.js` | 18 |
| `js/types/index.js` 12, `js/embeds.js` 11, `js/ui.js` 8, `js/ribbon.js` 6, `js/panels/page.js` 6, `js/lists.js` 2, `js/rte.js` 1, `js/api.js` 1 | 47 |
| Server messages (section D) | about 75 |
| Hub page (section E) | 15 |
| GrapesJS built-in labels (section F) | about 100 keys |
| Per-site profile labels (section G) | about 30 for the Chen profile |
| **Total to translate** | **about 1,000** (about 85 % of it is `app.js`, `git.js`, `assets.js`, `theme.js`) |

The 141 `git.js` strings can be cut to about 40 by hiding the Git panel (Publish off, see 02-site-studio.md section 6.3), then re-adding them when Publish is enabled.

## A. `public/index.html` (static markup, 39)

```
2     <html lang="en">          -> lang="zh-Hans" in Chinese mode
6     <title>Site Studio</title>
15    Site Studio               (brand text beside the inline logo SVG)
17    …            title="Switch website"      (site-name link; hard-coded http://127.0.0.1:4600/, filled by app.js:66)
18    Loading…     aria-label="Switch page"    (#page-switch)
19    Back to pages
23    aria-label="Panels"
24    title="Show/hide pages panel"        aria-label="Show or hide the left panel"
25    title="Show/hide ribbon (⌘⇧R)"       aria-label="Show or hide the ribbon"
26    title="Show/hide properties panel"   aria-label="Show or hide the right panel"
28    Explore      title="Use the page like a visitor (tabs, menus, links) right here; nothing is edited"
29    Preview      title="Open the page in a new tab, with your unsaved changes"
30    Save         title="Save to this computer (⌘S)"
31    Publish      title="Put your saved changes on the website"
32    aria-label="Account"
35    aria-label="Ribbon"
42    aria-label="Pages and blocks"
44    Pages        45 Insert        46 Layers
49    placeholder="Find a page…"   aria-label="Find a page"   title="New page"   aria-label="New page"
59    aria-label="Page canvas"
61    Loading…
64    aria-label="Properties"
66    Selected     67 Style         68 Page
77    title="Branch"               78 title="Open Git"
80    Click to select · double-click text to type · drag blocks from Insert
81    Desktop      title="Device size"
```

## B. JavaScript UI strings, per file

Sentences assembled from several `h()` fragments around an element need a node-aware helper, not plain `t()`: `auth.js:19,53-55`, `git.js:31-33,72,185`, `app.js:393`, `assets.js:165`. Give each sentence one key with an element placeholder, e.g. `t('Create a token on GitHub (tick {code}), copy it, and paste it here.', {code: h('code', {}, 'public_repo')})`.

### public/js/app.js (291)
```
65            {app.info.name} · Site Studio
95            Updated with {st.behind} new change{…} from GitHub.
106           A new version of Site Studio is ready{…}.
113           Site Studio is already up to date.
114           Updating and restarting Site Studio… this page reloads by itself.
118           Site Studio did not come back. Open it again with the launcher.
120           Update & restart
121           Later
127           Getting the newest version from GitHub…
131           Some of your changes overlap with changes on GitHub. Choose which to keep.
132           Up to date with GitHub
141           Reconnect Site Studio
141           This window lost its connection to Site Studio (it was restarted). Open Site Studio again from the launcher, then reload this page.
141           Reload
147           No permission
147           @{app.auth.user.login} can't change {app.info.repo}. Sign in with an account that has push access.
147           Switch account
157,926       Sign in
159           Signed in as @{u.login}
160           Sign out
160           Signed out
161           Sign in with GitHub
165           {app.info.name} isn't on this computer yet
171           Downloaded
172           ·Download website
180           Opening page…
188           Unsaved changes found
188           This page has changes from {…} that were never saved. Restore them?
189           Discard them
189           Restore
233           Desktop
275           + Add {noun}
275           Add a new {noun}
287           Double-click to edit this {noun}
295           Edit
295           Edit this {noun}
296,561,567,910 Delete
296           Delete this {noun}
309           Unsaved changes
309           Saved
333           No changes
333           Unsaved · draft kept {…}
334           Draft not saved:·
352           Saved to your computer. Publish when you are ready.
352           No changes to save.
357           This page changed elsewhere
357           The file was changed outside this window since you opened it (for example by a git pull). What should happen?
358           Reload page (lose my edits)
358           Keep my version
383           Not yet on GitHub / newer on GitHub
383           ·↑{st.ahead} ↓{st.behind}
383           ·(not on GitHub yet)
385           {st.ahead} saved version(s) not published
385           Everything is published
385           {st.files.length} changed file(s) not published
387           Put your saved changes on the website
387           Nothing new to publish
393           GitHub has {st.behind} newer change{…} to this website (someone else published).
393           See what changed
393           Get them now
393           Dismiss
394           Some changes overlap with GitHub and need a decision.
394           Resolve
410           Edit sidebar text
411           Edit profile details (name, links, photo)
416           Edit menu items
417           Edit header layout (logo, text)
420           Edit the banner in Page settings on the right.
421           This part comes from the site layout. Use Site → Header/Footer to edit it.
426           No {kind} file on this site.
432,923       Profile details
432           Shown in the sidebar on every page.
437           Profile details saved
483           Also shown at {…} (kept in sync automatically)
483           Unsaved draft
484           Site parts
492,879       Sections
493           Copies of this page’s sections
494           Basic blocks
503           Add to this page
505,880       Media
506,882       Image
506,883       Gallery
506,883       Video file
506,884       LinkedIn post
506           Embed
521           Click something on the page to select it. Double-click text to type.
529           Selected block and the blocks around it
529,870       Page
534           Select this block
538           Replace image
539           Description for screen readers
540           Image description (alt text)
542           Drag the square handles on its edges to resize.
543           Replace video
544           Change embed
545           Edit link
547           This block is generated from site data or code, so it is kept exactly as written.
549           Edit {…}
550,675       Edit code
555           Sub-section “{…}” ({…} blocks)
557           Select all
558,908       Move up
558           Already first in its section
559,909       Move down
559           Already last in its section
560,567,890,910 Duplicate
561           Delete sub-section
561           Delete “{…}” and everything under it?
565           Add detail
566,892       New {…}
566           Duplicate {…}
567           Up
567           Down
588           Less {…}
588           More {…}
590           Size & spacing
627           Already at the top
627           Already at the bottom
632           Remove data block
632           This block lists site data (e.g. projects). Remove it from this page? The data itself is kept.
632           Remove
648           {…} MB
648           {…} KB
655           Choose photos for the gallery
657           Choose the post image
673           This block has no source to edit.
686           This block contains site code; use "Edit code" on the code part instead.
688,946       Edit HTML
695,917       New page
695,707       Page title
695           Add it to the menu
695           Create page
700           Page created at {p.url}
707,917       Rename page
707           Rename
720,917       Delete page
720           Delete "{app.payload.title}" ({app.payload.url})? You can undo this later from Git → History until it is published.
725           Page deleted. Remember to remove it from the menu.
733           Update {…}                        (default commit message in the Publish dialog)
748           Exploring: the page works like the real website. Click "Back to editing" to change things.
749           ·Back to editing
750           Explore the page
837,867       Normal text
837           Title
837           Heading 1
837,867       Heading 2
837,867       Heading 3
837           Heading 4
837           Heading 5
837           List item
837,867       Quote
837           Table cell
837           Table header
837           Caption
848           Home
849           Undo
849           Redo
850,852       Font
853,911       Size
853           Custom size…
853           Font size
854           Clear formatting
854           Superscript
854           Subscript
856           Bold
856           Italic
856           Underline
856           Strikethrough
857,898       Text colour
858           Highlight
859           Paragraph
861           Bullets
862           ● Site bullet
862           ● Disc
862           ○ Circle
862           ■ Square
862           Remove bullets
863           Numbering
863           i. ii. iii.
863           I. II. III.
863           Remove numbering
864           Decrease indent
864           Increase indent
866           Align {a}
867           Style
867           Heading 1 (section)
868           Styles used on this page
869           Links
869           Link
869           Remove link
870           Save
870,927       Publish
872           Insert
873           Blocks
874           Section
878           Page styles
878           New heading
878           New text
878           No styled text on this page yet
879           Drag a section onto the page, or click one to add it after the selection.
881,921       Add files
883           Image post
884           Embed (iframe)
885           Site items
886           Add item
888           No repeatable items on this page
891,922       Data
892           Add to data
894           Design
895           Theme
895           Colours & fonts
896           Page layout
897           Selected block
898           Background
899           Border
899           No border
899           Thin grey
899,903       Medium
899           Dashed
901           Corners
901           Square
901           Slightly round
901           Round
901           Very round
901           Pill
902           Shadow
902,903       None
902           Soft
902           Floating
903           Spacing
903           Small
903           Large
904           More styles
906           Layout
907           Arrange
910           Select parent
912           Width
912           Full width
912           Three quarters
912           Half
912           One third
912           Automatic
913           Position
913           Left
913           Centre
913           Right
914,936       Panels
914           Layers
914           Styles
916           Site
917           Pages
917           Page settings
918           Menu & layout
919           Navigation
921           Files
921           Make files smaller
923           Site data
925           Git
926           Account
927           Changes & history
928           Sync
929           Get latest (pull)
929           Pulling…
929           Conflicts: open Changes & history.
929           Up to date
930           Send (push)
930           Pushing…
930           Pushed
931           Check GitHub
931           Checked
932           Branches
932           Branch
934           View
935           Device
937           Pages panel
938           Properties panel
939           Ribbon
940           Show
941           Explore
942           Preview
944           Outlines
945           Light / dark
958           Select a block first
975           Switched to {x.name}
976           New branch…
977           New branch
977           Branch name
977           Create
978           Now on {r.name}
979           Manage branches…
```
Also in `app.js`: the font menu label `Site font` and the Korean entry at line 22 (see 02-site-studio.md 7.4: replace by Chinese fonts; font names themselves are never translated).

### public/js/ui.js (8)
```
53,74         OK
63            Close                   (dialog close button aria-label)
75,97         Cancel
78            Save
97            {f.label} is required
125           just now
126           {…} min ago
127           {…} h ago
```
Also `ui.js:128` `toLocaleDateString(undefined, ...)`: pass the UI locale.

### public/js/ribbon.js (6)
```
51            ·({it.hint})
61            {it.label} options
73            Custom colour
77            None
78            Site colours
79            ·Custom colour…
```

### public/js/editor.js (30)
```
8-11          Desktop | Laptop | Tablet | Phone              (DEVICES, also listed in the View tab and status bar)
14            Heading | Paragraph | List item | Bulleted list | Numbered list | Link | Image | Figure | Caption | Section | Card | Quote | Table | Text | Bold text | Italic text | Button | Divider | Video | Embed      (NAMES: element friendly names in breadcrumbs, layers and badges)
18            Detail
19            Detail line
21            Box
206-209       Text | Spacing & size | Background & border | Layout     (STYLE_SECTORS names)
```

### public/js/structure.js (32)
```
16            Section | Card | Box                       (crumb labels)
83            Title | Heading | Small heading | Paragraph | Detail | Text | Quote | Small text | Bold text | Italic text    (KIND)
102           Detail line
142           Heading + text            (section templates, labels)
142           Section title             (CONTENT)
142,143       Write something here.     (CONTENT)
143           Sub-heading + text
144           Video section
144           Videos                    (CONTENT)
145           Text beside image
145           Describe the picture or event here.   (CONTENT)
146           Three cards
146           Highlights                (CONTENT)
153           Copy of “{…}”
160           Space above | Space below | Padding inside | Gap between items | Width | Max width     (SPACING labels)
```

### public/js/blocks.js (23)
```
8             Section
9             Heading
10            Paragraph
12            Bulleted list
13            Numbered list
13            First step                (CONTENT)
13            Second step               (CONTENT)
14            Two columns
15            Callout box
16            Quote
17,68         Button
18            Divider
19            Table
20            Spacer
25,68         Caption                   (CONTENT)
68            New title | Write a short description here. | Link text | Item | Label | Detail | Date | Text     (CONTENT: PLACEHOLDER map for new site items)
```

### public/js/lists.js (2) and rte.js (1)
```
lists.js 50   First point | Second point                     (CONTENT)
rte.js 175    Links must start with https://, mailto:, / or #
```

### public/js/embeds.js (11)
```
12,38         YouTube video
13,45         LinkedIn post
14,50         Vimeo video
15            Map
16            Embedded page
32            Paste a link (starting with https://) or the embed code.
33            Only https:// addresses can be embedded.
43            That LinkedIn link has no post id. On LinkedIn, open the post's ··· menu, choose "Embed this post" and paste the code here.
46            If the post shows as blank, use LinkedIn's "Embed this post" code instead of the link.
51            Embedded content
51            Some websites refuse to be shown inside other pages; check Preview.
```

### public/js/api.js (1) and types/index.js (12)
```
api.js 4      Request failed ({status})
types 47      Data block (from site data)
types 54      Site code (kept as is)
types 60      Script (kept as is)
types 61      ⚙ {…} (kept as is)
types 66      Text block
types 73      Embed
types 74      Address | Title | Height              (trait labels)
types 84      Video | Video file
types 100     List
```

### public/js/panels/assets.js (46)
```
20            iPhone HEIC photos can't be shown on websites. Export as JPEG first.
21            {file.name} is over 95 MB, which GitHub can't store. Compress it, or upload videos to YouTube and embed them.
22            {file.name} is large ({…} MB). It will work, but pages load slower.
30            Loading…
31            Search files on this site…
31            Search files
32,104        Folder
42            No files found.
48            Uploading {f.name}…
58            photos | a video | files
58            Drop {…} here or click to choose
59            JPEG, PNG, WebP, GIF or SVG. Big photos are resized automatically.
59            MP4 recommended, under 95 MB. For long videos use YouTube.
59            PDF and office files, under 95 MB.
65            Choose an image | Choose a video | Choose a file
66            Upload into folder
67,126        Cancel
73            {…} MB | {…} KB
102           What is this file?
103           What is this?
103           Photo / image | Video | Document / PDF
104           Choose the type first
107           ·· please check the folder
109           Remove
110           No files yet.
122           Drop any files here, or click to choose
122           Photos, videos, PDFs and documents. Site Studio puts each one in the right folder and makes it smaller for the web.
124           Add files to the website
125           ·Also put them on this page (after the selected block)
126           Add files
126           Choose what each file is.
126           Add a file first.
131           Adding {p.file.name}…
136           {p.file.name} added as {r.url}{…}
162           Working on {…} ({s.done}/{s.total})
165           ·Pages that showed a renamed photo were updated too. Publish to put it on the live site.
172           Make files smaller
176           ·Start
177           Close
```
(`assets.js:174-175`, the long "Make files smaller" explanation and the "Missing tools for" line, are template strings too long to quote: translate them whole.)

### public/js/panels/auth.js (24)
```
13            ghp_… or github_pat_…            (placeholder: do not translate)
13            GitHub token
17            Sign in with token
19            Create a token on GitHub (tick·   + <code>public_repo</code> +   ), copy it, and paste it here. It is stored in this computer's keychain.
20            ·Create a token on GitHub
26            Contacting GitHub…
29            Your code
31            1. Copy this code:
32            Code copied
32            ·Copy
33            2. Open GitHub, paste the code and approve Site Studio.
34            ·Open GitHub
35            Waiting for approval…
53            Sign in with the GitHub account that can edit·  + <strong>{repo}</strong> +  . Only accounts with push access can save and publish.
54            Sign in through the browser (recommended)
54            ·Sign in with GitHub
55            Or use a token
55            Sign in with a GitHub token
57            Sign in with GitHub
57            Not now
58            Signed in as @{result.user.login}
```

### public/js/panels/data.js (26)
```
10            Unknown data list
18            Search {…}…
18            Search
19            (untitled)
45,122        ·Choose
53            Choose an item on the left, or add a new one.
57            ·Up
58            ·Down
59            ·Duplicate
61,105        Delete
61            Delete "{…}"?
63            ·Delete
80,126        ·Add
86,127        Cancel
86            Save changes
88            Fill in the required fields (*).
94            {col.label} saved
104           That item was not found in the site data. Open the data list to edit it.
105           Delete "{…}" from {…}?
108           Deleted
117           Page            (aria-label)
118           Image           (aria-label)
122           Remove
125           Left: page name (its slug). Right: image file inside /images/.
127           Save
131           Saved
```

### public/js/panels/dialogs.js (24)
```
9             Link address
11            Loading pages…
12            Find a page or section…
12            Find a page
28            ·Email
29            ·Other website
31            Edit link
31            Add link
32            Address
32            ·Open in a new tab
32            Pages on this site
33            Remove link
33,53,60      Cancel
33,60         Apply
36            Use a full address starting with https:// (or pick a page).
41            YouTube video
41            Paste the YouTube link (from Share) — e.g. https://youtu.be/…
41            LinkedIn post
41            Paste the post link, or better: ··· → "Embed this post" → copy the code
41            Embed a web page
44            A preview appears here.
52            Insert {title}
53            Insert
53            Paste a link first
```

### public/js/panels/git.js (141)  (hidden while Publish is off, see 02-site-studio.md 6.3)
```
5             (no changes)
9             Changes in {path}
9,13,200      Close
17            {label}…
24            Nothing to publish: everything is already on GitHub.
25            Describe the change
25            Update website content                       (default commit message: translated text would be committed; keep English or translate on purpose)
29            Publish changes
31            This updates the live website.·
31            You are on the branch "{st.branch}". Publishing sends it to GitHub without changing the live site.·
31            GitHub rebuilds it in about a minute.
32            No new edits. {st.ahead} saved change(s) are waiting to be sent to GitHub.
32            What did you change?
32            {st.files.length} changed file(s)
33            ·GitHub has {st.behind} newer change(s) from someone else. They are combined with yours automatically before publishing.
34            Cancel
34            Publish to website
34            Send to GitHub
34            Write a short description
37            Saving a version
39            Publishing
40            You and someone else changed the same lines. Open Git → Changes to choose which version to keep.
41            Combined with {r.merged} newer change(s) from GitHub.
42            Published. The live site updates in about a minute.
42            Sent to GitHub.
50            Already up to date with GitHub.
53            {inc.behind} new change{…} on GitHub
55            Someone published these changes. Getting them keeps your edits too; they are combined.
56            ·· {c.author}, {c.when}
57            {inc.files.length} file(s)
60            Not now
60            Get them now
71,74         The live website is updated.
72            GitHub could not build the website:·
72            unknown error
72            . Open Git → Website for details.
73            Website build {run.conclusion}. Open Git → Website for details.
76            GitHub is still building the website; check Git → Website in a minute.
81,82         Changes
81            History
81            Branches
81,169        Stash
81            Website
89            Loading…
98            Describe the change (e.g. "Add KABS event photo")        (KSL-specific example: replace)
98            Commit message
103           {st.ahead} to send · {st.behind} to get
103           Not on GitHub yet
105           Checking GitHub
105           ·Check GitHub
106           Getting changes (pull)
106           Some files conflict; choose a side below.
106           ·Pull
107           Sending (push)
107           ·Push
108           ·Conflicting changes
109           The same lines were changed here and on GitHub. For each file, keep your version or GitHub's.
111           Keeping your version
111           Keep mine
112           Keeping GitHub's version
112           Keep GitHub's
113           Show
114           Cancelling merge
114           Cancel the merge
115           ·No unsaved changes. Everything is committed.
118           Undo changes to this file
118,119       Discard
119           Discard changes
119           Delete the new file {f.path}? This can't be undone.
119           Throw away your changes to {f.path}? This can't be undone.
119           Delete file
120           Discarding
125           Committing
125           ·Commit
126           Committing and pushing
126           ·Commit & push
131           {c.author} · {…} · {c.short}
133           View
134           Make a new commit that undoes this one
135           Undo this change
135           Create a new commit that undoes "{c.subject}"?
135           Undo it
135           Undoing
136           Undo
141           New branch
141           Branch name
141           A branch is a separate copy for trying changes without touching the live site.
141           Create and switch
142           Creating branch
145           ·New branch
146           On this computer
148           current
149           Switching
149           Switch to
150           Bring {x.name}'s changes into {b.current}
151           Merge branch
151           Copy the changes from "{x.name}" into "{b.current}"?
151           Merge
152           Merging
152           Conflicts: resolve them in Changes.
153           Merge into current
154,155       Delete branch
155           Delete the branch "{x.name}" from this computer? (Only allowed once its changes are merged.)
155,175       Delete
155,175       Deleting
157           On GitHub
159           Downloading branch
159           Open
160           Delete from GitHub
161           Delete branch on GitHub
161           Delete "{x.name}" from GitHub for everyone?
161           Delete on GitHub
161           Deleting on GitHub
167           Stash puts your uncommitted changes aside (for example to switch branch) so you can bring them back later.
169           Put changes aside
169           Name
169           Work in progress
170           Stashing
171           ·Stash current changes
172           {s.ref} · {…}
174           Restoring
174           Bring back
175           Drop
175           Delete stash
175           Delete "{s.message}"?
175           Nothing stashed.
181           Changes from {st.branch}
181           Pull request title
182,189       Description
182           Made with Site Studio.
184           Live website build
185           ·· last build {…}
185           Unknown
187           Ask to put this branch live (pull request)
188           Creates a pull request on GitHub from "{st.branch}" into main, so it can be reviewed and merged there.
189           Title
190           Creating pull request
193           Pull request #{pr.number} created
195           ·Create pull request
195           You are on main: publishing goes straight to the live site.
200           Git & GitHub
```

### public/js/panels/nav.js (18)
```
16            Link, e.g. /about/
18            Pick a page
28            Move up
29            Move down
30            Menu label
31            Add a submenu item
31            New item                      (CONTENT: becomes the new menu entry title)
32,33         Remove
33            Remove menu item
33            Remove "{it.title}" and its {it.children.length} sub-items?
46            Navigation menu
47            Menu items appear in the top bar (and the mobile menu). Sub-items show as a dropdown. Links to sections use #, e.g. /research/#projects.
48            New page                      (CONTENT: new menu entry title)
48            ·Add menu item
49            Cancel
49            Save menu
59            Every menu item needs a label and a link.
61            Menu saved
```

### public/js/panels/page.js (6)
```
23,32         Choose a banner image
25            ·Choose
30            Banner image
36            Banner changed
38            ·Choose banner…
40            Site parts have no page settings.
```
(the crop options `center top`, `center 20%`, ... are CSS values shown as labels: translate only the label if wanted, never the value.)

### public/js/panels/theme.js (37)
```
20,128        This site is missing its theme hook; update the site first (see README).
42            Theme
47            Site default
58            {…} colour
59            Back to default
59,143        Reset
73            Colours
73            Light mode colours
73            Dark mode colours
74            No colour settings here.
75            Fonts
76            Other settings
82            Save as a new theme
82            Theme name
82            Save theme
88            Theme "{r.name}" created. Click Apply to use it on the site.
92            Theme: colours & fonts
94            Theme·
95            ·Save as new theme
97            Delete theme
97            Delete the theme "{…}"?
97            Delete
99            ·Delete theme
100           Changes preview instantly on the page. "Site default" is the original design; a theme only stores the colours you change.
101,149       Cancel
101,149       Apply to site
107,152       Custom
112           Theme applied
142           {f.label} ({unit})
143           Back to the original ({…})
146           This site has no adjustable layout sizes.
147           Page layout
148           Drag the sliders: the page updates as you go. These sizes apply to every page of the site.
157           Layout applied to the whole site
```
Theme names such as "e.g. Spring 2027" (the placeholder at `theme.js:82`) are examples for the user.

## C. Placeholder text inside inserted HTML snippets (page CONTENT)

These strings are written into the website page when the editor inserts a block. They follow the **content language**, not the UI language.

```
blocks.js 8     Section title | Write something here.
blocks.js 9     Heading
blocks.js 10    Write something here.
blocks.js 14    Column one | Text for the first column. | Column two | Text for the second column.
blocks.js 15    Note: | Write the highlight here.
blocks.js 16    Quotation text. | — Name, Role
blocks.js 17    Button text
blocks.js 19    Heading | Heading | Cell | Cell                (table)
blocks.js 25    Caption                                       (figure caption)
blocks.js 28    Post title | Short description of the post. | View post →   ("Image post" card)
structure.js 142-146  Section title | Write something here. | Sub-heading | Videos | Describe the picture or event here. | Highlights | Card 1..3 texts
```
Also: profile `newPage.body` ("Write your text here."), `server/templates.js:5` default body, `app.js:605` "New detail" and `blocks.js:68` PLACEHOLDER map (listed above).

## D. Server messages that reach the screen (curated, about 75)

They arrive as `ApiError.message` (`public/js/api.js:5`) or as status badges. Keys are the English text.

```
server/index.js    24 Internal error | 39 Wrong host | 42 This link has expired. Start Site Studio again. | 104 Not found | 113 Preview is read-only
server/http.js     31 not signed in to Site Studio (reopen it from the launcher) | 32 missing X-Studio header | 34 cross-origin request refused | 50 Upload too large
server/api.js      41 Give the page a title | 43 A page called {slug} already exists | 44 /{slug}/ is already used by another page
                   50 Only pages in _pages can be deleted here | 58 Page has no front matter | 76 Not an editable setting
                   165 Unknown API {name} | 167 This website is not on this computer yet. | 179 Not a data file
server/site.js     37 Path outside the site | 119 Unknown page | 130 Unknown block | 136 Reload the page
                   148 This page was opened before Site Studio restarted. Reload the page.
                   163 This file changed on disk since you opened it (another edit or a git pull).
server/assets.js   58 HEIC photos (from iPhone) can't be shown on the web. Export the photo as JPEG and upload that.
                   59 .{ext} files can't be uploaded as {kind}. Allowed: {list}
                   60 That file is over 95 MB. GitHub can't store files that large; compress it or host it elsewhere (YouTube for videos).
                   61 That SVG contains scripts and was refused. | 65 Bad folder | 72 Large file (over 50 MB): GitHub will warn about it.
server/git.js      36 You have unsaved or uncommitted changes to files that this would overwrite. Commit or stash them first.
                   37 GitHub refused the request. Sign in again with an account that has push access.
                   38 GitHub has newer changes. Pull first, then push again.
                   39 Could not reach GitHub. Check the internet connection.
                   47 Sign in with GitHub first so commits have an author. | 53 Path outside the repository
                   57 status labels: modified, added, deleted, renamed, copied, type changed, conflict, new   (badges in the Changes list)
                   97 Write a short message describing the change. | 102 Nothing to commit: there are no changes.
                   109 Switch to a branch before pushing. | 150 GitHub kept changing while publishing. Try again in a minute.
                   162 incoming status labels: new, modified, deleted, renamed
                   187 "{name}" is not a valid branch name (use letters, numbers and dashes).
                   207 The {b} branch is protected and can't be deleted here. | 208 Switch to another branch before deleting this one.
                   247 Bad commit id | 249 … (truncated) | 264 This is a new file. Confirm deleting it. | 280 Bad stash | 292 Bad repository name
server/github.js   32 GitHub API {status} | 67 Can't reach GitHub to check your access to {repo}
                   85 Sign in with GitHub first (Git tab, Sign in). | 86 @{login} doesn't have push access to {repo}.
                   90 Browser sign-in needs a GitHub OAuth App client ID in config.json (see README). Use a personal access token meanwhile.
                   96 GitHub device sign-in failed | 113 That doesn't look like a GitHub token. | 114 GitHub rejected that token.
                   130 Give the pull request a title
server/theme.js    57 This site is missing the theme hook (_includes/theme-vars.html). | 61 Bad theme name "{name}" | 64 Unknown selector {sel}
                   67 Bad value for {k} | 75 Active theme not found
server/optimize.js 159 missing image tool (run the installer) | 166 missing video tool (run the installer) | 169 missing PDF tool (run the installer)
server/yaml-edit.js 15 YAML error: {msg} | 46 YAML edit did not round-trip at {path} | 75 Cannot set {path} | 108 YAML delete failed
server/update.js   14, 30 self-update messages (the file is deleted in the Chen copy)
GitHub Pages build statuses shown raw (git.js panel line 185): built, errored, building; Actions conclusions: success, failure, cancelled
```
Git's own English output (`detail`, pull/push text) is shown as-is in some toasts: leave it in English.

## E. Hub page (`server/index.js:48-73`, 15 strings)

```
52     On this computer | Not downloaded yet | Open editor | Download | (card tagline from the profile)
60     Good morning | Good afternoon | Good evening
61     <title>Site Studio</title>
63     Site Studio                              (brand)
65     Which website would you like to edit?
66     Edit pages like a document, see every change instantly, and publish when you're ready. Nothing goes live until you press Publish.
69-71  Click anything to select it, double-click text to type.
       Save (⌘S) keeps changes on this computer, with drafts saved automatically.
       Publish puts your saved changes on the live website in about a minute.     (rewrite while Publish is off)
72     Open Site Studio with the launcher (Start Site Studio) to use it in this browser.
```

## F. GrapesJS built-in labels (about 100 keys)

GrapesJS `i18n.messages` takes the structure of `node_modules/grapesjs/locale/en.mjs` (97 keys). There is **no `zh` locale** in 0.23.9 (`ko.mjs` is the closest template). Keys that appear in Studio: `domComponents.names.*` (Box, Text, Image, Video, Link, Map, Table, Table row, Table cell: layer list and badges), `deviceManager.*`, `selectorManager.*` (Classes, Selected, States), `styleManager.empty`, `styleManager.sectors.*`, `styleManager.properties.*` (box-shadow, margin/padding sides, border radius corners, background parts), `traitManager.empty`, `traitManager.label`, `traitManager.traits.*` (placeholders; link target "This window / New window"), `assetManager.*`, `canvas.frameTitle` ("Editor canvas").
Property labels of the 38 style properties in `editor.js:206-209` (font-family, font-size, font-weight, color, line-height, letter-spacing, text-align, text-decoration, text-transform, font-style, margin, padding, width, max-width, height, min-height, background-color, background, border, border-radius, box-shadow, opacity, display, flex-direction, justify-content, align-items, gap, float, position, top, right, bottom, left, z-index, list-style-type, object-fit, object-position, aspect-ratio) are generated from the property name by GrapesJS: translate through `styleManager.properties.<name>`. [VERIFY in the browser which select-option labels (bold, center...) GrapesJS reads from i18n.]

## G. Per-site profile labels (data in `sites/*.json`, shown in the UI)

For the Chen profile these English strings go through `t()` or get a `label_zh` sibling: `parts[].label` (Header, Footer, Sidebar), `frontMatter[].label` (Page title, Search description, Banner image, Banner focus), `collections[].label`, `fields[].label` / `help` (about 25 across publications, news, media, students, grants, courses, awards, metrics), `cards[].label`, `config[].label`, `theme.layout[].label` (Page width, Header height, Sidebar width), `hero` label.
`app.js:275,287,295,296` builds "+ Add {noun}", "Add a new {noun}", "Double-click to edit this {noun}", "Edit this {noun}", "Delete this {noun}" from `col.label.toLowerCase().replace(/s$/, '')` (app.js:268): an English-only plural hack. For Chinese use the full label (add an optional `singular` key per collection).

## H. Strings that must NOT be translated

Font family names (`app.js:22`, `theme.js:7`); CSS values (`center top`, `2px solid currentColor`); API paths and HTTP verbs; icon names; keyboard keys (`Enter`, `Tab`, `Escape`); `⌘` hints; file names, commit subjects, YAML and page content; git output; the words GitHub and Git themselves (translate the verbs around them).
