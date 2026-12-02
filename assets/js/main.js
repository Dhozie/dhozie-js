/**
 * Dhozie.js — progressive enhancement only.
 *
 * Everything here is additive: with JavaScript disabled the pages still read,
 * the navigation still works, and the lesson list is still complete. Nothing
 * below is required to understand the content.
 */

(() => {
  "use strict";

  /* Storage is untrusted: private mode, blocked cookies, and embedded webviews
     can all throw. A failure must degrade the feature, never the page. */
  const store = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        /* ignore */
      }
    }
  };

  /* ---------------------------------------------------------------- theme */

  const root = document.documentElement;
  const themeToggle = document.querySelector("[data-theme-toggle]");

  function paintThemeLabel() {
    if (!themeToggle) return;
    const isDark = root.dataset.theme !== "light";
    const label = isDark ? "Switch to light theme" : "Switch to dark theme";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
  }

  paintThemeLabel();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      store.set("dhozie:theme", next);
      paintThemeLabel();

      themeToggle.classList.add("is-spinning");
      window.setTimeout(() => themeToggle.classList.remove("is-spinning"), 420);
    });
  }

  /* ------------------------------------------------------- scroll progress */

  const progress = document.querySelector("[data-progress]");

  if (progress) {
    let queued = false;

    const updateProgress = () => {
      queued = false;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    };

    const queueProgress = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(updateProgress);
    };

    window.addEventListener("scroll", queueProgress, { passive: true });
    window.addEventListener("resize", queueProgress);
    updateProgress();
  }

  /* --------------------------------------------------------- reveal on scroll */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealables = Array.from(document.querySelectorAll("[data-reveal]"));

  if (!reduceMotion && revealables.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    for (const element of revealables) {
      // Anything already on screen stays visible: no flash, and nothing can
      // end up stuck at opacity 0 if the observer never fires.
      if (element.getBoundingClientRect().top < window.innerHeight * 0.92) continue;

      const siblings = Array.from(element.parentElement?.children ?? []).filter((child) =>
        child.hasAttribute("data-reveal")
      );
      element.style.setProperty("--i", String(Math.min(siblings.indexOf(element), 3)));
      element.classList.add("reveal-pending");
      observer.observe(element);
    }
  }

  /* ------------------------------------------------------------ navigation */

  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.getElementById("site-nav");

  if (navToggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    navToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && !navToggle.contains(event.target)) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });

    const desktop = window.matchMedia("(min-width: 821px)");
    desktop.addEventListener("change", (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* ------------------------------------------------------- copy code blocks */

  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const code = button.closest(".code-block")?.querySelector("code");
      if (!code) return;

      const original = button.textContent;
      let copied = false;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code.textContent);
          copied = true;
        } else {
          copied = legacyCopy(code.textContent);
        }
      } catch {
        copied = false;
      }

      button.textContent = copied ? "Copied" : "Press Ctrl+C";
      button.dataset.copied = String(copied);
      window.setTimeout(() => {
        button.textContent = original;
        delete button.dataset.copied;
      }, 1800);
    });
  });

  /* -------------------------------------------------------- lesson filtering */

  const search = document.querySelector("[data-lesson-search]");
  const status = document.querySelector("[data-lesson-status]");
  const count = document.querySelector("[data-lesson-count]");
  const empty = document.querySelector("[data-lesson-empty]");
  const items = Array.from(document.querySelectorAll("[data-lesson]"));

  if (search && items.length) {
    const applyFilters = () => {
      const query = search.value.trim().toLowerCase();
      const wanted = status ? status.value : "";
      let shown = 0;

      for (const item of items) {
        const matchesQuery = !query || (item.dataset.search || "").includes(query);
        const matchesStatus = !wanted || item.dataset.status === wanted;
        const visible = matchesQuery && matchesStatus;
        item.hidden = !visible;
        if (visible) shown += 1;
      }

      if (count) count.textContent = `${shown} of ${items.length} notes`;
      if (empty) empty.hidden = shown > 0;
    };

    search.addEventListener("input", applyFilters);
    if (status) status.addEventListener("change", applyFilters);
    applyFilters();
  }

  /* --------------------------------------------------------- back to top */

  const toTop = document.querySelector("[data-to-top]");

  if (toTop) {
    const toggleToTop = () => {
      toTop.classList.toggle("is-visible", window.scrollY > 700);
    };

    window.addEventListener("scroll", toggleToTop, { passive: true });
    toggleToTop();

    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------- table of contents tracking */

  if ("IntersectionObserver" in window) {
    const links = Array.from(document.querySelectorAll(".toc__list a"));
    const targets = new Map();

    for (const link of links) {
      const id = link.getAttribute("href")?.slice(1);
      const heading = id ? document.getElementById(id) : null;
      if (heading) targets.set(heading, link);
    }

    if (targets.size) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            links.forEach((link) => link.classList.remove("is-active"));
            targets.get(entry.target)?.classList.add("is-active");
          }
        },
        { rootMargin: "-15% 0px -70% 0px" }
      );

      targets.forEach((_link, heading) => observer.observe(heading));
    }
  }
})();
