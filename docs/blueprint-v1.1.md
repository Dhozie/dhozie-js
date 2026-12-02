# Dhozie.js — Project Blueprint v1.1

**Author:** Okoli Chidozie Kingsley
**Revised:** 30 November 2026
**Supersedes:** Blueprint v1.0 (November 2026)
**Status:** Approved — this document governs the build. Where it disagrees with v1.0, this wins.

---

## 0. What changed from v1.0

v1.0 was a strong spec. It was also written before anyone looked at the live site, and it carried three problems: an unverified author byline, a course-marketing voice, and one unresolved architecture decision. v1.1 fixes those and tightens scope.

| # | Topic | v1.0 said | v1.1 decides |
| --- | --- | --- | --- |
| 1 | Author | "Parth Sharma / parthh.in" | **Okoli Chidozie Kingsley.** The byline was a template artifact. It is removed everywhere. |
| 2 | Product | Personal journal *and* a training platform with testimonials | **Personal learning journal. One voice.** No testimonials, no "book a session", no course funnel. |
| 3 | Markdown | Left as an open question | **Author in Markdown, pre-render to static HTML at build.** No browser-side parser. |
| 4 | Lesson template | 10 mandatory sections | **5 required, 5 optional.** |
| 5 | Metadata | `lessons.json` *and* frontmatter | **Frontmatter is the single source of truth.** The build generates `lessons.json`. |
| 6 | Progress | "Documented topics and completed projects" | **Every number derived at build.** Hand-typed counts are a build error, not a style choice. |
| 7 | Nav | 6 destinations from day one | **5 now** (Home, Learn, Projects, About, Contact). Challenges ships when the first challenge exists. |
| 8 | Scope | Foundation → docs → projects → challenges | Same phases, but **each phase has a content gate** — a phase is not done because pages exist. |
| 9 | Existing site | "Audit, then decide what to retain" | **Audited.** Nothing structural is retained. See §13. |

---

## 1. What this site is

One sentence: **a documented record of learning JavaScript, written so another beginner can follow it.**

Three pillars, in priority order:

1. **Learn & document** — the lessons. This is the product.
2. **Practise** — exercises attached to lessons, not a separate app.
3. **Build & show** — projects that prove the concepts, each linked back to the lessons it uses.

The portfolio supports the journal. The journal never becomes a marketing funnel.

### What this site is not

