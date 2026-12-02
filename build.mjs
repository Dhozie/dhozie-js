#!/usr/bin/env node
/**
 * Dhozie.js build.
 *
 * Markdown in, static HTML out. No dependencies: everything below uses Node
 * built-ins. Run with `node build.mjs`; Netlify runs the same command.
 *
 * The build is also the validator. It fails on invalid frontmatter, unknown
 * statuses or stages, unresolved cross-references, and broken internal links —
 * because a hand-maintained site rots silently otherwise.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readFrontmatter } from "./lib/frontmatter.mjs";
import { renderMarkdown } from "./lib/markdown.mjs";
import { escapeHtml } from "./lib/html.mjs";
import { layout } from "./templates/layout.mjs";
import * as pages from "./templates/pages.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const TODAY = new Date().toISOString().slice(0, 10);

const LESSON_STATUSES = ["documented", "practising", "exploring", "coming-up"];
const PROJECT_STATUSES = ["built", "in-progress", "planned"];
const DEMO_WIDGETS = ["calculator", "counter"];

const errors = [];
const warnings = [];

const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), "utf8");
const readJson = (relative) => JSON.parse(read(relative));

const site = readJson("data/site.json");
const roadmap = readJson("content/roadmap.json").stages;

function listMarkdown(relativeDir) {
  const dir = path.join(ROOT, relativeDir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => `${relativeDir}/${name}`);
}

function isDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}

function readingTime(body) {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

/* ------------------------------------------------------------------ */
/* Load and validate content                                           */
/* ------------------------------------------------------------------ */

function loadLessons() {
  return listMarkdown("content/lessons").map((file) => {
    const slug = path.basename(file, ".md");
    const { data, body } = readFrontmatter(read(file), file);
    const stage = roadmap.find((entry) => entry.stage === data.stage);

    if (!data.title) fail(`${file}: missing required field "title"`);
    if (!data.summary) fail(`${file}: missing required field "summary"`);
    if (!isDate(data.date)) fail(`${file}: "date" must be YYYY-MM-DD`);
    if (data.updated && !isDate(data.updated)) fail(`${file}: "updated" must be YYYY-MM-DD`);
    if (!LESSON_STATUSES.includes(data.status)) {
      fail(`${file}: status "${data.status}" is not one of ${LESSON_STATUSES.join(", ")}`);
    }
    if (!stage) fail(`${file}: stage "${data.stage}" is not declared in content/roadmap.json`);
    if (data.summary && data.summary.length > 200) warn(`${file}: summary is ${data.summary.length} characters; keep it under 160`);
    if (body.includes("TODO")) warn(`${file}: contains a TODO — fine for a draft, not for a published lesson`);

    const rendered = renderMarkdown(body, { minHeading: 2 });

    return {
      slug,
      file,
      title: data.title,
      summary: data.summary,
      stage: data.stage,
      stageTitle: stage ? stage.title : "",
      status: data.status,
      draft: data.draft === true,
      tags: Array.isArray(data.tags) ? data.tags : [],
      prerequisites: Array.isArray(data.prerequisites) ? data.prerequisites : [],
      related: Array.isArray(data.related) ? data.related : [],
      date: data.date,
      updated: data.updated || data.date,
      readingTime: readingTime(body),
      html: rendered.html,
      toc: rendered.toc
    };
  });
}

function loadProjects() {
  return listMarkdown("content/projects").map((file) => {
    const slug = path.basename(file, ".md");
    const { data, body } = readFrontmatter(read(file), file);

    if (!data.title) fail(`${file}: missing required field "title"`);
    if (!data.summary) fail(`${file}: missing required field "summary"`);
    if (!isDate(data.date)) fail(`${file}: "date" must be YYYY-MM-DD`);
    if (!PROJECT_STATUSES.includes(data.status)) {
      fail(`${file}: status "${data.status}" is not one of ${PROJECT_STATUSES.join(", ")}`);
    }
    if (data.widget && !DEMO_WIDGETS.includes(data.widget)) {
      fail(`${file}: widget "${data.widget}" is not one of ${DEMO_WIDGETS.join(", ")}`);
    }
    if (data.embed && !/^https?:\/\//i.test(data.embed)) {
      fail(`${file}: "embed" must be an absolute http(s) URL`);
    }

    return {
      slug,
      file,
      title: data.title,
      summary: data.summary,
      status: data.status,
      stack: Array.isArray(data.stack) ? data.stack : [],
      repo: data.repo || "",
      demo: data.demo || "",
      featured: data.featured === true,
      widget: data.widget || "",
      embed: data.embed || "",
      lessons: Array.isArray(data.lessons) ? data.lessons : [],
      date: data.date,
      updated: data.updated || data.date,
      year: data.year || data.date.slice(0, 4),
      html: renderMarkdown(body, { minHeading: 2 }).html
    };
  });
}

