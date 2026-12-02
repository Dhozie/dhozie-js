/**
 * Minimal Markdown renderer for lesson and page content.
 *
 * Supported: ATX headings, paragraphs, fenced code with language, ordered and
 * unordered lists, blockquotes, horizontal rules, pipe tables, and inline code,
 * bold, italic, and links. Nested lists and raw HTML are intentionally not
 * supported: unsupported syntax degrades to text instead of silently producing
 * broken markup. Anything you need beyond this belongs in a template.
 */

import { escapeHtml } from "./html.mjs";
import { highlight } from "./highlight.mjs";

const HEADING = /^(#{1,6})\s+(.+?)\s*$/;
const FENCE = /^```([A-Za-z0-9+#.-]*)\s*$/;
const HR = /^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const UL = /^\s*[-*+]\s+(.*)$/;
const OL = /^\s*(\d+)[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/;

function slugify(text) {
  return text
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .replace(/\*([^*]*)\*/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .toLowerCase()
    .replace(/&[a-z]+;/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

function inline(text) {
  const codes = [];
  let out = escapeHtml(text);

  out = out.replace(/`([^`]+)`/g, (_match, code) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  out = out.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_match, label, href) => `<a href="${href}">${label}</a>`
  );

  return out.replace(/\u0000(\d+)\u0000/g, (_match, index) => `<code>${codes[Number(index)]}</code>`);
}

function isBlockStart(line) {
  return (
    FENCE.test(line) ||
    HEADING.test(line) ||
    HR.test(line) ||
    UL.test(line) ||
    OL.test(line) ||
    QUOTE.test(line)
  );
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/**
 * @param {string} source
 * @param {{ minHeading?: number }} [options] Headings below minHeading are
 *   promoted to it, so lesson bodies cannot introduce a second <h1>.
 */
export function renderMarkdown(source, options = {}) {
  const minHeading = options.minHeading ?? 1;
  const lines = String(source).replace(/\r\n/g, "\n").split("\n");
  const html = [];
  const toc = [];
  const usedIds = new Map();
  let index = 0;

  const uniqueId = (text) => {
    const base = slugify(text);
    const seen = usedIds.get(base) || 0;
    usedIds.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.match(FENCE);
    if (fence) {
      const code = [];
      index += 1;
      while (index < lines.length && !/^```\s*$/.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      const language = fence[1] || "";
      html.push(
        `<div class="code-block"><button type="button" class="copy-btn" data-copy>Copy</button>` +
          `<pre><code class="language-${language || "text"}">${highlight(code.join("\n"), language)}</code></pre></div>`
      );
      continue;
    }

    if (HR.test(line)) {
      html.push("<hr>");
      index += 1;
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      const level = Math.max(heading[1].length, minHeading);
      const text = heading[2];
      const id = uniqueId(text);
      const rendered = inline(text);
      html.push(`<h${level} id="${id}">${rendered}</h${level}>`);
      if (level === 2 || level === 3) {
        toc.push({ level, id, text: text.replace(/[*`]/g, "") });
      }
      index += 1;
      continue;
    }

    if (QUOTE.test(line)) {
      const quoted = [];
      while (index < lines.length && QUOTE.test(lines[index])) {
        quoted.push(lines[index].match(QUOTE)[1]);
        index += 1;
      }
      const inner = renderMarkdown(quoted.join("\n"), { minHeading: 6 }).html;
      html.push(`<blockquote>${inner}</blockquote>`);
      continue;
    }

    if (line.includes("|") && index + 1 < lines.length && TABLE_SEP.test(lines[index + 1])) {
      const head = splitRow(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      const headHtml = head.map((cell) => `<th scope="col">${inline(cell)}</th>`).join("");
      const bodyHtml = rows
        .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`)
        .join("");
      html.push(
        `<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`
      );
      continue;
    }

    if (UL.test(line) || OL.test(line)) {
      const ordered = !UL.test(line);
      const items = [];
      while (index < lines.length) {
        const current = lines[index];
        const match = ordered ? current.match(OL) : current.match(UL);
        if (!match) break;
        let content = ordered ? match[2] : match[1];
        index += 1;
        // Fold indented continuation lines into the same item.
        while (
          index < lines.length &&
          /^\s{2,}\S/.test(lines[index]) &&
          !isBlockStart(lines[index])
        ) {
          content += ` ${lines[index].trim()}`;
          index += 1;
        }
        items.push(`<li>${inline(content)}</li>`);
      }
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}>${items.join("")}</${tag}>`);
      continue;
    }

    const paragraph = [];
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    if (paragraph.length) {
      html.push(`<p>${inline(paragraph.join(" "))}</p>`);
    } else {
      // Defensive: never let the loop stall on an unhandled line.
      html.push(`<p>${inline(lines[index].trim())}</p>`);
      index += 1;
    }
  }

  return { html: html.join("\n"), toc };
}
