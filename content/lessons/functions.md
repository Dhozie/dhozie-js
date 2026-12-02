---
title: Functions
stage: 3
status: documented
summary: How I stopped copy-pasting the same five lines everywhere — parameters, return values, and why my first function kept printing undefined.
date: 2026-11-30
prerequisites: [variables]
related: [variables]
tags: [basics, reuse]
draft: true
---

## Why I had to learn this

I noticed I'd written the same block of code three times in one file, with only one word different. Changing the logic meant changing it in three places, and of course I missed one. A function is what stops that happening — you write the steps once, give them a name, and call the name.

## How I think about it now

A function is a recipe. The parameters are the ingredients you hand in. The `return` value is the finished dish. A recipe that needs three eggs and gives you a cake is reusable; one that only works on Tuesdays is not.

The useful part isn't "reuse" in the abstract. It's that the next person reading the file — usually future me — sees one word instead of re-reading five lines.

## The smallest example that works

```js
function add(a, b) {
  return a + b;
}

const total = add(2, 3);
console.log(total); // 5
```

## Line by line

`function add(a, b)` declares a function called `add` that expects two inputs, `a` and `b`. Declaring it does not run it. Nothing happens until something calls it — I spent a while expecting the console to print something the moment the file loaded.

`return a + b;` computes the sum and hands it back to whoever called the function. `return` also stops the function on the spot; anything after it in the same block never runs.

`add(2, 3)` is the call. `2` and `3` land in `a` and `b`, the body runs, and `5` comes back. Then it's stored in `total`.

A function that finishes without hitting `return` gives you `undefined`. That's the bug I hit most often: everything looked right, and the output was `undefined`.

The same thing as an arrow function is shorter, and behaves the same way here:

```js
const add = (a, b) => a + b;
```

I use the arrow form for small expressions I'm passing to something else, and `function` when I want a real name in the stack trace and room to breathe.

## Parameters arrive as copies

For simple values, the function gets a copy:

```js
function rename(name) {
  name = "Someone else";
  return name;
}

const original = "Dhozie";
rename(original);
console.log(original); // still "Dhozie"
```

Objects are different, because what gets copied is the reference. Change a property inside the function and you've changed the object outside it. This is where "pass by value" explanations started to lose me, so I stopped trusting the phrase and started testing it instead.

## Try it yourself

Write a function called `describeItem` that takes a name and a price and returns a sentence like `"Notebook costs 250"`. Call it twice with different arguments and print both results.

**What it should do:** two lines of output, both built by the same function, with no repeated string-building in the calling code. If you find yourself writing the sentence twice, the function isn't doing its job yet.

## What tripped me up

> **TODO: write this in your own words.** The honest note here is the thing that actually cost me time, not a recap. Something like: "I kept forgetting the `return`, so every call printed `undefined` and I blamed the arguments first."
