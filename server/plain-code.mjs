// The page's own code as it is sent: without its comments (2026-12-29, docs/PERFORMANCE_LOAD.md). This code explains itself at length, and nearly half
// of what a Chromebook fetched before it could show anything was explanation. The files are not touched, and every line keeps its number, so an
// error a student's page reports still names the line in the file.

/** After one of these a `/` begins a regular expression; after a name, a number or a closing bracket it divides. */
const BEFORE_REGEX = /(?:^|[=(,:;!&|?{}[+\-*%<>~^]|\b(?:return|typeof|case|in|of|do|else|void|delete|throw|new|await|yield|instanceof))$/;

/**
 * JavaScript without its comments, or the text itself where it cannot be read to its end with certainty.
 * ceiling: a regular expression straight after `if (...)` is taken for a division, and one straight after a block's `}` for what it is, but a
 * division after an object's `}` is not; this code has neither, tests/plain-code.test.mjs reads every file it serves, and a parser is the way out.
 */
export function withoutComments(text) {
  const holes = []; // the open `${` of template strings: how many braces deep each is
  let out = '', from = 0, i = 0, depth = 0, code = '', gap = false;
  const n = text.length;
  const cut = (start, end, keep) => { out += text.slice(from, start) + keep; from = end; };
  /** From just inside a template string to its end or its next hole. */
  const template = () => {
    for (; i < n; i++) {
      if (text[i] === '\\') { i++; continue; }
      if (text[i] === '`') { i++; code = ')'; return true; }
      if (text[i] === '$' && text[i + 1] === '{') { i += 2; holes.push(depth); code = '{'; return true; }
    }
    return false;
  };
  while (i < n) {
    const c = text[i], next = text[i + 1];
    if (c === '/' && next === '/') {
      let end = i; while (end < n && text[end] !== '\n' && text[end] !== '\r') end++;
      let start = i; while (start > from && (text[start - 1] === ' ' || text[start - 1] === '\t')) start--;
      cut(start, end, ''); i = end; continue;
    }
    if (c === '/' && next === '*') {
      const close = text.indexOf('*/', i + 2);
      if (close < 0) return text;
      const lines = text.slice(i, close).replace(/[^\n]/g, '');
      cut(i, close + 2, lines || ' '); i = close + 2; continue;
    }
    if (c === '"' || c === "'") {
      let end = i + 1;
      while (end < n && text[end] !== c) { if (text[end] === '\n') return text; end += text[end] === '\\' ? 2 : 1; }
      if (end >= n) return text;
      i = end + 1; code = ')'; continue;
    }
    if (c === '`') { i++; if (!template()) return text; continue; }
    if (c === '/' && BEFORE_REGEX.test(code)) {
      let end = i + 1, set = false;
      for (; end < n && (set || text[end] !== '/'); end++) {
        if (text[end] === '\n') return text;
        if (text[end] === '\\') end++; else if (text[end] === '[') set = true; else if (text[end] === ']') set = false;
      }
      if (end >= n) return text;
      i = end + 1; code = ')'; continue;
    }
    if (c === '{') depth++;
    if (c === '}') {
      if (holes.length && holes.at(-1) === depth) { holes.pop(); i++; if (!template()) return text; continue; }
      depth--;
    }
    if (c > ' ') { code = (gap && /\w$/.test(code) && /\w/.test(c) ? c : code + c).slice(-12); gap = false; } else gap = true;
    i++;
  }
  return holes.length || depth ? text : out + text.slice(from);
}