function loadPage(name) {
  const file = `content/pages/${name}.md`;
  const { data, body } = readFrontmatter(read(file), file);
  if (!data.title) fail(`${file}: missing required field "title"`);
  if (!data.summary) fail(`${file}: missing required field "summary"`);
  if (body.includes("TODO")) warn(`${file}: still contains a TODO marker`);
  return {
    title: data.title,
    summary: data.summary,
    html: renderMarkdown(body, { minHeading: 2 }).html
  };
}

const lessons = loadLessons();
const projects = loadProjects();
const about = loadPage("about");
const contact = loadPage("contact");

/* ------------------------------------------------------------------ */
/* Cross-references                                                    */
/* ------------------------------------------------------------------ */

const lessonBySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]));
const projectBySlug = new Map(projects.map((project) => [project.slug, project]));

for (const lesson of lessons) {
  for (const slug of [...lesson.related, ...lesson.prerequisites]) {
    if (!lessonBySlug.has(slug)) fail(`${lesson.file}: references "${slug}", which is not a lesson`);
  }
  if (lesson.related.includes(lesson.slug)) warn(`${lesson.file}: lists itself in "related"`);
}

for (const project of projects) {
  for (const slug of project.lessons) {
    if (!lessonBySlug.has(slug)) fail(`${project.file}: references lesson "${slug}", which does not exist`);
  }
}

/* ------------------------------------------------------------------ */
/* Derived collections                                                 */
/* ------------------------------------------------------------------ */

const learnOrder = [...lessons].sort(
  (a, b) => a.stage - b.stage || a.title.localeCompare(b.title) || a.date.localeCompare(b.date)
);

const latest = [...lessons].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

const stages = roadmap.map((entry) => {
  const inStage = learnOrder.filter((lesson) => lesson.stage === entry.stage);
  const published = inStage.filter((lesson) => !lesson.draft);
  let status = "coming-up";
  if (published.some((lesson) => lesson.status === "documented")) status = "documented";
  else if (published.some((lesson) => lesson.status === "practising")) status = "practising";
  else if (published.some((lesson) => lesson.status === "exploring")) status = "exploring";

  return { ...entry, status, lessons: inStage };
});

const stats = {
  documented: lessons.filter((lesson) => !lesson.draft && lesson.status === "documented").length,
  inProgress: lessons.filter(
    (lesson) => lesson.draft || lesson.status === "practising" || lesson.status === "exploring"
  ).length,
  drafts: lessons.filter((lesson) => lesson.draft).length,
  projects: projects.filter((project) => project.status === "built").length,
  totalLessons: lessons.length,
  stages: stages.filter((stage) => stage.status !== "coming-up").length
};

const featured = projects.find((project) => project.featured) || projects.find((project) => project.status === "built");

const projectOrder = [...projects].sort(
  (a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date)
);

/* ------------------------------------------------------------------ */
/* Output                                                              */
/* ------------------------------------------------------------------ */

if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true, force: true });

function write(relative, contents) {
  const target = path.join(DIST, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents, "utf8");
}

function page(relative, options) {
  write(relative, layout({ site, ...options }));
}

page("index.html", {
  title: site.name,
  description: site.description,
  path: "/",
  current: "home",
  body: pages.home({ site, stats, stages, latest, featured, today: TODAY })
});

page("learn/index.html", {
  title: "Learning notes",
  description: "JavaScript lessons written as I learn them: one note per concept, with where it stands, a working example, and a task to finish.",
  path: "/learn/",
  current: "learn",
  body: pages.learn({ stages, lessons: learnOrder, stats })
});

for (const lesson of learnOrder) {
  const position = learnOrder.indexOf(lesson);
  page(`learn/${lesson.slug}/index.html`, {
    title: lesson.title,
    description: lesson.summary,
    path: `/learn/${lesson.slug}/`,
    current: "learn",
    ogType: "article",
    body: pages.lessonPage({
      lesson,
      prev: learnOrder[position - 1] || null,
      next: learnOrder[position + 1] || null,
      related: lesson.related.map((slug) => lessonBySlug.get(slug)).filter(Boolean)
    })
  });
}

