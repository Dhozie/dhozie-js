# Dhozie.js

A personal JavaScript learning journal by **Okoli Chidozie Kingsley**.

Lessons written for beginners, the practice attached to them, and the projects that came out of them. Hand-built with HTML, CSS and JavaScript — no framework, no runtime dependencies, no trackers.

The governing document is [`docs/blueprint-v1.1.md`](docs/blueprint-v1.1.md). Where this README and the blueprint disagree, the blueprint wins.

---

## Running it

Node 20 or newer. Nothing to install.

```bash
node build.mjs            # build into dist/
node tools/serve.mjs      # preview at http://127.0.0.1:4000
```

Or with npm scripts:

```bash
npm run build
npm run preview           # builds, then serves
```

There is no `npm install` step, because there are no dependencies.

### In VS Code

- **Ctrl+Shift+B** runs the build.
- `Terminal → Run Task → Build and preview` builds, then serves `dist/` on port 4000.
- **Live Server** works too, but only if it is pointed at `dist/`. `.vscode/settings.json` already sets `liveServer.settings.root` to `/dist`, so right-clicking `dist/index.html` → *Open with Live Server* is enough. Serving the project root will show a directory listing, not the site — the pages use absolute paths and pretty URLs.
- Live Server reloads the browser when `dist/` changes, which only happens after a build. Editing `content/*.md` does not rebuild anything by itself.

## Deploying

Netlify is already configured in `netlify.toml`:

- build command: `node build.mjs`
- publish directory: `dist`

Point a new Netlify site at this repository and it deploys on every push to `main`. No environment variables, no functions.

---

## Writing a lesson

1. Create `content/lessons/my-topic.md`.
2. Add frontmatter:

```yaml
---
title: My topic
stage: 3
status: documented
summary: One sentence, 80–160 characters, saying what the reader gets.
date: 2026-12-01
related: [variables]
tags: [functions]
draft: false
---
```

3. Write the body in Markdown, starting at `##`. The page title comes from `title`; a `#` in the body is demoted to `##` so every page keeps exactly one `h1`.
4. Run `node build.mjs`. The build refuses to publish invalid frontmatter, an unknown stage or status, a `related` slug that does not exist, or a broken internal link.

### Frontmatter fields

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Sentence case |
| `stage` | yes | 1–10, must exist in `content/roadmap.json` |
| `status` | yes | `documented`, `practising`, `exploring`, `coming-up` |
| `summary` | yes | 80–160 characters; used for cards and meta description |
| `date` | yes | `YYYY-MM-DD`, first published |
| `updated` | no | Defaults to `date` |
| `prerequisites` | no | Array of lesson slugs |
| `related` | no | Array of lesson slugs |
| `tags` | no | Free-form, used by search |
| `draft` | no | `true` renders a banner and excludes the lesson from every count |

### The status rule

A lesson counts as **documented** only when it is actually written and understood. `draft: true` exists so a file can be scaffolded without inflating the numbers — the homepage counts are computed at build time from these files, so there is nothing to keep in sync by hand and nothing to quietly overstate.

## Writing a project

`content/projects/name.md`, with `title`, `summary`, `status` (`built`, `in-progress`, `planned`), `stack`, optional `repo`, `demo`, `embed`, `year`, `lessons` (slugs it uses), `featured`, and `widget`.

- `demo` is the link shown on the card and the page. It can be an external URL or an internal anchor like `/projects/calculator/#demo`.
- `embed` frames a deployed app inside the page. Use it when the thing is already deployed elsewhere and reimplementing it here would be dishonest:<br>`embed: https://hng-project.netlify.app/`

A project with `embed` gets a framed live demo (lazy, titled, with a direct link out). A project with `widget` gets one of the local demos below. `embed` wins if both are set.

### Live demos

A project page can embed a working demo instead of linking away from it. Set `widget` in the frontmatter to one of the widgets in `templates/demos.mjs`:

| `widget` | Renders |
| --- | --- |
| `calculator` | The calculator, with a "things worth trying" panel |
| `counter` | The animated counter, run on scroll and on demand |

The markup comes from `templates/demos.mjs`; the behaviour lives in `assets/js/demos.js`, which the build only loads on pages that declare a widget. Add a new widget by exporting it from `demos.mjs`, adding it to the `demos` map, and adding its name to `DEMO_WIDGETS` in `build.mjs` — an unknown widget fails the build rather than rendering an empty section.

Demo code is hand-written and scoped to the demo. There is no user-supplied code execution, and no `eval`.

## What the build produces

| Output | From |
| --- | --- |
| `dist/**/index.html` | templates + Markdown |
| `dist/data/lessons.json` | lesson frontmatter |
| `dist/sitemap.xml`, `dist/robots.txt` | page inventory |
| `dist/assets/**` | copied verbatim |

---

## Current state (deliberately honest)

Both shipped lessons are **drafts**. They demonstrate the lesson template and are excluded from the progress counts, so the homepage currently reports *0 documented*.

To publish one: rewrite the body in your own words (especially the "What I found hard" section, which must be yours), then set `draft: false`. Update `status` only if the claim is true.

Other open items:

- `content/pages/about.md` contains bracketed `[…]` placeholders and a `TODO` — fill them in.
- The calculator project has no live demo URL beyond the in-page demo; the page explains that the repository version still uses `eval`.
- Both lessons carry a `TODO` in the takeaway section; the build prints a warning for each.

## Layout

```
build.mjs              the whole build, ~350 lines, no dependencies
lib/                   markdown, frontmatter, highlighting, escaping
templates/             layout shell + page templates
content/
  lessons/*.md         one file per lesson
  projects/*.md
  pages/*.md           about, contact
  roadmap.json         the ten stages
data/site.json         name, author, URL, email, social links
assets/                css, js, img (og.png, favicon.svg)
tools/serve.mjs        local preview
docs/blueprint-v1.1.md the spec this follows
```

## Principles

- Every number on the site is computed from content, never typed.
- With JavaScript off, every page still reads and every link still works.
- No dead affordances: if it looks clickable, it does something.
- No framework until vanilla becomes the actual bottleneck.
