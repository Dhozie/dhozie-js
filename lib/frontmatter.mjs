/**
 * Minimal frontmatter reader.
 *
 * Supports a deliberately small YAML subset: `key: value`, numbers, booleans,
 * null, and inline arrays (`[a, b]`). That covers the lesson contract in
 * docs/blueprint-v1.1.md §4.2 without pulling in a YAML parser.
 */

function unquote(value) {
  const s = value.trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s.slice(1, -1).replace(/\\"/g, '"');
  }
  return s;
}

function parseValue(raw) {
  let s = raw.trim();

  // Strip a trailing comment, but never inside a quoted string.
  if (!s.startsWith('"') && !s.startsWith("'")) {
    s = s.replace(/\s+#.*$/, "");
  }

  if (s === "" || s === "~" || s === "null") return null;
  if (s === "true") return true;
  if (s === "false") return false;

  if (s.startsWith("[") && s.endsWith("]")) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => unquote(part.trim())).filter(Boolean);
  }

  if (/^-?\d+$/.test(s)) return Number(s);
  if (/^-?\d*\.\d+$/.test(s)) return Number(s);

  return unquote(s);
}

export function readFrontmatter(raw, file = "input") {
  const text = String(raw).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

  if (!text.startsWith("---\n")) {
    throw new Error(`${file}: expected frontmatter delimited by --- on the first line`);
  }

  const close = text.indexOf("\n---", 3);
  if (close === -1) {
    throw new Error(`${file}: frontmatter is never closed with ---`);
  }

  const block = text.slice(4, close);
  const body = text.slice(close + 4).replace(/^\n+/, "");
  const data = {};

  block.split("\n").forEach((line, index) => {
    if (!line.trim()) return;
    if (/^\s*#/.test(line)) return;

    const match = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/);
    if (!match) {
      throw new Error(`${file}: frontmatter line ${index + 1} is not "key: value" — got "${line.trim()}"`);
    }

    data[match[1]] = parseValue(match[2]);
  });

  return { data, body };
}
