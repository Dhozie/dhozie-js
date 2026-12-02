---
title: Calculator
summary: The first thing I built that took input from a person and gave something back — rebuilt for this page, so you can actually use it.
status: built
stack: [HTML, CSS, JavaScript]
repo: https://github.com/Dhozie/JavaScript-Class
demo: /projects/calculator/#demo
widget: calculator
date: 2026-08-22
updated: 2026-12-02
year: 2026
featured: true
lessons: [variables, functions]
---

## What I made

A single-screen calculator: a display, twenty buttons, and just enough JavaScript to add, subtract, multiply and divide.

It isn't clever. That was the point — I wanted one small thing that worked end to end, with no database, no login, and no network to hide behind.

## The problem I was actually solving

I'd read about the DOM and event listeners. Reading about them told me nothing about where the state should live.

The calculator forced the question: the display shows *text*, but the arithmetic needs *numbers*, and the two have to agree with each other while someone is still typing. That gap is where my first version fell apart.

## Why this one

Arithmetic is the smallest program with real state. Press a button, the value changes, and you can see whether you were right. If that doesn't work, nothing built on top of it will.

I also wanted to find out whether I could finish something. Starting projects was never my problem.

## What it does

- Takes digits and the four operators from the on-screen buttons.
- Clears the display, deletes the last character, and flips the sign.
- Works out the expression when I press `=`, with `×` and `÷` before `+` and `−`.
- Shows `Error` instead of falling over when the expression makes no sense, including dividing by zero.
- Works from the keyboard as well as the mouse.

## The version on this page

The calculator embedded above is a rebuild, not the original file. Three things changed and one did not.

Changed: `eval` is gone, replaced by a small evaluator that collapses multiplication and division first and then handles addition and subtraction. The keyboard works. The layout is responsive.

Unchanged: the original in the [repository](https://github.com/Dhozie/JavaScript-Class) still uses `eval` and still has the fixed-margin layout. I left it alone deliberately — it is the honest record of what I wrote in August, and this page documents the improvement instead of quietly rewriting history.

The percentage key is the one piece I simplified: it divides the current entry by 100. Most calculators treat `200 + 10 %` as "add ten percent of two hundred", and this one does not. I would rather say so than let someone discover it mid-calculation.

## What I actually learned building it

- Reading and writing an input's value through the DOM.
- Attaching one handler per button, and why that gets messy fast — the rebuild uses a single delegated listener instead.
- Splitting the work into functions that each do one job, and keeping the state in one place rather than in the display text.
- Wrapping risky work in `try` / `catch` so a bad expression doesn't take the page down with it.

## Where it went wrong

The display is a string and the arithmetic isn't, so my first version glued text together instead of adding. `"5" + "2"` gave me `"52"`, not `7`. I'd read about that trap in the variables lesson and still walked straight into it — which is the most useful thing this project taught me.

The second problem was the empty display. After pressing `DEL` on a single digit I got an empty string instead of `0`, so the calculator looked broken while it was behaving exactly as I'd written it.

## What I'd change next

- Make `%` mean percent-of-the-running-total, and label it clearly either way.
- Add a small history strip so you can see the last few results.
- Add memory keys, now that the state model can actually hold them.

## What this one proves

Events, DOM writes and splitting work into functions hold up in something I actually use. The next project gets to assume that instead of relearning it.
