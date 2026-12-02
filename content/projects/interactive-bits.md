---
title: Counter and back-to-top
summary: Two small pieces of polish I kept rebuilding by hand — a number that counts up when you reach it, and an arrow that appears once you've scrolled far enough to want one.
status: built
stack: [HTML, CSS, JavaScript]
repo: https://github.com/Dhozie/dhozie-js/blob/main/assets/js/main.js
demo: /projects/interactive-bits/#demo
widget: counter
date: 2026-12-02
year: 2026
lessons: [functions]
---

## What it is

Two components that look trivial and aren't quite:

- A **counter** that animates from zero to a target when it scrolls into view.
- A **back-to-top button** that stays out of the way until you've scrolled about 700 pixels, then appears in the bottom-right corner.

The counter is in the demo above. The back-to-top is on this page too — scroll down and look bottom-right.

## Why I built these

They are the two things I kept copying between practice pages. Copying them meant I never actually understood them, and the versions I copied were subtly wrong: a counter that restarted every time it passed the viewport, and a button that was hidden with `display: none`, which meant it couldn't animate back in.

Writing them properly once was faster than copying them badly a fourth time.

## How the counter actually works

Three details matter more than the animation itself.

**It starts in view, not on load.** An `IntersectionObserver` watches the element at 40% visibility. On a long page, a counter that starts when the page loads has finished before anyone scrolls to it, so the animation is wasted.

**It uses `requestAnimationFrame`, not `setInterval`.** `rAF` runs once per frame, which is the only rate the screen can show anyway, and it gives you a timestamp to compute progress from instead of counting ticks.

**It stops.** Progress is clamped to 1, the value is set to the exact target on the last frame, and the loop ends. A counter that keeps running after it arrives is a battery leak with a nice animation on top.

The easing is `1 - (1 - p)³`. That makes the number sprint at the start and settle at the end, which reads as "counting up" rather than "a number being dragged".

## How the back-to-top actually works

The visibility is a class, not an inline style, and the hidden state is `visibility: hidden` rather than `display: none`. That matters twice: `display: none` cannot transition, and a button that is only visually hidden stays in the tab order, so a keyboard user would tab to an invisible control.

Scrolling is handled with a passive listener and a simple threshold. The click itself is `window.scrollTo({ top: 0 })` — `behavior: "smooth"` unless the reader has asked for reduced motion, in which case it jumps.

## Where it went wrong

The first counter I wrote used `setInterval` and drifted: the numbers went further than the target on slow frames, because I was adding a fixed step rather than computing a position. Once you compute the value from elapsed time instead, the animation is correct at any frame rate.

The first back-to-top appeared at the top of the page, because I toggled the class on `scroll` but never ran the check once on load. If you reload halfway down a page — which the browser does when you refresh — the button was missing until you moved.

## What I'd change next

- Let the counter take its target from a `data-` attribute so the markup decides, not the script.
- Add a `prefers-reduced-motion` check to the count-up itself, so it jumps straight to the target rather than animating faster.
- Give the back-to-top the same treatment on short pages: it currently appears at 700px regardless of how tall the page is.

## What this one proves

Most of the work in a "simple" component is in the edge cases: starting at the right time, stopping at the right time, and not leaving invisible controls in the tab order.
