# Hugo conversion: reference

What was done on 2026-12-13 to turn the hand-written HTML site into a
[Hugo](https://gohugo.io) site, where everything moved, and how to work with it.

---

## 1. Quick summary

| Item | Where / what |
|---|---|
| Backup of the original site | `..\personal-presence-archive-2026-12-13\` (full copy, including Git history) |
| Hugo version of the site | Git branch **`hugo`** in this repo |
| Original HTML site | Git branch **`main`**, unchanged. It is still what dylansears.org serves |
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
| `layouts/teaching-materials/list.html` | Teaching Materials page with course cards |
| `.gitignore` | Keeps Hugo's build output (`public/`) out of Git |
| `.github/workflows/hugo.yml` | Tells GitHub how to build and publish the Hugo site (see section 5) |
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
| Edit / add a course card | `content/teaching-materials/<course>.md`: `title`, `image`, `link`, body = description |
| Change Teaching Materials intro text | `content/teaching-materials/_index.md` |
| Update the CV or portfolio PDF | Replace the file in `static/static/` (same name), or point `pdf:` in `content/cv.md` / `content/teaching-portfolio.md` at the new file |
| Change the name, photo or social links on the home page | `content/_index.md` |
| Add / reorder / rename menu items | `[menus]` section of `hugo.toml` |
| Change colors, spacing, fonts | `static/css/style.css` (unchanged from main; same design tokens at the top) |

Research-area and course files never become pages of their own. They only
show up inside the home page and the Teaching Materials page (this is the
`cascade` / `build` setting in each folder's `_index.md`).

---

## 5. Previewing and publishing

### Preview on your computer
1. Install Hugo once: `winget install Hugo.Hugo.Extended`, then restart VS Code.
2. In the VS Code terminal, on the `hugo` branch: `hugo server`
3. Open http://localhost:1313. The page reloads automatically whenever you save a file.

(The PDF viewer works here too, because `hugo server` is a real web server.)

### Build the finished site
`hugo` writes the complete site to `public/`. Those are plain HTML, CSS and JS
files, the same kind of files the `main` branch has now.

### Going live (not done yet)
dylansears.org is still served from the `main` branch's HTML files, so nothing
on the `hugo` branch is live. The build instructions for GitHub are already in
`.github/workflows/hugo.yml` (added 2026-12-13). It runs only on pushes to
`main` and only once Pages is switched to GitHub Actions, so it's inactive for now.

To switch:
1. **Keep a copy of the HTML site as a branch** (optional but recommended):
   `git switch main`, then `git switch -c html-site`, then `git push -u origin html-site`.
2. **GitHub repo → Settings → Pages → Build and deployment → Source:** change
   "Deploy from a branch" to **GitHub Actions**. The current site stays up
   until the next deployment replaces it.
3. **Check the custom domain** on that same Settings → Pages screen: it should
   still say `dylansears.org` with "Enforce HTTPS" ticked. With GitHub Actions
   publishing, *this setting* is what controls the domain (the `CNAME` file is
   not used for it).
4. **Merge `hugo` into `main`:** on GitHub, open a pull request from `hugo` →
   `main` and merge it. That push starts the workflow.
5. **Watch it run** in the repo's **Actions** tab (about a minute). A green check
   means it's live. Then check dylansears.org.

From then on, every push to `main` rebuilds and publishes the site.

**To go back** to the HTML site: set Source back to "Deploy from a branch",
pick the `html-site` branch (folder `/ (root)`), and save.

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

### Changes made after the conversion (hugo branch only)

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

## 7. Going back

- `git switch main` returns to the original HTML site at any time. The two
  branches are independent.
- The archive folder in section 2 is a second, separate safety copy.

---

## 8. Academic Notes and Blog

Added 2026-12-13 (hugo branch only).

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
