/**
 * Interactive demos, injected into project pages that declare a `widget`.
 *
 * Markup only; behaviour lives in assets/js/demos.js and is loaded on those
 * pages alone, so the rest of the site stays free of calculator code.
 */

import { escapeHtml } from "../lib/html.mjs";

export function calculatorDemo() {
  const keys = [
    { label: "C", action: "clear", className: "calc__key--fn" },
    { label: "DEL", action: "backspace", className: "calc__key--fn", aria: "Delete last digit" },
    { label: "%", action: "percent", className: "calc__key--fn", aria: "Percent" },
    { label: "÷", op: "/", className: "calc__key--op", aria: "Divide" },
    { label: "7", digit: "7" },
    { label: "8", digit: "8" },
    { label: "9", digit: "9" },
    { label: "×", op: "*", className: "calc__key--op", aria: "Multiply" },
    { label: "4", digit: "4" },
    { label: "5", digit: "5" },
    { label: "6", digit: "6" },
    { label: "−", op: "-", className: "calc__key--op", aria: "Subtract" },
    { label: "1", digit: "1" },
    { label: "2", digit: "2" },
    { label: "3", digit: "3" },
    { label: "+", op: "+", className: "calc__key--op", aria: "Add" },
    { label: "±", action: "toggle-sign", className: "calc__key--fn", aria: "Toggle sign" },
    { label: "0", digit: "0" },
    { label: ".", digit: ".", aria: "Decimal point" },
    { label: "=", action: "equals", className: "calc__key--equals", aria: "Equals" }
  ];

  const buttons = keys
    .map((key) => {
      const attrs = [
        `type="button"`,
        `class="calc__key${key.className ? ` ${key.className}` : ""}"`,
        key.digit !== undefined ? `data-calc-digit="${key.digit}"` : "",
        key.op ? `data-calc-op="${key.op}"` : "",
        key.action ? `data-calc-action="${key.action}"` : "",
        key.aria ? `aria-label="${key.aria}"` : ""
      ]
        .filter(Boolean)
        .join(" ");
      return `<button ${attrs}>${key.label}</button>`;
    })
    .join("\n        ");

  return `<section class="demo demo--split" id="demo" aria-labelledby="demo-title">
    <div class="demo__head">
      <p class="eyebrow">Live demo</p>
      <h2 class="section__title" id="demo-title">Try it here</h2>
      <p class="demo__note">This is the rebuilt calculator, running on this page. Click the keys, or use your keyboard — it is the same code either way.</p>
    </div>

    <div class="demo__body">
      <div class="calc" data-calculator>
        <output class="calc__display" data-calc-display aria-live="polite" aria-atomic="true">0</output>
        <p class="calc__history" data-calc-history></p>
        <div class="calc__keys" role="group" aria-label="Calculator keys">
          ${buttons}
        </div>
      </div>

      <div class="demo__aside">
        <p class="demo__aside-title">Things worth trying</p>
        <ul>
          <li><code>2 + 3 × 4</code> should give <strong>14</strong>. If it gives 20, precedence is broken.</li>
          <li><code>5 ÷ 0</code> should give an error, not <code>Infinity</code>.</li>
          <li><code>0.1 + 0.2</code> — and then think about why that is not <code>0.3</code>.</li>
          <li>Press <kbd>Esc</kbd> mid-calculation, then start again.</li>
        </ul>
      </div>
    </div>

    <p class="demo__hint">Digits and <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd> work from the keyboard. <kbd>Enter</kbd> calculates, <kbd>Backspace</kbd> deletes, <kbd>Esc</kbd> clears.</p>
  </section>`;
}

/**
 * Frame a deployed app rather than reimplementing it. The frame is lazy, has a
 * real title for screen readers, and always offers a direct link out.
 */
export function embedDemo(url, title) {
  const safeUrl = escapeHtml(url);
  let host = url;
  try {
    host = new URL(url).host;
  } catch {
    /* fall back to the raw string */
  }

  return `<section class="demo demo--embed" id="demo" aria-labelledby="demo-title">
    <div class="demo__head">
      <p class="eyebrow">Live demo</p>
      <h2 class="section__title" id="demo-title">Try it here</h2>
      <p class="demo__note">The deployed app, loaded from its own address. Add a task, filter it, tick it off — it saves to this browser as you go.</p>
    </div>

    <div class="embed-frame">
      <div class="embed-frame__bar" aria-hidden="true">
        <span></span><span></span><span></span>
        <code>${escapeHtml(host)}</code>
      </div>
      <iframe src="${safeUrl}" title="${escapeHtml(title)} — live demo" loading="lazy" referrerpolicy="no-referrer"></iframe>
    </div>

    <p class="demo__hint">Loaded straight from its deployment, not a screenshot. If your network blocks frames, <a href="${safeUrl}" rel="noopener">open it in a new tab</a>.</p>
  </section>`;
}

export function counterDemo() {  return `<section class="demo" id="demo" aria-labelledby="demo-title">
    <div class="demo__head">
      <p class="eyebrow">Live demo</p>
      <h2 class="section__title" id="demo-title">Try it here</h2>
      <p class="demo__note">The counter starts when it scrolls into view, and stops as soon as it reaches the target. Press the button to run it again.</p>
    </div>

    <div class="counter-demo" data-counter-demo>
      <p class="counter-demo__value" data-counter-value>0</p>
      <p class="counter-demo__label">Counting to 1,500 — the target is arbitrary, which is rather the point of a demo</p>
      <button type="button" class="btn btn--ghost" data-counter-run>Run it again</button>
    </div>
  </section>`;
}

export const demos = {
  calculator: calculatorDemo,
  counter: counterDemo
};
