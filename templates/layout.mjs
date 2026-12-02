import { escapeHtml } from "../lib/html.mjs";

export const NAV = [
  { href: "/", label: "Home", key: "home" },
  { href: "/learn/", label: "Learn", key: "learn" },
  { href: "/projects/", label: "Projects", key: "projects" },
  { href: "/about/", label: "About", key: "about" },
  { href: "/contact/", label: "Contact", key: "contact" }
];

/** Runs before first paint so the correct theme is applied without a flash. */
const THEME_BOOT = `document.documentElement.classList.add("js");try{var t=localStorage.getItem("dhozie:theme");var s=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:s}catch(e){document.documentElement.dataset.theme="dark"}`;

const SUN_ICON = `<svg class="icon icon--sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;

const MOON_ICON = `<svg class="icon icon--moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5 8.5 8.5 0 1 0 20.5 14.3Z"/></svg>`;

function navItem(item, current) {
  const active = item.key === current;
  return `<li><a class="site-nav__link" href="${item.href}"${active ? ' aria-current="page"' : ""}>${item.label}</a></li>`;
}

export function layout({
  site,
  title,
  description,
  path: pagePath,
  current = "",
  body,
  bodyClass = "",
  ogType = "website",
  scripts = []
}) {
  const isHome = pagePath === "/";
  const documentTitle = isHome ? `${site.name} — ${site.tagline}` : `${title} · ${site.name}`;
  const canonical = new URL(pagePath, site.url).href;
  const ogImage = new URL("/assets/img/og.png", site.url).href;
  const year = new Date().getFullYear();
  const linkedin = site.linkedin
    ? `<li><a href="${escapeHtml(site.linkedin)}" rel="me noopener">LinkedIn</a></li>`
    : "";

  return `<!doctype html>
<html lang="${site.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(documentTitle)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#0b1220" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f8f9fc" media="(prefers-color-scheme: light)">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${escapeHtml(site.name)}">
<meta property="og:title" content="${escapeHtml(documentTitle)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/css/main.css">
<script>${THEME_BOOT}</script>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ""}>
<div class="scroll-progress" data-progress aria-hidden="true"></div>
<a class="skip-link" href="#main">Skip to content</a>

<header class="site-header">
  <div class="shell site-header__inner">
    <a class="brand" href="/" aria-label="${escapeHtml(site.name)} — home">
      <span class="brand__mark" aria-hidden="true">&lt;/&gt;</span>
      <span class="brand__name">Dhozie<span class="brand__suffix">.js</span></span>
    </a>

    <nav class="site-nav" id="site-nav" aria-label="Primary">
      <ul class="site-nav__list">
        ${NAV.map((item) => navItem(item, current)).join("\n        ")}
      </ul>
    </nav>

    <div class="site-header__tools">
      <button type="button" class="theme-toggle" data-theme-toggle aria-label="Switch colour theme">
        ${SUN_ICON}${MOON_ICON}
      </button>

      <button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
        <span class="nav-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
    </div>
  </div>
</header>

<main id="main">
${body}
</main>

<footer class="site-footer">
  <div class="shell site-footer__inner">
    <div class="site-footer__col">
      <p class="site-footer__brand">Dhozie<span>.js</span></p>
      <p class="site-footer__note">A personal JavaScript learning journal by ${escapeHtml(site.author)}.</p>
    </div>

    <nav class="site-footer__col" aria-label="Footer">
      <h2 class="site-footer__title">Site</h2>
      <ul class="site-footer__links">
        ${NAV.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join("\n        ")}
      </ul>
    </nav>

    <div class="site-footer__col">
      <h2 class="site-footer__title">Elsewhere</h2>
      <ul class="site-footer__links">
        <li><a href="${escapeHtml(site.github)}" rel="me noopener">GitHub</a></li>
        ${linkedin}
        <li><a href="mailto:${escapeHtml(site.email)}">Email</a></li>
      </ul>
    </div>
  </div>

  <div class="shell site-footer__bottom">
    <p>© ${year} ${escapeHtml(site.author)}.</p>
    <p>Hand-built with HTML, CSS and JavaScript. No framework, no trackers.</p>
  </div>
</footer>

<button type="button" class="to-top" data-to-top aria-label="Back to top" title="Back to top">
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>
</button>

${scripts.map((src) => `<script src="${src}" defer></script>`).join("\n")}
<script src="/assets/js/main.js" defer></script>
</body>
</html>`;
}
