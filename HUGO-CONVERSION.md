# Hugo conversion: reference

What was done on 2026-12-13 to turn the hand-written HTML site into a
[Hugo](https://gohugo.io) site, where everything moved, and how to work with it.

---

## 1. Quick summary

| Item | Where / what |
|---|---|
| Backup of the original site | `..\personal-presence-archive-2026-12-13\` (full copy, including Git history) |
| Hugo version of the site | Git branch **`main`** (built on the `hugo` branch, merged 2026-12-14). Live on dylansears.org |
| Original HTML site | The archive folder below, and `main`'s history before the merge |
| Hosting | **Cloudflare Pages** builds the site from GitHub on every push to `main` (see section 5) |
| Page text | Now in `.md` files under `content/` |
| Your CSS / JS / images / PDFs | Unchanged, moved into `static/` (one small CSS edit, see section 6) |
| Header + navigation | Written once in `layouts/partials/nav.html`; menu items listed in `hugo.toml` |
| Tested with | Hugo v0.172.2. Every page's text, title and menu was compared against the original and matches (one intentional fix, see section 6) |

---

## 2. The backup (archive)

`C:\Users\dylan\Dropbox\999 - ARCHIVE\WebDev\personal-presence-archive-2026-12-13\`

- A byte-for-byte copy of the whole `personal-presence` folder as it was before
  the conversion (256 files, 8.7 MB), including the hidden `.git` folder.
- Its latest commit is `01326b7` (the PDF viewer), the same as `main`.
- It is a separate folder and nothing points at it. You can open it, browse it
  or zip it, and it is never affected by work in this repo.

---

## 3. Where everything moved

### Files that moved (contents unchanged)

| Before (main branch) | After (hugo branch) |
|---|---|
| `css/style.css` | `static/css/style.css` |
| `js/theme.js` | `static/js/theme.js` |
| `js/research-areas.js` | `static/js/research-areas.js` |
| `js/pdf-viewer.js` | `static/js/pdf-viewer.js` |
| `images/*` | `static/images/*` |
| `static/*.pdf` | `static/static/*.pdf` |
| `CNAME` | `static/CNAME` |
| `README.md` | `README.md` (not moved) |

Hugo copies everything in `static/` to the finished site as-is. So the PDFs
sit in `static/static/` to keep their public address the same
(`dylansears.org/static/CV-WEBSITE-DRAFT-SEARS.pdf`).

### HTML pages → Markdown content + shared templates

Each old page was split in two: its **words** went to a `.md` file in
`content/`, and its **structure** became a template in `layouts/` that all
pages share.

| Old page | Text now lives in | Built by template | Public address |
|---|---|---|---|
| `index.html` | `content/_index.md` (name, photo, social links)<br>`content/research-areas/*.md` (one file per pill) | `layouts/index.html` | `/` and `/index.html` |
| `about.html` | `content/about.md` | `layouts/_default/single.html` | `/about.html` |
| `research.html` | `content/research.md` | `layouts/_default/single.html` | `/research.html` |
| `teaching.html` | `content/teaching.md` | `layouts/_default/single.html` | `/teaching.html` |
| `teaching-materials.html` | `content/teaching-materials/_index.md` (intro text)<br>`content/teaching-materials/*.md` (one file per course card) | `layouts/teaching-materials/list.html` | `/teaching-materials.html` |
| `cv.html` | `content/cv.md` (settings only: PDF path, button text) | `layouts/_default/pdf.html` | `/cv.html` |
| `teaching-portfolio.html` | `content/teaching-portfolio.md` (settings only) | `layouts/_default/pdf.html` | `/teaching-portfolio.html` |

All public addresses are the same as before, so existing links keep working
(this is the `uglyURLs = true` setting in `hugo.toml`).

### New files

| File | Purpose |
|---|---|
| `hugo.toml` | Site settings and the **navigation menu** |
| `layouts/_default/baseof.html` | The outer page shell (`<html>`, `<head>`, header) shared by every page |
| `layouts/partials/head.html` | Fonts, `style.css` and `theme.js`, which every page loads |
| `layouts/partials/nav.html` | The nav bar + dark mode button, generated from the menu in `hugo.toml` |
| `layouts/_default/single.html` | Text pages (About, Research, Teaching Statement) |
| `layouts/_default/pdf.html` | PDF pages (CV, Teaching Portfolio) |
| `layouts/index.html` | Home page |
| `layouts/teaching-materials/list.html` | Teaching Materials page with course cards (cards: `layouts/partials/resource-card.html`) |
| `.gitignore` | Keeps Hugo's build output (`public/`) out of Git |
| `layouts/partials/asset.html` | Adds a version code to CSS/JS links (see section 5, "Browser caching") |
| `layouts/404.html` | The "Page not found" page (styles: "Page not found" section of `style.css`) |
| `HUGO-CONVERSION.md` | This document |

---

## 4. How to make common edits

Text files use **Markdown**: blank line = new paragraph, `**bold**`,
`*italics*`, `[link text](https://...)`, `1.` for numbered lists. The block
between the `---` lines at the top of each file is **front matter**
(settings such as the page title).

| I want to… | Edit |
|---|---|
| Change About / Research / Teaching Statement text | `content/about.md`, `content/research.md`, `content/teaching.md` |
| Change a page's heading | `title:` in that page's front matter |
| Change a page's browser-tab / menu name | `linkTitle:` in front matter (menu names are in `hugo.toml`) |
| Write a research-area description | `content/research-areas/<area>.md` (body text, several paragraphs are fine) |
| Add a research area | Copy one of those files, change `title:` and `weight:` (lower = further left) |
| Reorder research areas or course cards | Change their `weight:` numbers |
| Edit / add a course card | `content/teaching-materials/<course>.md`: `title`, `image`, `link`, `source`, `updated`, `label`, body = description (see section 9) |
| Change Teaching Materials intro text | `content/teaching-materials/_index.md` |
| Update the CV or portfolio PDF | Replace the file in `static/static/` (same name), or point `pdf:` in `content/cv.md` / `content/teaching-portfolio.md` at the new file |
| Change the name, photo or social links on the home page | `content/_index.md` |
| Add / reorder / rename menu items | `[menus]` section of `hugo.toml` |
| Change colors, spacing, fonts | `static/css/style.css` (colors, spacing and fonts are set as variables at the top) |

Research-area and course files never become pages of their own. They only
show up inside the home page and the Teaching Materials page (this is the
`cascade` / `build` setting in each folder's `_index.md`).

---

## 5. Previewing and publishing

### Preview on your computer
1. Install Hugo once: `winget install Hugo.Hugo.Extended`, then restart VS Code.
2. In the VS Code terminal: `hugo server`
3. Open http://localhost:1313. The page reloads automatically whenever you save a file.

(The PDF viewer works here too, because `hugo server` is a real web server.)

### Build the finished site
`hugo` writes the complete site to `public/` (plain HTML, CSS and JS files).
You don't need to do this to publish; Cloudflare runs it for you.

### How publishing works
```
edit files → commit → git push (GitHub, main branch)
                            │
                            ▼
   Cloudflare Pages notices the new commit, runs Hugo,
   and publishes the public/ folder  →  dylansears.org (≈1–2 min)
```

- **Every push to `main` goes live.** Preview first with `hugo server`.
- **Cloudflare project:** Workers & Pages → **dylan-sears-personal**. DNS for
  `dylansears.org` and `www` are CNAMEs to `dylan-sears-personal.pages.dev`.
- **Build settings** (Settings → Build): build command `hugo --gc`, output
  directory `public`, and the variable `HUGO_VERSION` = `0.172.2`
  (Settings → Variables and Secrets). To use a newer Hugo later, change that
  variable, after testing locally with the same version.
- **Build history and errors:** the project's **Deployments** tab. If a build
  fails, the previous version stays live; open the failed build to read its log.
- **Cloudflare drops `.html` from addresses:** `/about.html` redirects to
  `/about`. Old links keep working.
- **Unknown addresses show a "Page not found" page** (`layouts/404.html`,
  built as `404.html`) with links to the main sections, and a real 404 status.
- GitHub Pages is **unpublished**; it isn't used. The `static/CNAME` file is
  left over from GitHub Pages and is harmless.

### Browser caching
Cloudflare tells browsers they may reuse saved CSS/JS files for up to 4 hours.
To stop a visitor's browser from mixing an old stylesheet with new pages (which
breaks the layout), every CSS/JS link gets a version code made from the file's
contents, e.g. `/css/style.css?v=ad1b5e55`. When a file changes, its code
changes and browsers fetch the new one. This is automatic
(`layouts/partials/asset.html`). If you add a new CSS or JS file, link it the
same way: `{{ partial "asset.html" "js/my-file.js" }}`.

---

## 6. What changed besides moving things

Things a careful reader of the HTML would notice. Nothing changes how the site
looks, except where noted.

1. **Research page tab title fixed.** The original `research.html` tab said
   "Teaching" (copy-paste slip); it now says "Research".
2. **Research-area card styling moved to a wrapper.** In `static/css/style.css`,
   the card look (border, background, padding) moved from `.topic-panel p`
   to a new `.topic-card` that wraps the Markdown text. That way a description
   can have several paragraphs and still sit in one card. Looks the same with
   one paragraph.
3. **Research-area panel IDs** are now named after their files
   (`area-criminology`, `area-race-and-ethnicity`,
   `area-comparative-historical-methods`) instead of the hand-picked
   `area-race` / `area-methods`. They're internal only.
4. **Links are root-relative:** `/about.html` instead of `about.html`, and
   the Home link is `/index.html`. Same destinations.
5. **The unused `class="inactive"`** on nav links was dropped (no CSS used it).
6. **`<b>` → `<strong>`** for the "NOTE: under construction" line (Markdown's
   bold). Looks identical.
7. **Old commented-out code:**
   - The commented-out *Example Syllabus* section from `teaching-materials.html`
     is preserved as a comment at the bottom of
     `layouts/teaching-materials/list.html`, ready to re-enable.
   - The obsolete commented-out `course-mob` blocks were not carried over (still
     on `main` and in the archive).
8. **Curly quotes and dashes are left exactly as typed:** Hugo's automatic
   "smart quotes" are turned off in `hugo.toml`, so the text renders exactly as
   it did before.

---

### Changes made after the conversion

- **Pinned navigation bar (desktop).** The header now stays at the top while the page
  scrolls underneath it, with a lightly blurred background and a soft shadow that
  fades in once you scroll. All CSS, in the "Header & navigation" section of
  `static/css/style.css`. Header padding went from 2rem to 1rem top/bottom
  (`--header-pad-y`) so it takes less room.
- **Phone menu dropdown.** On screens 768px wide or less, the header is a slim
  pinned bar: your name (links home) on the left, the dark mode button and a
  menu button (☰) on the right. ☰ opens the full menu as a dropdown panel
  (the Teaching pages indented under a label, the current page highlighted),
  and turns into ✕ while open. Tap outside, tap ✕ or press Esc to close.
  No JavaScript: it uses the browser's built-in "popover" feature.
  The menu `<ul>` in `layouts/partials/nav.html` carries `popover`; the
  button carries `popovertarget="site-menu"`. Browsers too old for popovers
  get the plain stacked menu instead. Styles: "Phones" section of
  `static/css/style.css`. Desktop is unchanged.

- **Research dropdown, Academic Notes and Blog** (see section 8).
- **Research Materials page; Teaching Materials cards restyled to match** (see section 9).
- **Olive redesign** (2026-12-13). All in `static/css/style.css` unless noted:
  - *Colours* (the tokens at the top): neutral black/white/grey for text,
    cards and buttons; olive (`--accent`) only for small accents such as an
    opened research pill, the Dropbox/Post tags and link hovers.
  - *Page background* section: a soft olive gradient (`--wash-*`, `--glow-*`)
    with fine grain, on fixed layers behind the page. Grain strength is the
    `opacity` in `body::after`.
  - *Glass header*: mostly see-through with a strong blur (the `38%` in the
    `header::before` rule). The glass is drawn on `header::before`, not the
    header itself, so the desktop dropdowns can be frosted glass too (78%,
    blurred); browsers can't blur inside an element that is itself blurred.
    The phone menu is frosted as well.
  - *Translucent cards* section: every card is 72% opaque (`--card-bg`) with a
    light blur. All text sits on a card: article pages (statements, About,
    notes, posts, 404) are one card each; list pages put their title and
    intro on an `.intro-card`; Home's photo, name, pills and icons share a
    `.hero-card`. Those two wrappers were added to `layouts/index.html`,
    `layouts/notes/list.html`, `layouts/posts/list.html`,
    `layouts/_default/materials.html` and `layouts/teaching-materials/list.html`.

## 7. Going back

- **The original HTML site** is in the archive folder (section 2) and in `main`'s
  history: commit `3a823a0` is the last HTML version. To view it:
  `git switch --detach 3a823a0` (then `git switch main` to come back).
- **Undoing a bad change** that went live: `git revert <commit>` then push.
  Cloudflare rebuilds the previous state within a couple of minutes.
- The `hugo` branch is merged into `main` and no longer needed.

---

## 8. Academic Notes and Blog

Added 2026-12-13.

### Menu
- **Research** is now a dropdown (like Teaching) with **Research Statement**
  (`/research.html`, unchanged) and **Academic Notes** (`/notes/`).
- **Blog** is a new top-level link to `/posts/`. The home page's blog icon now
  points there too (`content/_index.md`).
- A dropdown or link is highlighted on its own pages *and* on pages inside
  them (for example "Research" while reading a note, "Blog" while reading a post).

### Academic Notes: `content/notes/`

```
content/notes/
├── _index.md                      ← the contents page: title + intro text
├── example-topic-theory/          ← one folder per topic
│   ├── _index.md                  ← topic title, description, weight
│   ├── example-note-one.md        ← one file per note
│   └── example-note-two.md
└── example-topic-methods/
    ├── _index.md
    └── example-methods-note.md
```

- `/notes/` shows every topic as a card listing its notes: a table of contents.
- Each topic also has its own page (`/notes/<topic>/`), and each note its own
  page with breadcrumbs ("Academic Notes › Topic"), an "Updated" date and a
  "← Back to topic" link.
- **Note front matter:** `title`, `description` (shown under the title in the
  contents), `date` (shown as "Updated"; use `lastmod:` for later revisions),
  `weight` (order), `toc: true` (adds an "On this page" box listing the note's
  `##` and `###` headings).
- **Linking between notes:** `[text]({{< relref "note-file-name.md" >}})`.
  Hugo fills in the address and reports an error if the note doesn't exist.
- **Add a topic:** copy a topic folder, rename it (the folder name becomes part
  of the address), edit its `_index.md`, and replace the notes inside.
- **The examples** (`example-topic-*`) are placeholders: rename or delete them.

### Blog: `content/posts/`

```
content/posts/
├── _index.md          ← the Blog page: title + intro text
├── example-post.md    ← one file per post or story
└── example-story.md
```

- `/posts/` lists everything newest first, as cards with date, reading time,
  a label and an excerpt. Each post has older/newer links at the bottom.
- **Post front matter:** `title`, `date` (sets the order), `postType` (the
  label, e.g. `Post` or `Story`; any word works), `description` (the excerpt;
  without one, the first ~40 words are used, set by `summaryLength` in `hugo.toml`).
- **New post:** copy an example, rename the file (the name becomes its address,
  e.g. `my-first-post.md` → `/posts/my-first-post.html`), and edit the top block.
- **The examples** are placeholders: replace or delete them.

### Files added or changed

| File | What |
|---|---|
| `hugo.toml` | Research dropdown + Blog in `[menus]`; `summaryLength`; `[markup.tableOfContents]` |
| `content/notes/**`, `content/posts/**` | New content (placeholders) |
| `content/_index.md` | Blog icon now links to `/posts/` |
| `layouts/notes/list.html` | Contents page and topic pages |
| `layouts/notes/single.html` | A note |
| `layouts/posts/list.html` | The Blog page |
| `layouts/posts/single.html` | A post |
| `layouts/partials/breadcrumbs.html` | "Academic Notes › Topic" trail |
| `layouts/partials/note-list.html` | The list of notes inside a topic card |
| `layouts/partials/post-meta.html` | Date · reading time · label line |
| `layouts/partials/nav.html` | Highlighting for pages inside a section |
| `layouts/index.html` | Internal social links open in the same tab |
| `static/css/style.css` | New "Academic Notes & Blog" section; `.prose` added to the long-form page rules so these pages share their width and spacing |

---

## 9. Research Materials (and Teaching Materials)

Added 2026-12-13. A page of buttons that open your public Dropbox folders,
listed under **Research → Research Materials** (`/research-materials.html`).

### Editing it: `content/research-materials.md`
Everything lives in the top block of this one file. Each folder is an entry
under `materials:`:

```yaml
materials:
  - title: "Dissertation Archival Sources"
    description: "One or two sentences about what's inside."
    url: "https://www.dropbox.com/scl/fo/...?dl=0"
    source: Dropbox          # small label; optional
    updated: 2026-12-13      # shows "Updated December 13, 2026"; optional
    label: "Open folder"     # button text; optional, this is the default
```

- **Getting the link:** in Dropbox, *Share → Copy link* on the folder. A link
  ending `?dl=0` opens Dropbox's folder preview; `?dl=1` downloads it as a zip.
- **Not ready yet?** Leave `url: "#"` and the button shows a greyed-out
  "Link coming soon" instead of a link.
- Buttons open in a new tab. Entries appear in the order you list them.
- The text below the top block is the introduction shown above the cards.
- **The three examples** are placeholders: replace or delete them.

### Teaching Materials uses the same cards
The Teaching Materials page (`/teaching-materials.html`) now uses the same
card design, with each course's picture in place of the folder icon. Courses
stay one `.md` file each in `content/teaching-materials/`; their front matter
takes the same fields, except the link is called `link` (Hugo reserves `url`
for a page's own address):

```yaml
---
title: "Intro to Sociology"
weight: 10                      # order on the page
image: images/intro-plc.jpg
link: "https://www.dropbox.com/scl/fo/...?dl=0"   # or "#" for "Link coming soon"
source: Dropbox                 # small tag; optional
updated: 2026-12-13             # optional
label: "Open materials"         # button text; optional, this is the default
---
Course description (Markdown).
```

Before this change the whole course card was one big link; now the card is
plain and the button is the link, as on Research Materials.

### Files added or changed

| File | What |
|---|---|
| `hugo.toml` | "Research Materials" added to the Research dropdown (`weight = 33`) |
| `content/research-materials.md` | The page text and the list of folders (placeholders) |
| `layouts/_default/materials.html` | Turns the list into cards with buttons |
| `layouts/partials/resource-card.html` | One card; shared by both materials pages |
| `layouts/teaching-materials/list.html` | Course cards now use the shared card |
| `content/teaching-materials/*.md` | Added `source: Dropbox`; the old `mainClass` line removed from `_index.md` |
| `static/css/style.css` | New "Research & Teaching Materials" section (cards stack, with a full-width button, on phones); the old "Teaching materials cards" section (`.course-mat`, `.crsimg`) removed |
