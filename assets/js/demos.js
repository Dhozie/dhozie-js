/**
 * Behaviour for the interactive demos.
 *
 * Loaded only on pages that declare a `widget`, so the rest of the site never
 * pays for it. Everything degrades quietly: without this file the calculator
 * simply does nothing and the counter stays at zero, and the page still reads.
 */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SYMBOL = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  function format(value) {
    if (!Number.isFinite(value)) return "Error";
    return String(Number(value.toPrecision(12)));
  }

  /**
   * Collapse * and / first, then + and -. Unary minus never reaches here
   * because ± folds the sign into the number itself.
   */
  function evaluate(list) {
    const collapsed = [];

    for (let i = 0; i < list.length; i += 1) {
      const token = list[i];

      if (token === "*" || token === "/") {
        const left = collapsed.pop();
        const right = list[i + 1];
        if (right === undefined) break;
        if (token === "/" && right === 0) throw new Error("divide");
        collapsed.push(token === "*" ? left * right : left / right);
        i += 1;
      } else {
        collapsed.push(token);
      }
    }

    let total = typeof collapsed[0] === "number" ? collapsed[0] : 0;

    for (let i = 1; i < collapsed.length; i += 2) {
      const operator = collapsed[i];
      const value = collapsed[i + 1];
      total = operator === "+" ? total + value : total - value;
    }

    return total;
  }

  const calc = document.querySelector("[data-calculator]");

  if (calc) {
    const display = calc.querySelector("[data-calc-display]");
    const history = calc.querySelector("[data-calc-history]");
    const keys = calc.querySelector(".calc__keys");

    let tokens = [];
    let entry = "";
    let done = false;
    let error = "";
    let historyText = "";
    let inView = true;

    function resetAll() {
      tokens = [];
      entry = "";
      done = false;
      error = "";
      historyText = "";
    }

    function render() {
      const last = tokens[tokens.length - 1];
      const resting = typeof last === "number" ? format(last) : "0";
      display.textContent = error ? "Error" : entry !== "" ? entry : resting;
      history.textContent = error || historyText;
      calc.classList.toggle("has-error", Boolean(error));
      calc.classList.toggle("is-done", done);
    }

    function flash(selector) {
      const button = calc.querySelector(selector);
      if (!button) return;
      button.classList.add("is-pressed");
      window.setTimeout(() => button.classList.remove("is-pressed"), 130);
    }

    function digit(value) {
      if (error) resetAll();
      if (done) {
        tokens = [];
        entry = "";
        done = false;
        historyText = "";
      }

      if (value === ".") {
        if (entry.includes(".")) return;
        entry = entry === "" ? "0." : `${entry}.`;
        render();
        return;
      }

      if (entry.replace(/[-.]/g, "").length >= 12) return;

      if (entry === "0") entry = value;
      else if (entry === "-0") entry = `-${value}`;
      else entry += value;

      render();
    }

    function operator(op) {
      if (error) resetAll();

      if (entry !== "") {
        tokens.push(Number(entry));
        entry = "";
      } else if (tokens.length && typeof tokens[tokens.length - 1] === "string") {
        tokens[tokens.length - 1] = op;
        done = false;
        historyText = "";
        render();
        return;
      } else if (!tokens.length) {
        tokens.push(0);
      }

      tokens.push(op);
      done = false;
      historyText = "";
      render();
    }

    function equals() {
      if (error) {
        resetAll();
        render();
        return;
      }

      const list = tokens.slice();
      if (entry !== "") list.push(Number(entry));
      else if (typeof list[list.length - 1] === "string") list.pop();

      if (!list.length) {
        render();
        return;
      }

      const expression = list.map((token) => (typeof token === "number" ? format(token) : SYMBOL[token])).join(" ");

      try {
        const value = evaluate(list);
        if (!Number.isFinite(value)) throw new Error("infinite");
        entry = format(value);
        tokens = [];
        done = true;
        error = "";
        historyText = `${expression} =`;
      } catch (problem) {
        tokens = [];
        entry = "";
        done = false;
        error = problem.message === "divide" ? "You cannot divide by zero" : "That expression didn't work";
        historyText = "";
      }

      render();
    }

    function percent() {
      if (error) resetAll();
      if (entry === "") return;
      entry = format(Number(entry) / 100);
      render();
    }

    function toggleSign() {
      if (error) resetAll();
      if (entry === "") return;
      entry = entry.startsWith("-") ? entry.slice(1) : `-${entry}`;
      render();
    }

    function backspace() {
      if (error) {
        resetAll();
        render();
        return;
      }
      if (done) {
        done = false;
        entry = "";
        historyText = "";
        render();
        return;
      }
      entry = entry.length <= 1 ? "" : entry.slice(0, -1);
      render();
    }

    function run(button) {
      const action = button.dataset.calcAction;
      const op = button.dataset.calcOp;
      const value = button.dataset.calcDigit;

      if (value !== undefined) digit(value);
      else if (op) operator(op);
      else if (action === "equals") equals();
      else if (action === "clear") {
        resetAll();
        render();
      } else if (action === "backspace") backspace();
      else if (action === "percent") percent();
      else if (action === "toggle-sign") toggleSign();
    }

    keys.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) run(button);
    });

    if ("IntersectionObserver" in window) {
      const watcher = new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
        },
        { threshold: 0.2 }
      );
      watcher.observe(calc);
    }

    document.addEventListener("keydown", (event) => {
      if (!inView || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest("input, select, textarea")) return;

      const key = event.key;
      let handled = true;

      if (/^[0-9]$/.test(key)) {
        digit(key);
        flash(`[data-calc-digit="${key}"]`);
      } else if (key === "." || key === ",") {
        digit(".");
        flash('[data-calc-digit="."]');
      } else if (key === "+" || key === "-" || key === "/") {
        operator(key);
        flash(`[data-calc-op="${key}"]`);
      } else if (key === "*" || key.toLowerCase() === "x") {
        operator("*");
        flash('[data-calc-op="*"]');
      } else if (key === "Enter" || key === "=") {
        equals();
        flash('[data-calc-action="equals"]');
      } else if (key === "Backspace") {
        backspace();
        flash('[data-calc-action="backspace"]');
      } else if (key === "Escape" || key === "Delete") {
        resetAll();
        render();
        flash('[data-calc-action="clear"]');
      } else if (key === "%") {
        percent();
        flash('[data-calc-action="percent"]');
      } else {
        handled = false;
      }

      if (handled) event.preventDefault();
    });

    render();
  }

  /* ------------------------------------------------------------- counter */

  document.querySelectorAll("[data-counter-demo]").forEach((demo) => {
    const value = demo.querySelector("[data-counter-value]");
    const button = demo.querySelector("[data-counter-run]");
    const target = 1500;
    const duration = 1400;
    let frame = 0;

    function start() {
      window.cancelAnimationFrame(frame);

      if (reduceMotion) {
        value.textContent = String(target);
        return;
      }

      const began = performance.now();

      function step(now) {
        const progress = Math.min((now - began) / duration, 1);
        const eased = 1 - (1 - progress) ** 3;
        value.textContent = String(Math.round(target * eased));
        if (progress < 1) frame = window.requestAnimationFrame(step);
      }

      frame = window.requestAnimationFrame(step);
    }

    if (button) button.addEventListener("click", start);

    if ("IntersectionObserver" in window) {
      const watcher = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting) return;
          watcher.disconnect();
          start();
        },
        { threshold: 0.4 }
      );
      watcher.observe(demo);
    } else {
      start();
    }
  });
})();
