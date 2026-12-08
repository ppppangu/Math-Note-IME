const { StateField } = require("@codemirror/state");
const { ensureSyntaxTree } = require("@codemirror/language");

const marker = "DISABLE_SMART_IME";
function countLines(doc, ranges) {
  let markers = 0,
    nonLatin = 0,
    last = 0;
  for (const [from, to] of ranges) {
    const first = Math.max(last + 1, doc.lineAt(from).number);
    last = doc.lineAt(to).number;
    if (first > last) continue;
    for (const line of doc.iterLines(first, last + 1)) {
      if (line.includes(marker)) markers++;
      if (/[^\x00-\xff]/.test(line)) nonLatin++;
    }
  }
  return { markers, nonLatin };
}
const fileFacts = StateField.define({
  create({ doc }) {
    return { ...countLines(doc, [[0, doc.length]]), chars: doc.length - doc.lines + 1 };
  },
  update(value, tr) {
    if (!tr.docChanged) return value;
    const oldRanges = [],
      newRanges = [];
    tr.changes.iterChangedRanges((a, b, c, d) => {
      oldRanges.push([a, b]);
      newRanges.push([c, d]);
    });
    const old = countLines(tr.startState.doc, oldRanges),
      next = countLines(tr.newDoc, newRanges);
    return {
      chars: tr.newDoc.length - tr.newDoc.lines + 1,
      markers: value.markers - old.markers + next.markers,
      nonLatin: value.nonLatin - old.nonLatin + next.nonLatin,
    };
  },
});
function info(region, names = []) {
  const scopes = new Set([region]);
  if (region === "math") {
    scopes.add("markup.math");
    scopes.add("meta.math");
  }
  for (const name of names) {
    scopes.add(name);
    for (const token of name.split("_")) if (token) scopes.add(token);
  }
  return { region, scopes: [...scopes] };
}
function regionAt(state, pos) {
  const tree = ensureSyntaxTree(state, Math.min(state.doc.length, pos + 1), 20);
  if (!tree || tree.length < pos) return info("unknown");
  const doc = state.doc,
    line = doc.lineAt(pos);
  let node = tree.resolveInner(pos, -1);
  const gap = !node.parent;
  if (gap) {
    // Obsidian wraps each display-math line in HyperMD-math. On an untokenized
    // prose line the previous sibling is that wrapper; its last leaf carries
    // formatting-math-end (likewise for the end of a fenced code block).
    node = tree.topNode.childBefore(pos);
    while (node?.lastChild) node = node.lastChild;
  }
  if (!node) return info("prose");
  const names = [];
  for (let n = node; n?.parent; n = n.parent) names.push(n.name);
  const raw = names.join("_"),
    atEnd = pos >= node.to;
  const sameLine = doc.lineAt(node.to).number === line.number;
  if (/frontmatter/i.test(raw)) {
    const tokenLine = doc.lineAt(node.from);
    return !sameLine && tokenLine.number > 1 && /^(---|\.\.\.)\s*$/.test(tokenLine.text)
      ? info("prose")
      : info("properties", names);
  }
  const fence = /codeblock/i.test(raw);
  if (fence && !sameLine && /codeblock-end/.test(raw)) return info("prose");
  if (/comment/i.test(raw) && !(atEnd && /comment-end/.test(raw)) && (!fence || sameLine))
    return info("comment", names);
  if (
    fence &&
    sameLine &&
    /(?:^|_)string(?:-|_|$)|String/.test(raw) &&
    !(gap || (atEnd && /["'\x60]$/.test(doc.sliceString(node.from, node.to))))
  )
    return info("string", names);
  if (fence) {
    const activeNames = /string|comment/i.test(raw)
      ? names.flatMap((n) => n.split("_").filter((t) => !/string|comment/i.test(t)))
      : names;
    return info("code", activeNames);
  }
  if (/inline-code/.test(raw) && !gap && !(atEnd && /formatting-code-end/.test(raw)))
    return info("code", names);
  if (/math/.test(raw) && !(atEnd && /math-end/.test(raw))) return info("math", names);
  // A gap can inherit a multiline region above, but never the previous inline token.
  return info("prose", gap || /math-end|comment-end|formatting-code-end/.test(raw) ? [] : names);
}
function mathBoundsAt(state, pos) {
  const region = regionAt(state, pos).region;
  if (region !== "math" && region !== "prose") return null;
  // A fresh empty inline formula has exactly the same two bytes as an
  // unpaired display delimiter. The caret between them is its writing slot.
  const line = state.doc.lineAt(pos),
    index = pos - line.from;
  if (
    index > 0 &&
    line.text.slice(index - 1, index + 1) === "$$" &&
    line.text[index - 2] !== "$" &&
    line.text[index + 1] !== "$" &&
    (line.text.slice(0, index - 1).match(/\\+$/)?.[0].length || 0) % 2 === 0
  ) {
    return { start: pos - 1, end: pos + 1, block: false };
  }
  if (region !== "math") return null;
  const tree = ensureSyntaxTree(state, state.doc.length, 35);
  if (!tree) return null;
  let node = tree.resolveInner(pos, -1);
  if (!node.parent) {
    node = tree.topNode.childBefore(pos);
    while (node?.lastChild) node = node.lastChild;
  }
  if (!node) return null;
  const cursor = node.cursor();
  do {
    if (cursor.name.includes("math-end") && cursor.to <= pos) return null;
    if (!cursor.name.includes("math-begin")) continue;
    const start = cursor.from,
      width = cursor.to - start;
    while (cursor.next()) {
      if (cursor.name.includes("math-begin")) return null;
      if (cursor.name.includes("math-end")) return { start, end: cursor.to, block: width === 2 };
    }
    return null;
  } while (cursor.prev());
  return null;
}
function vimMode(view, enabled) {
  if (!enabled) return "off";
  const vim =
    view.cm?.state?.vim ||
    view.contentDOM.ownerDocument.defaultView.CodeMirrorAdapter?.fromCM6?.(view)?.state?.vim;
  if (!vim) return "unknown";
  if (vim.insertMode) return "insert";
  if (vim.visualMode) return "visual";
  if (vim.replaceMode) return "replace";
  return "normal";
}
module.exports = { fileFacts, regionAt, mathBoundsAt, vimMode };