page("projects/index.html", {
  title: "Projects",
  description: "The projects that came out of these notes — what they do, which concepts they used, and what broke along the way.",
  path: "/projects/",
  current: "projects",
  body: pages.projects({ projects: projectOrder })
});

for (const project of projectOrder) {
  page(`projects/${project.slug}/index.html`, {
    title: project.title,
    description: project.summary,
    path: `/projects/${project.slug}/`,
    current: "projects",
    ogType: "article",
    body: pages.projectPage({
      project,
      relatedLessons: project.lessons.map((slug) => lessonBySlug.get(slug)).filter(Boolean),
      widget: project.widget
    }),
    scripts: project.widget ? ["/assets/js/demos.js"] : []
  });
}

page("about/index.html", {
  title: about.title,
  description: about.summary,
  path: "/about/",
  current: "about",
  body: pages.prosePage({ page: about, eyebrow: "About" })
});

page("contact/index.html", {
  title: contact.title,
  description: contact.summary,
  path: "/contact/",
  current: "contact",
  body: pages.contactPage({ site, page: contact })
});

page("404.html", {
  title: "Page not found",
  description: "That page does not exist. The learning notes are the best place to start.",
  path: "/404.html",
  current: "",
  body: pages.notFound()
});

/* Static files ------------------------------------------------------- */

fs.cpSync(path.join(ROOT, "assets"), path.join(DIST, "assets"), { recursive: true });

write(
  "data/lessons.json",
  `${JSON.stringify(
    learnOrder.map((lesson) => ({
      slug: lesson.slug,
      url: pages.lessonHref(lesson),
      title: lesson.title,
      summary: lesson.summary,
      stage: lesson.stage,
      stageTitle: lesson.stageTitle,
      status: lesson.status,
      draft: lesson.draft,
      readingTime: lesson.readingTime,
      date: lesson.date,
      updated: lesson.updated,
      tags: lesson.tags
    })),
    null,
    2
  )}\n`
);

const sitemapEntries = [
  { path: "/", lastmod: TODAY },
  { path: "/learn/", lastmod: TODAY },
  { path: "/projects/", lastmod: TODAY },
  { path: "/about/", lastmod: TODAY },
  { path: "/contact/", lastmod: TODAY },
  ...learnOrder.map((lesson) => ({ path: `/learn/${lesson.slug}/`, lastmod: lesson.updated })),
  ...projectOrder.map((project) => ({ path: `/projects/${project.slug}/`, lastmod: project.updated }))
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) =>
      `  <url><loc>${new URL(entry.path, site.url).href}</loc><lastmod>${entry.lastmod}</lastmod></url>`
  )
  .join("\n")}
</urlset>
`;

write("sitemap.xml", sitemap);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", site.url).href}\n`);

/* ------------------------------------------------------------------ */
/* Internal link check                                                 */
/* ------------------------------------------------------------------ */

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const brokenLinks = [];

for (const file of walk(DIST).filter((name) => name.endsWith(".html"))) {
  const html = fs.readFileSync(file, "utf8");
  const from = `/${path.relative(DIST, file).split(path.sep).join("/")}`;

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (/^(?:[a-z]+:|\/\/|#)/i.test(url)) continue;

    const target = url.split("#")[0].split("?")[0];
    if (!target) continue;

    let resolved = target.startsWith("/")
      ? path.join(DIST, target)
      : path.join(path.dirname(file), target);

    if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      resolved = path.join(resolved, "index.html");
    }

    if (!fs.existsSync(resolved)) {
      brokenLinks.push(`${from} → ${url}`);
    }
  }
}

if (brokenLinks.length) {
  fail(`broken internal links:\n  - ${[...new Set(brokenLinks)].join("\n  - ")}`);
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

const pageCount = walk(DIST).filter((name) => name.endsWith(".html")).length;
const assetCount = walk(path.join(DIST, "assets")).length;

console.log(`Dhozie.js build — ${pageCount} pages, ${lessons.length} lessons, ${projects.length} projects, ${assetCount} assets`);
console.log(`  documented: ${stats.documented} · drafts: ${stats.drafts} · stages started: ${stats.stages}/${stages.length}`);

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const message of warnings) console.log(`  - ${message}`);
}

if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log("\nBuild ok.");
