---
title: Taskflow
summary: A to-do list that survives a refresh — add, filter, complete and clear tasks, with everything kept in localStorage.
status: built
stack: [HTML, CSS, JavaScript]
repo: https://github.com/Dhozie/Internship-to-HNG
demo: https://hng-project.netlify.app/
embed: https://hng-project.netlify.app/
date: 2026-09-30
updated: 2026-12-02
year: 2026
lessons: []
---

## What it is

Taskflow is a single-page to-do list. You add a task, it appears immediately, and it is still there after you close the tab. Filter by all, active or completed, tick things off, delete them, or clear everything finished in one go.

The version on this page is the deployed app, running inside a frame. Nothing is mocked — add a task above and it behaves exactly as it does on the live site.

It started life as an internship task, which is why the repository is still called [Internship-to-HNG](https://github.com/Dhozie/Internship-to-HNG). The deployment and the repository are the same three files.

## What it does

- Adds a task from the form, with an empty-state message when the list is empty.
- Filters between all, active and completed without losing the underlying list.
- Toggles completion and deletes individual tasks.
- Clears every completed task at once.
- Keeps a live count of items left.
- Stores everything in `localStorage`, so the list survives a refresh.
- Has its own light and dark theme, defaulting to the operating system preference.

## How it is put together

The state is a single array, `todos`, read from `localStorage` on load. Every action — add, toggle, delete, clear — mutates that array, saves it, and then calls one `render()` function. The list is never edited in place; it is rebuilt from the array.

That single render path is the part worth copying. When the display is derived from one source of truth, "the list says one thing and the data says another" cannot happen. I learned that the hard way in the calculator, where the display *was* the state for a while.

The filter is separate from the data: `currentFilter` is just a string, and `getFilteredTodos()` returns a slice of the same array. Filtering never touches what is stored.

Theme is handled the same way as this site: a `data-theme` attribute on the root element, read from `localStorage`, falling back to `prefers-color-scheme`.

## What I would do differently

- Put the filter in the URL (`#active`), so a filtered view survives a refresh and can be linked to.
- Add export and import as JSON. The data is already an array; there is no reason it should be trapped in one browser.
- Diff the list on render instead of rebuilding it. At twenty tasks it does not matter; at two hundred, every keystroke rebuilding the DOM would start to show.
- Make deletion undoable. Right now the only recovery is the browser's own history, which is not a recovery at all.

## What this one proves

State, persistence and rendering can be simple. The whole app is one array, one render function, and a set of handlers that change the array — and that is enough for something people can actually use.

## The notes behind it

This one leans on arrays and objects, the DOM, events and `localStorage`. Those are stages 4, 5, 6 and 7 on my [roadmap](/learn/), and I have not written those notes yet. When I do, the links will appear here rather than being invented now.