- Not a course business (no pricing, testimonials, bookings).
- Not a blog (lessons have a fixed template and a status; posts don't).
- Not a dashboard (the homepage shows at most six sections).
- Not a playground (no code execution in v1 — see §11).

---

## 2. Success criteria for v1

v1 is done when all of these are true — not when the pages look right.

| Area | Criterion |
| --- | --- |
| Lessons | ≥ 3 lessons with `status: documented`, each passing the lesson checklist (§6.3) |
| Projects | ≥ 1 project page with a real repo link and a working demo or clear absence of one |
| Navigation | 5 destinations, every link resolving, active state visible |
| Honesty | Zero hand-entered counts, zero invented metrics, zero dead `href="#"` |
| Themes | Light and dark, system-preference default, no flash on load |
| No-JS | Every page readable and navigable with JavaScript disabled |
| Accessibility | Keyboard-complete, visible focus, ≥ 4.5:1 body contrast, one `h1` per page |
| Performance | No webfont, no framework, no blocking third-party script; homepage JS < 20 KB |
| SEO | Title, description, canonical, OG tags, sitemap, favicon on every page |
| Build | `node build.mjs` fails on invalid frontmatter or a broken internal link |

---

## 3. Information architecture

### 3.1 Navigation

| Label | URL | Ships |
| --- | --- | --- |
| Home | `/` | v1 |
| Learn | `/learn/` | v1 |
| Projects | `/projects/` | v1 (index + 1 entry) |
| About | `/about/` | v1 |
| Contact | `/contact/` | v1 |
| Challenges | `/challenges/` | **when challenge #1 exists** |

Six destinations was never the problem. Building a destination with nothing behind it was. Add Challenges to the nav on the same commit that adds the first challenge.

### 3.2 URL scheme

Pretty URLs, trailing slash, folder-per-page. Netlify serves `dist/learn/variables/index.html` at `/learn/variables/` with no rewrite rules.

```
/                        /learn/                  /learn/variables/
/projects/               /projects/calculator/    /about/
/contact/                /404.html
```

### 3.3 Sidebar and detail pages

Lessons, project details, and challenges are reached from their section index — never from the main nav. The Learn index owns the roadmap and the search.

---

## 4. Content model

### 4.1 Frontmatter is the source of truth

One Markdown file per lesson. The file's frontmatter is the only place metadata is authored; the build derives `dist/data/lessons.json`, the sitemap, prev/next, related links, reading time, and every progress count from it.

Two sources of truth is how sites drift. One file per lesson, one place to edit.

```yaml
---
title: Variables
stage: 1
status: documented          # documented | practising | exploring | coming-up
summary: Store and name values so your program can reuse them.
date: 2026-11-30
prerequisites: []
related: [functions]
draft: false
---
```

### 4.2 Field contract

| Field | Type | Required | Rule |
| --- | --- | --- | --- |
| `title` | string | yes | Sentence case, ≤ 60 chars |
| `stage` | 1–10 | yes | Must exist in `content/roadmap.json` |
| `status` | enum | yes | `documented`, `practising`, `exploring`, `coming-up` |
| `summary` | string | yes | 80–160 chars, no trailing period needed |
| `date` | `YYYY-MM-DD` | yes | First published date |
| `updated` | `YYYY-MM-DD` | no | Defaults to `date` |
| `prerequisites` | slug[] | no | Must resolve to real lessons |
| `related` | slug[] | no | Must resolve to real lessons |
| `draft` | boolean | no | Default `false`. Drafts render with a banner and **never** count as documented |
| `tags` | string[] | no | Free-form, used by search |

The build **fails** on: unknown status, unknown stage, missing required field, duplicate slug, or a `related`/`prerequisites` slug that does not exist. Broken cross-references are cheaper to catch at build than in production.

### 4.3 Status is an editorial claim, not a page state

| Status | Means | Counts in progress? |
| --- | --- | --- |
| Documented | Studied, understood, written up | yes |
| Practising | Actively using it in code | yes (separately) |
| Exploring | Reading about it now | no |
| Coming up | Planned | no |

Creating a page does not make a topic documented. `draft: true` guarantees a file cannot inflate the numbers while it is still scaffolding.

### 4.4 Two kinds of progress, never mixed

- **Editorial progress** (mine): derived from lesson statuses at build time.
- **Visitor progress** (theirs): localStorage only, never sent anywhere, never displayed as mine.

v1 ships no visitor progress. It is a v2 feature and it lives in a different namespace (`dhozie:visitor:*`) so the two can never be confused.

---

## 5. Page blueprints

### 5.1 Home

Six sections maximum, in this order:

1. **Hero** — `Dhozie.js`, "My journey into JavaScript", one paragraph of what this is, two CTAs (Read the notes / See the projects). No stock photo. No counters.
2. **What's here** — three cards: Learn, Practise, Build. One line each.
3. **Roadmap preview** — the ten stages, compressed, with status chips. Links to `/learn/`.
4. **Latest documented lessons** — up to three, generated from frontmatter, newest first. Absent if none.
5. **Featured project** — the project marked `featured: true`.
6. **Closing** — one honest line about where the journey is now, plus GitHub/LinkedIn.

Deliberately absent: invented statistics, testimonials, newsletter, a progress ring.

### 5.2 Learn index

Roadmap first (expandable per stage, status chips), then the searchable lesson list. Search and filters are JavaScript enhancements over markup that is already complete without them.

### 5.3 Lesson page

Fixed template. Same shape every time so readers can skim.

| Section | Required |
| --- | --- |
| Introduction — what and why | yes |
| The concept in plain language | yes |
| Syntax — smallest working example | yes |
| How it works — line by line | yes |
| Practice — one task, with expected result | yes |
| Personal takeaway — what I found hard | yes (this is the journal) |
| Common mistakes | optional |
| Real-world use | optional |
| Related lessons | auto-generated |

Above the prose: stage, status, reading time, updated date. Beside it on desktop: a generated table of contents. Below it: previous/next.

### 5.4 Project page

Overview · problem · why I built it · features · concepts applied (linked to lessons) · challenges · how I solved them · screenshot or honest absence · **a live demo where the thing can actually be used** · demo link · repo link · what I learned.

If a section is not ready, the page says so in a sentence. It does not ship an empty heading.

### 5.5 About

Written in first person, updated as the journey moves: who I am, how I started, why I document it, what I know now, what I am learning next, links. No third-person bio, no "passionate developer" boilerplate.

### 5.6 Contact

Plain: one paragraph, email, GitHub, LinkedIn. **No form** until there is a service behind it. A `mailto:` link that works beats a form that silently drops submissions.

---

## 6. The lesson template

### 6.1 Five required sections, five optional

v1.0 required ten headings per lesson. That is a documentation page for a reference manual, not a learning journal, and it is the fastest way to stop writing. Required: introduction, concept, syntax, how it works, practice, takeaway. Everything else is optional and the template hides what is absent.

### 6.2 Reading time is computed

Words ÷ 220, rounded up, minimum one minute. Never typed by hand.

### 6.3 Lesson checklist (applies before `status: documented`)

- [ ] The concept is explained without jargon that has not been defined earlier in the page.
- [ ] Every code example runs as written.
- [ ] The line-by-line explanation covers each line that is not obvious.
- [ ] The practice task has a stated expected result.
- [ ] The takeaway is specific and personal ("I kept confusing `let` and `const` reassignment") — not "this was interesting".
- [ ] Frontmatter validates and `status` is honest.

---

## 7. Build pipeline

### 7.1 Decision

**Markdown in, static HTML out, at build time.** Netlify runs `node build.mjs`; the published site is plain files.

Why not the alternatives:

| Option | Why not |
| --- | --- |
| Render `.md` in the browser | Docs become invisible to search engines and to readers without JS, and show raw text before parsing. For a documentation site that is a self-inflicted wound. |
| Hand-write every lesson as HTML | Nothing stops nav/footer/TOC duplication except discipline, and search needs a hand-maintained index. Dies at lesson ten. |
| Full framework (Next/Astro) | Solves problems this project does not have and hides the HTML/CSS/JS the journal exists to teach. |
| Eleventy | Reasonable, but a dependency for what `build.mjs` does in ~400 lines. Add it only if the build outgrows this file. |

### 7.2 No runtime dependencies

The build uses Node built-ins only. No `marked`, no `gray-matter`, no bundler. The Markdown subset is deliberately small and documented in `build.mjs`; unsupported syntax falls through as text rather than silently mangling output.

This is also pedagogical: the person learning JavaScript owns a build script they can read end to end.

### 7.3 What the build produces

| Output | Source |
| --- | --- |
| `dist/**/index.html` | templates + Markdown |
| `dist/data/lessons.json` | lesson frontmatter |
| `dist/sitemap.xml` | page inventory |
| `dist/robots.txt` | static |
| `dist/assets/**` | copied verbatim |

### 7.4 Build-time guarantees

The build fails (non-zero exit) on:

- invalid or missing frontmatter, unknown status/stage, duplicate slugs
- a `related` or `prerequisites` slug that does not exist
- a relative internal link in rendered prose that does not resolve to a generated page

That last check is the one that keeps a hand-written site honest as it grows.

---

## 8. Design system

### 8.1 Direction

A documentation site that happens to be a portfolio: calm surfaces, one accent for action, code treated as first-class. Spacious, not decorative.

### 8.2 Tokens

Single source in `assets/css/main.css`. Themes swap token values on `html[data-theme]`; no duplicated rule sets.

```css
:root {
  --bg:            #0b1220;
  --bg-elevated:   #111c30;
  --bg-card:       #17243a;
  --text:          #f5f7fa;
  --text-muted:    #aab5c5;
  --border:        rgba(255, 255, 255, 0.10);
  --accent:        #ff9f43;
  --accent-strong: #ffb066;
  --accent-ink:    #1a1207;   /* text on accent fill */
  --link:          #7fb0ff;
  --code-bg:       #0d1729;
  --success:       #4ade80;
  --focus:         #ffd7a8;
}
```

Light theme is a token swap, not a second stylesheet. Amber on white is unreadable for text at 2:1, so light mode uses a darkened accent for anything textual and keeps `#ff9f43` for decoration only:

```css
html[data-theme="light"] {
  --bg: #f8f9fc; --bg-elevated: #ffffff; --bg-card: #ffffff;
  --text: #0d1626; --text-muted: #4a5568;
  --border: rgba(13, 22, 38, 0.12);
  --accent: #b45309; --accent-strong: #92400e; --accent-ink: #ffffff;
  --link: #1d4ed8; --code-bg: #f1f4fa; --focus: #92400e;
}
```

### 8.3 Typography

- **UI and prose:** system sans stack (`ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, …`). Zero bytes, renders as the reader's OS expects.
- **Code:** system mono stack (`ui-monospace, "Cascadia Code", "SF Mono", Consolas, …`).
- **No webfont.** v1.0's Rye face was decorative, readable only at display sizes, and cost 179 KB. A journal about code should read like documentation.
- Fluid scale via `clamp()`: 12/14/16/18/20/24/32/40/56. Body 17px at desktop, 16px on mobile, `line-height` 1.65 for prose.
- Prose measure capped at 68ch.

### 8.4 Spacing and shape

4px base scale (4/8/12/16/24/32/48/64/96). One radius scale (6/10/14/999). One shadow per theme. Borders do the separating, not shadows.

### 8.5 Component inventory

Nav, mobile drawer, theme toggle, button (primary/secondary/ghost), card, status chip, stage row, lesson list item, prose block, code block with copy, margin note, table, TOC, pager, footer, skip link, draft banner, topic ticker, hero code card.

Nothing else. New components require deleting one.

### 8.6 Personality layer

The site should feel written by a person, not generated. That is a design requirement, not decoration, so it is specified:

- **Hand-drawn accents** — wavy underlines on prose links and section titles, a taped margin note for asides, very low-opacity paper grain over the whole page.
- **Voice** — first person throughout ("I kept confusing…", "what tripped me up"), including in lesson bodies. No third-person biography, no "we".
- **Motion** — one thing moves for one reason: the hero caret blinks, the code card drifts, the topic ticker scrolls, sections reveal on first scroll, cards lift on hover. Scroll progress is a 3px gradient line.
- **Restraint** — no parallax, no scroll-jacking, nothing over 520 ms, and `prefers-reduced-motion` removes every animation without hiding any content.
- **A reveal can never trap content.** Only elements below the fold are hidden, and only after `IntersectionObserver` is confirmed; if the script fails, everything stays visible.

---

## 9. Interaction rules

1. **Progressive enhancement.** HTML works first. JavaScript adds: theme toggle, mobile drawer, lesson search, code copy, TOC highlight. With JS off, every page still reads and every link still works.
2. **No dead affordances.** An element that looks clickable does something. `href="#"` is a build error.
3. **Theme without flash.** A three-line inline script in `<head>` sets `data-theme` before paint. Stored preference → system preference → dark.
4. **Storage is untrusted.** Every `localStorage` access is wrapped; a storage failure degrades to "toggle works for this page" instead of breaking the page.
5. **Motion is restrained.** Transitions ≤ 200ms, no parallax, no scroll-jacking. `prefers-reduced-motion` disables what exists.
6. **No third-party scripts.** No icon kit, no analytics in v1. Icons are inline SVG (GitHub, LinkedIn, copy, menu).

---

## 10. Accessibility and SEO baselines

Not a later phase. These ship with the first page.

- Landmarks: `header`, `nav`, `main`, `footer`; skip link first in the DOM.
- One `h1` per page; heading order never skips a level.
- Visible `:focus-visible` ring at 3:1 against its background.
- Body text ≥ 4.5:1 in both themes; muted text ≥ 4.5:1 on its actual surface.
- Target size ≥ 44×44 for touch controls.
- `aria-current="page"` on the active nav item; `aria-expanded` on the drawer.
- Descriptive `title` and `description` per page; canonical URL; OG/Twitter tags; a real 1200×630 OG image.
- `sitemap.xml` and `robots.txt` generated; a styled `404.html`.

---

## 11. Deferred, with reasons

| Deferred | Why | Revisit when |
| --- | --- | --- |
| Challenges section | Needs 5+ lessons to attach to | Lesson 5 is documented |
| Playground / arbitrary code execution | Running reader-supplied code is a security surface, not a feature | Never, unless the site grows a backend. Hand-built demos (calculator, counter) are separate and stay hand-built |
| Accounts | No content requires identity | Never for v1 |
| Comments | Moderation cost exceeds value at this traffic | Only with real readership |
| Newsletter | Needs a real provider; a fake form is worse than none | If an audience appears |
| Visitor progress | Nice-to-have; must never be confused with editorial progress | After 10 lessons |
| Bookmarks, reading progress | Polish, not substance | After projects ship |
| Browser-side search index / fuzzy search | DOM filtering is enough under ~100 lessons | At 100 lessons |
| Analytics | Adds a privacy question to answer | When there is a question to answer |

---

## 12. Roadmap v1.1 (content-gated)

Phases are ordered by **what can be published**, not by what can be coded.

### Phase 1 — Foundation (code)
Responsive nav · design tokens · theme with no flash · Home · About · Contact · 404 · build pipeline · one real lesson proving the template.

**Gate:** homepage renders with JS disabled; every nav link resolves; Lighthouse accessibility ≥ 95.

### Phase 2 — Documentation (content)
Ten stages mapped, lessons 1–3 written and marked documented, search over the lesson list, code copy, TOC, prev/next, related.

**Gate:** 3 lessons documented and honest. If only 1 is ready, publish 1 — the status system exists precisely so the site can be truthful while incomplete.

### Phase 3 — Projects
Project template, the calculator documented as project #1, then the next build. Each project links to the lessons it used.

**Gate:** 1 project with a repo link and a real "what I learned" section.

### Phase 4 — Challenges
Categories, challenge template, hints and solutions, then the nav entry.

**Gate:** 5 lessons documented (enough to draw challenges from) and 1 challenge published.

### Phase 5 — Refinement
Cross-device testing, contrast audit, image optimisation, metadata, sitemap, deployment verification.

**Gate:** the §2 table passes end to end.

### Phase 6 — Expansion
Playground, visitor progress, bookmarks — only after Phases 1–5 are genuinely finished.

---

## 13. Disposition of the existing site

The audit of `dhoziejs.netlify.app` (see `VERDICT.md`) found a two-page course landing site: 6 code files, 3 commits, one 1.6 MB stock photo, fabricated counters ("150+ Fuctions Types"), dead CTAs, a non-functional newsletter form, and an `/about` page that is actually a calculator.

| Asset | Disposition |
| --- | --- |
| Both HTML pages | Deleted — wrong identity, wrong IA |
| `style.css`, `about.css` | Deleted — no tokens, inverted dark mode, decorative typeface |
| Rye font, hero photo, Font Awesome kit | Deleted — 179 KB + 1.6 MB + a third-party script for four dead icons |
| Calculator (`about.html` + `about.js`) | **Kept as project #1** — rewritten with a keypad, no `eval`, keyboard support |
| Mobile-nav and IntersectionObserver patterns | Harvested into `main.js` |
| GitHub → Netlify pipeline | Kept |

The rebuild is greenfield because the audit found no structural overlap with this blueprint — not because the work was bad. It was a first exercise, and it becomes the first documented project.

---

## 14. Decisions log

| Date | Decision | Rationale |
| --- | --- | --- |
| 2026-11-30 | Author is Okoli Chidozie Kingsley; "Parth Sharma" byline removed | Identity confirmed by the owner |
| 2026-11-30 | Personal journal, not a training business | Owner's stated intent |
| 2026-11-30 | Markdown → static HTML at build, zero runtime deps | SEO, no-JS, ownership, teaching value |
| 2026-11-30 | Frontmatter is the single source of truth; `lessons.json` is generated | Prevents metadata drift |
| 2026-11-30 | Greenfield rebuild; calculator retained as project #1 | No structural overlap with v1.0 site |
| 2026-11-30 | Five nav items until Challenges ships | No empty destinations |

## 15. Open items

| Item | Owner | Needed by |
| --- | --- | --- |
| Custom domain (e.g. `dhozie.dev`) or stay on `dhoziejs.netlify.app` | Kingsley | Phase 5 |
| Rewrite the two sample lessons in your own words, then clear `draft: true` | Kingsley | Phase 2 gate |
| Screenshot of the calculator project | Kingsley | Phase 3 |

---

## Appendix A — What Phase 1 actually built

Recorded on 30 November 2026 so the document and the repository cannot drift apart silently.

```
dhozie-js/
├── build.mjs                 build + validator, no dependencies
├── package.json              "build" and "preview"
├── netlify.toml              node build.mjs → dist, security headers
├── lib/
│   ├── html.mjs              escaping
│   ├── frontmatter.mjs       small YAML subset
│   ├── markdown.mjs          block + inline renderer, TOC extraction
│   └── highlight.mjs         build-time JS/JSON highlighting
├── templates/
│   ├── layout.mjs            head, nav, footer, theme boot, back-to-top
│   ├── pages.mjs             home, learn, lesson, projects, project, prose, contact, 404
│   └── demos.mjs             calculator and counter markup
├── content/
│   ├── roadmap.json          10 stages
│   ├── lessons/              variables.md, functions.md (both drafts)
│   ├── projects/             calculator.md, interactive-bits.md, taskflow.md
│   └── pages/                about.md, contact.md
├── data/site.json            identity, URL, email, social links
├── assets/
│   ├── css/main.css          tokens, layout and personality, ~1,620 lines
│   ├── js/main.js            theme, drawer, copy, filter, TOC, back-to-top, reveals
│   ├── js/demos.js           calculator + counter behaviour, project pages only
│   └── img/                  favicon.svg, og.png (1200×630)
├── tools/serve.mjs           local preview
└── docs/blueprint-v1.1.md    this document
```

### Verification performed

| Check | Result |
| --- | --- |
| Build | 11 pages, 2 lessons, 3 projects; 0 errors, 3 warnings (the intentional TODOs) |
| Internal links | 0 broken, checked across all 11 generated pages |
| Console | No errors or exceptions on 19 of 20 captured pages; the 20th is the 404 route, which correctly returns HTTP 404 |
| Viewports | 1440 and a true 390 px emulation; `scrollWidth` equals viewport width on both (no horizontal overflow) |
| Headings | Exactly one `h1` per page |
| Themes | Dark and light both render; stored preference wins; no flash before paint |
| Interactions | Theme toggle, mobile drawer, lesson search, status filter, code copy, calculator arithmetic, keyboard input, divisor-by-zero error, counter, back-to-top, embedded live demo — **10/10 automated checks pass** |
| No-JS | Learn page keeps all lessons, all nav links and all 10 stages with scripting disabled |
| Dependencies | Zero at build time and at runtime |

### Deliberate deviations from v1.0's folder sketch

- **One stylesheet, not four.** At ~1,040 lines with tokens, splitting into `components.css` / `documentation.css` / `responsive.css` would duplicate selectors and invite drift. Split when a single file passes roughly 1,500 lines.
- **No `assets/images/` and `assets/icons/`.** The site ships two images total and zero icon files; icons are inline SVG.
- **Frontmatter instead of authoring `data/lessons.json`.** The generated `dist/data/lessons.json` exists for tooling; the source of truth is each lesson file.
- **`build.mjs` lives at the root** rather than in a `scripts/` folder, because it is the entry point a reader should find first.

