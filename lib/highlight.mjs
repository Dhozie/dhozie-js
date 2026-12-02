/**
 * Tiny build-time syntax highlighter for JavaScript and JSON.
 *
 * Runs on the HTML-escaped source with a single pass, so no pattern can match
 * inside markup this function has already inserted. Anything that is not JS is
 * left escaped and unhighlighted, which is the honest default.
 */

import { escapeCode } from "./html.mjs";

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "of", "in",
  "while", "do", "switch", "case", "default", "break", "continue", "new",
  "class", "extends", "super", "this", "typeof", "instanceof", "try", "catch",
  "finally", "throw", "async", "await", "import", "export", "from", "delete",
  "void", "yield", "static"
]);

const PATTERN = new RegExp(
  [
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)",                                // 1 comment
    "('(?:\\\\.|[^'\\\\])*'|\"(?:\\\\.|[^\"\\\\])*\"|`(?:\\\\.|[^`\\\\])*`)", // 2 string
    `\\b(?:${[...KEYWORDS].join("|")})\\b`,                                  // keyword
    "\\b\\d+(?:\\.\\d+)?\\b",                                                // number
    "\\b[A-Za-z_$][\\w$]*\\b(?=\\s*\\()"                                     // call
  ].join("|"),
  "g"
);

export function highlight(code, language = "") {
  const escaped = escapeCode(code);
  const lang = String(language || "").trim().toLowerCase();

  if (lang !== "js" && lang !== "javascript" && lang !== "mjs" && lang !== "json") {
    return escaped;
  }

  return escaped.replace(PATTERN, (match, comment, string) => {
    if (comment) return `<span class="tok-com">${comment}</span>`;
    if (string) return `<span class="tok-str">${string}</span>`;
    if (/^\d/.test(match)) return `<span class="tok-num">${match}</span>`;
    if (KEYWORDS.has(match)) return `<span class="tok-key">${match}</span>`;
    return `<span class="tok-fn">${match}</span>`;
  });
}
