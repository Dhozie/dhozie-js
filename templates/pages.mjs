import { escapeHtml } from "../lib/html.mjs";
import { demos, embedDemo } from "./demos.mjs";

const STATUS_LABEL = {
  documented: "Documented",
  practising: "Practising",
  exploring: "Exploring",
  "coming-up": "Coming up",
  built: "Built",
  "in-progress": "In progress",
  planned: "Planned"
};

const chip = (status, label) =>
  `<span class="chip chip--${status}">${escapeHtml(label || STATUS_LABEL[status] || status)}</span>`;

export const lessonHref = (lesson) => `/learn/${lesson.slug}/`;
export const projectHref = (project) => `/projects/${project.slug}/`;

function formatDate(iso) {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** A link into a file inside a repo reads better as "Source" than "Repository". */
const repoLabel = (url) => (/\/blob\//.test(url) ? "Source" : "Repository");

function sectionHead(title, href, linkLabel) {
  return `<div class="section__head">
      <h2 class="section__title">${title}</h2>
      ${href ? `<a class="section__link" href="${href}">${linkLabel} <span aria-hidden="true">→</span></a>` : ""}
    </div>`;
}

function lessonCard(lesson, stageTitle) {
  const draft = lesson.draft ? `<span class="chip chip--draft">Draft</span>` : chip(lesson.status);
  return `<li class="lesson-item">
      <div class="lesson-item__top">
        <a class="lesson-item__title" href="${lessonHref(lesson)}">${escapeHtml(lesson.title)}</a>
        ${draft}
      </div>
      <p class="lesson-item__summary">${escapeHtml(lesson.summary)}</p>
      <p class="lesson-item__meta">Stage ${lesson.stage} · ${escapeHtml(stageTitle)} · ${plural(lesson.readingTime, "min")} read</p>
    </li>`;
}

function ticker(stages) {
  const topics = [...new Set(stages.flatMap((stage) => stage.topics))].slice(0, 18);
  const group = (hidden) =>
    `<div class="ticker__group"${hidden ? ' aria-hidden="true"' : ""}>${topics
      .map((topic) => `<span>${escapeHtml(topic)}</span>`)
      .join("")}</div>`;

  return `<div class="ticker" aria-hidden="true">
  <div class="ticker__track">${group(false)}${group(true)}</div>
</div>`;
}

function codeCard() {
  return `<aside class="code-card" aria-hidden="true">
    <div class="code-card__bar"><span></span><span></span><span></span><em>me.js</em></div>
    <pre><code><span class="tok-key">const</span> me = {
  name: <span class="tok-str">"Chidozie"</span>,
  learning: <span class="tok-str">"JavaScript"</span>,
  started: <span class="tok-num">2026</span>,
  status: <span class="tok-str">"still going"</span>
};<span class="caret"></span></code></pre>
  </aside>`;
}

export function home({ site, stats, stages, latest, featured, today }) {
  const latestList = latest.length
    ? `<ul class="lesson-list">${latest.map((lesson) => lessonCard(lesson, lesson.stageTitle)).join("")}</ul>`
    : `<p class="empty">Nothing published yet. Two notes are drafted and sitting in the workshop — they'll appear here the moment I've rewritten them in my own words.</p>`;

  const roadmap = stages
    .map(
      (stage) => `<li class="roadmap__item">
        <span class="roadmap__num">${String(stage.stage).padStart(2, "0")}</span>
        <span class="roadmap__title">${escapeHtml(stage.title)}</span>
        ${chip(stage.status)}
      </li>`
    )
    .join("");

  const projectBlock = featured
    ? `<article class="project-feature">
        <div class="project-feature__body">
          <p class="eyebrow">The first one</p>
          <h3 class="project-feature__title"><a href="${projectHref(featured)}">${escapeHtml(featured.title)}</a></h3>
          <p>${escapeHtml(featured.summary)}</p>
          <ul class="tag-list">${featured.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
          <a class="btn btn--ghost" href="${projectHref(featured)}">Read what went wrong</a>
        </div>
      </article>`
    : `<p class="empty">No project written up yet.</p>`;

  return `<section class="hero">
  <div class="shell">
    <div class="hero__grid">
      <div class="hero__inner">
        <p class="eyebrow">Okoli Chidozie Kingsley · learning in public</p>
        <h1 class="hero__title">My journey into JavaScript</h1>
        <p class="hero__lede">I'm Chidozie. I'm teaching myself JavaScript, and this is where I keep the notes — what finally clicked, what I got wrong twice, and the small things I built to prove it. I write it down so I don't forget, and because the version of me from three months ago would have found it useful.</p>
        <div class="hero__actions">
          <a class="btn btn--primary" href="/learn/">Read my notes</a>
          <a class="btn btn--ghost" href="/projects/">See what I've built</a>
        </div>
      </div>
      ${codeCard()}
    </div>
  </div>
</section>

${ticker(stages)}

<section class="section" data-reveal>
  <div class="shell">
    ${sectionHead("What I'm actually doing", "/learn/", "Start with the roadmap")}
    <div class="card-grid">
      <article class="card" data-reveal>
        <h3 class="card__title">I write it down</h3>
        <p class="card__text">Every concept I get through gets its own note: the plain explanation, the smallest example that works, then the line-by-line. If I can't explain it, I don't get to call it documented.</p>
      </article>
      <article class="card" data-reveal>
        <h3 class="card__title">I practise it</h3>
        <p class="card__text">Each note ends with a small task I have to actually do, and a description of what the result should look like. Reading about it was never the same as being able to do it.</p>
      </article>
      <article class="card" data-reveal>
        <h3 class="card__title">I build it</h3>
        <p class="card__text">Then I build something with it — a calculator, a list, a page. Building is where the gaps show up, which is exactly why I do it before moving on.</p>
      </article>
    </div>
  </div>
</section>

<section class="section section--alt" data-reveal>
  <div class="shell">
    ${sectionHead("Where I am on the map", "/learn/", "Open the notes")}
    <p class="section__lede">Ten stages, in the order I'm actually moving through them. A stage only earns the documented label when the write-up exists — not when I've merely heard of the topic.</p>
    <ol class="roadmap" data-reveal>${roadmap}</ol>
  </div>
</section>

<section class="section" data-reveal>
  <div class="shell">
    ${sectionHead("Latest notes", "/learn/", "All of them")}
    ${latestList}
  </div>
</section>

<section class="section section--alt" data-reveal>
  <div class="shell">
    ${sectionHead("What I've built", "/projects/", "All projects")}
    ${projectBlock}
  </div>
</section>

<section class="section" data-reveal>
  <div class="shell closing">
    <h2 class="section__title">Where I'm at</h2>
    <p class="closing__lede">As of ${formatDate(today)} I've got ${plural(stats.drafts, "note")} drafted, ${plural(stats.documented, "note")} published, and ${plural(stats.projects, "project")} finished. That's the honest state of it — and every number on this page is counted from the files, so it can't quietly flatter me.</p>
    <p class="closing__links">
      <a class="btn btn--primary" href="/learn/">Start reading</a>
      <a class="btn btn--ghost" href="${escapeHtml(site.github)}" rel="me noopener">Follow along on GitHub</a>
    </p>
  </div>
</section>`;
}

export function learn({ stages, lessons, stats }) {
  const stageBlocks = stages
    .map((stage) => {
      const items = lessons.filter((lesson) => lesson.stage === stage.stage);
      const list = items.length
        ? `<ul class="stage__lessons">${items
            .map(
              (lesson) =>
                `<li><a href="${lessonHref(lesson)}">${escapeHtml(lesson.title)}</a> ${
                  lesson.draft ? `<span class="chip chip--draft">Draft</span>` : chip(lesson.status)
                }</li>`
            )
            .join("")}</ul>`
        : `<p class="stage__empty">Nothing written for this stage yet.</p>`;

      return `<details class="stage" id="stage-${stage.stage}"${items.length ? " open" : ""}>
        <summary class="stage__summary">
          <span class="stage__num">${String(stage.stage).padStart(2, "0")}</span>
          <span class="stage__title">${escapeHtml(stage.title)}</span>
          ${chip(stage.status)}
        </summary>
        <div class="stage__body">
          <p class="stage__topics">${stage.topics.map((topic) => escapeHtml(topic)).join(" · ")}</p>
          ${list}
        </div>
      </details>`;
    })
    .join("");

  const lessonItems = lessons
    .map((lesson) => {
      const draft = lesson.draft ? `<span class="chip chip--draft">Draft</span>` : chip(lesson.status);
      return `<li class="lesson-item" data-lesson data-status="${lesson.draft ? "draft" : lesson.status}" data-stage="${lesson.stage}"
          data-search="${escapeHtml(`${lesson.title} ${lesson.summary} ${lesson.stageTitle} ${(lesson.tags || []).join(" ")}`.toLowerCase())}">
        <div class="lesson-item__top">
          <a class="lesson-item__title" href="${lessonHref(lesson)}">${escapeHtml(lesson.title)}</a>
          ${draft}
        </div>
        <p class="lesson-item__summary">${escapeHtml(lesson.summary)}</p>
        <p class="lesson-item__meta">Stage ${lesson.stage} · ${escapeHtml(lesson.stageTitle)} · ${plural(lesson.readingTime, "min")} read · updated ${formatDate(lesson.updated)}</p>
      </li>`;
    })
    .join("");

  const empty = lessons.length
    ? ""
    : `<p class="empty">No lesson files yet. Add a Markdown file to <code>content/lessons/</code> and it appears here on the next build.</p>`;

  return `<div class="shell page">
  <header class="page__header" data-reveal>
    <p class="eyebrow">Learn</p>
    <h1>Learning notes</h1>
    <p class="page__lede">One note per concept, in the order I actually studied them. I'd rather leave a visible gap than write something that sounds confident and turns out to be wrong — so every note tells you exactly where it stands.</p>
    <p class="page__meta">${plural(stats.documented, "note")} published · ${plural(stats.drafts, "draft")} · ${stages.length} stages planned</p>
  </header>

  <section class="learn-roadmap" aria-labelledby="roadmap-title" data-reveal>
    <h2 id="roadmap-title" class="section__title">The road I'm walking</h2>
    <div class="stages">${stageBlocks}</div>
  </section>

  <section class="learn-list" aria-labelledby="notes-title" data-reveal>
    <h2 id="notes-title" class="section__title">Everything I've written</h2>
    <div class="filter-bar" data-filter-bar>
      <label class="visually-hidden" for="lesson-search">Search notes</label>
      <input class="filter-bar__input" id="lesson-search" type="search" placeholder="Search by title, topic or stage…" data-lesson-search autocomplete="off">
      <label class="visually-hidden" for="lesson-status">Filter by status</label>
      <select class="filter-bar__select" id="lesson-status" data-lesson-status>
        <option value="">All statuses</option>
        <option value="documented">Documented</option>
        <option value="practising">Practising</option>
        <option value="exploring">Exploring</option>
        <option value="coming-up">Coming up</option>
        <option value="draft">Draft</option>
      </select>
      <p class="filter-bar__count" data-lesson-count aria-live="polite"></p>
    </div>
    ${empty}
    <ul class="lesson-list" data-lesson-list>${lessonItems}</ul>
    <p class="empty" data-lesson-empty hidden>Nothing matches that search. Try a stage name, or clear the box.</p>
  </section>
</div>`;
}

export function lessonPage({ lesson, prev, next, related }) {
  const draftBanner = lesson.draft
    ? `<div class="draft-banner" role="note">
        <strong>Draft.</strong> I'm still rewriting this one. It shows the shape of a note but stays out of every count until it's in my own words and <code>draft: true</code> is gone.
      </div>`
    : "";

  const toc =
    lesson.toc.length >= 2
      ? `<aside class="toc" aria-labelledby="toc-title">
          <h2 class="toc__title" id="toc-title">On this page</h2>
          <ul class="toc__list">${lesson.toc
            .map(
              (item) =>
                `<li class="toc__item toc__item--h${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`
            )
            .join("")}</ul>
        </aside>`
      : "";

  const pager = `<nav class="pager" aria-label="Lesson navigation">
      ${
        prev
          ? `<a class="pager__link pager__link--prev" href="${lessonHref(prev)}"><span class="pager__label">Previous</span><span class="pager__title">${escapeHtml(prev.title)}</span></a>`
          : `<span class="pager__link pager__link--empty"></span>`
      }
      ${
        next
          ? `<a class="pager__link pager__link--next" href="${lessonHref(next)}"><span class="pager__label">Next</span><span class="pager__title">${escapeHtml(next.title)}</span></a>`
          : `<span class="pager__link pager__link--empty"></span>`
      }
    </nav>`;

  const relatedBlock = related.length
    ? `<section class="related" aria-labelledby="related-title">
        <h2 id="related-title" class="section__title">Where this connects</h2>
        <ul class="lesson-list">${related
          .map(
            (item) =>
              `<li class="lesson-item">
                 <div class="lesson-item__top">
                   <a class="lesson-item__title" href="${lessonHref(item)}">${escapeHtml(item.title)}</a>
                   ${item.draft ? `<span class="chip chip--draft">Draft</span>` : chip(item.status)}
                 </div>
                 <p class="lesson-item__summary">${escapeHtml(item.summary)}</p>
               </li>`
          )
          .join("")}</ul>
      </section>`
    : "";

  return `<article class="lesson">
  <div class="shell">
    <p class="breadcrumb"><a href="/learn/">Learn</a> <span aria-hidden="true">/</span> Stage ${lesson.stage} · ${escapeHtml(lesson.stageTitle)}</p>

    <header class="lesson__header">
      <h1>${escapeHtml(lesson.title)}</h1>
      <p class="lesson__lede">${escapeHtml(lesson.summary)}</p>
      <ul class="lesson__meta">
        <li>${lesson.draft ? `<span class="chip chip--draft">Draft</span>` : chip(lesson.status)}</li>
        <li>${plural(lesson.readingTime, "min")} read</li>
        <li>Updated ${formatDate(lesson.updated)}</li>
      </ul>
    </header>

    ${draftBanner}

    <div class="lesson__grid${toc ? " lesson__grid--with-toc" : ""}">
      <div class="prose">${lesson.html}</div>
      ${toc}
    </div>

    ${pager}
    ${relatedBlock}
  </div>
</article>`;
}

export function projects({ projects: list }) {
  const cards = list
    .map(
      (project) => `<article class="project-card" data-reveal>
        <div class="project-card__top">
          <h2 class="project-card__title"><a href="${projectHref(project)}">${escapeHtml(project.title)}</a></h2>
          ${chip(project.status)}
        </div>
        <p class="project-card__summary">${escapeHtml(project.summary)}</p>
        <ul class="tag-list">${project.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <p class="project-card__links">
          ${project.repo ? `<a href="${escapeHtml(project.repo)}" rel="noopener">${repoLabel(project.repo)}</a>` : `<span class="muted">No repository yet</span>`}
          ${project.demo ? `<a href="${escapeHtml(project.demo)}">Live demo</a>` : `<span class="muted">No live demo yet</span>`}
        </p>
      </article>`
    )
    .join("");

  return `<div class="shell page">
  <header class="page__header" data-reveal>
    <p class="eyebrow">Projects</p>
    <h1>What the notes turned into</h1>
    <p class="page__lede">Every project here started as a note. I list what I used, what broke, and what I'd do differently — including the parts that still don't work properly.</p>
  </header>
  <div class="project-grid">${cards}</div>

  <div class="coming-next" data-reveal>
    <p class="coming-next__dots" aria-hidden="true"><span></span><span></span><span></span></p>
    <h2 class="coming-next__title">More projects coming up — stay tuned</h2>
    <p class="coming-next__text">An expense tracker and a weather app are next. They'll appear here when they actually work, with the same honesty as the ones above: what I used, what broke, and what I'd change.</p>
    <p class="coming-next__meta">This card updates when they're finished. Not before.</p>
  </div>
</div>`;
}

export function projectPage({ project, relatedLessons, widget }) {
  const links = `<li>${project.repo ? `<a href="${escapeHtml(project.repo)}" rel="noopener">${repoLabel(project.repo)}</a>` : `<span class="muted">No repository yet</span>`}</li>
      <li>${project.demo ? `<a href="${escapeHtml(project.demo)}">Live demo</a>` : `<span class="muted">No live demo yet</span>`}</li>`;

  const demoBlock = project.embed
    ? embedDemo(project.embed, project.title)
    : widget && demos[widget]
      ? demos[widget]()
      : "";

  const lessonsUsed = relatedLessons.length
    ? `<section class="related" aria-labelledby="used-title">
        <h2 id="used-title" class="section__title">The notes behind it</h2>
        <ul class="lesson-list">${relatedLessons
          .map(
            (lesson) =>
              `<li class="lesson-item">
                 <div class="lesson-item__top">
                   <a class="lesson-item__title" href="${lessonHref(lesson)}">${escapeHtml(lesson.title)}</a>
                   ${lesson.draft ? `<span class="chip chip--draft">Draft</span>` : chip(lesson.status)}
                 </div>
                 <p class="lesson-item__summary">${escapeHtml(lesson.summary)}</p>
               </li>`
          )
          .join("")}</ul>
      </section>`
    : "";

  return `<article class="lesson">
  <div class="shell">
    <p class="breadcrumb"><a href="/projects/">Projects</a> <span aria-hidden="true">/</span> ${escapeHtml(project.title)}</p>

    <header class="lesson__header">
      <h1>${escapeHtml(project.title)}</h1>
      <p class="lesson__lede">${escapeHtml(project.summary)}</p>
      <ul class="lesson__meta">
        <li>${chip(project.status)}</li>
        ${project.year ? `<li>${escapeHtml(String(project.year))}</li>` : ""}
        <li>Updated ${formatDate(project.updated || project.date)}</li>
      </ul>
    </header>

    <ul class="tag-list tag-list--lg">${project.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    <ul class="project-links">${links}</ul>

    ${demoBlock}

    <div class="lesson__grid">
      <div class="prose">${project.html}</div>
    </div>

    ${lessonsUsed}
  </div>
</article>`;
}

export function prosePage({ page, eyebrow }) {
  return `<div class="shell page page--narrow">
  <header class="page__header" data-reveal>
    <p class="eyebrow">${escapeHtml(eyebrow)}</p>
    <h1>${escapeHtml(page.title)}</h1>
    <p class="page__lede">${escapeHtml(page.summary)}</p>
  </header>
  <div class="prose prose--page" data-reveal>${page.html}</div>
</div>`;
}

export function contactPage({ site, page }) {
  const linkedin = site.linkedin
    ? `<li><span class="contact-list__label">LinkedIn</span><a href="${escapeHtml(site.linkedin)}" rel="me noopener">${escapeHtml(site.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</a></li>`
    : `<li><span class="contact-list__label">LinkedIn</span><span class="muted">Not set up yet — GitHub is the reliable way to reach me.</span></li>`;

  return `<div class="shell page page--narrow">
  <header class="page__header" data-reveal>
    <p class="eyebrow">Contact</p>
    <h1>${escapeHtml(page.title)}</h1>
    <p class="page__lede">${escapeHtml(page.summary)}</p>
  </header>

  <div class="prose prose--page" data-reveal>${page.html}</div>

  <ul class="contact-list" data-reveal>
    <li><span class="contact-list__label">Email</span><a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a></li>
    <li><span class="contact-list__label">GitHub</span><a href="${escapeHtml(site.github)}" rel="me noopener">${escapeHtml(site.github.replace(/^https?:\/\/(www\.)?/, ""))}</a></li>
    ${linkedin}
  </ul>

  <p class="muted contact-note">No contact form. A form with nothing behind it swallows messages, and I'd rather you knew that before typing one out.</p>
</div>`;
}

export function notFound() {
  return `<div class="shell page page--narrow">
  <header class="page__header">
    <p class="eyebrow">404</p>
    <h1>This one wandered off</h1>
    <p class="page__lede">The page you asked for isn't here — either I haven't written it yet, or it moved when I rebuilt the site. The roadmap on the Learn page is the best map I can offer.</p>
  </header>
  <p><a class="btn btn--primary" href="/learn/">Back to the notes</a></p>
</div>`;
}
