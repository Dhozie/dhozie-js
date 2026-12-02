---
title: Variables
stage: 1
status: documented
summary: How I finally got variables straight — a name, a value, and the difference between let and const that nobody explained to me clearly.
date: 2026-11-30
related: [functions]
tags: [basics, data]
draft: true
---

## Why I had to learn this

The first program I wrote had the same number typed into it five times. When the number changed, I had to find all five and hope I hadn't missed one. That's the whole reason variables exist, and it took me an embarrassing amount of time to feel it rather than just read it.

## How I think about it now

A variable is a label on a jar. The jar holds something; the label tells you what's inside without opening it. You can move the contents to another jar and keep the label — but then the label had better still describe what's in there.

I find that more useful than "a variable is a container for data", because the thing I actually get wrong is naming, not storing.

## The smallest example that works

```js
let username = "Dhozie";
const age = 25;

console.log(username);
console.log(age);
```

## Line by line

`let username = "Dhozie";` does three things at once. `let` declares a new name in the current scope. `username` is that name. `= "Dhozie"` assigns the string on the right to the name on the left. The semicolon ends the statement.

`const age = 25;` declares the name the same way, but `const` means I can't point that name at something else later.

`console.log(username)` prints the value the name points at. It prints `Dhozie`, not the word `username` — which sounds obvious until you've stared at output wondering why it says `undefined`.

The difference between the two keywords is only about reassignment:

```js
let count = 0;
count = count + 1;      // fine, let allows this

const total = 0;
total = total + 1;      // TypeError: assignment to constant variable
```

And the bit that caught me out: `const` does not freeze the value. It only stops the name from pointing somewhere else.

```js
const user = { name: "Dhozie" };
user.name = "Chidozie"; // fine: the object changed, the name did not
```

## Naming rules I kept breaking

A name can contain letters, digits, `$` and `_`, but can't start with a digit. Names are case-sensitive, so `total` and `Total` are two different variables — I lost a good hour to that one. Reserved words like `let`, `const` and `return` can't be used as names at all.

Past the rules the language enforces, I try to name things for what they hold. `remainingAttempts` beats `x`, and `isLoggedIn` reads as a yes-or-no question, which is why booleans in my code now start with `is`, `has` or `can`.

## Try it yourself

Make a variable for a price, one for a quantity, and one for the total. Print a sentence that uses all three, something like `3 items at 250 each costs 750`.

**What it should do:** one line of output containing the quantity, the unit price and the correct total. Then change the quantity and run it again — the total should change without you editing any other line. If you have to edit a second line, the variable isn't doing its job yet.

## What tripped me up

> **TODO: write this in your own words.** The note that belongs here is the thing I actually got wrong, not a summary of the lesson. Something like: "I assumed `const` locked the object too, and spent twenty minutes confused about why `user.name` still changed."
