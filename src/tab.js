// Standalone Tab navigation for ordinary formulas. When LaTeX Suite is loaded its
// keymap handles snippet expansion, numbered placeholders, matrices and custom bindings.
const closing = new Set([
  ")",
  "]",
  "}",
  "\\}",
  "\\rbrack",
  "\\rbrace",
  "\\rangle",
  "\\rvert",
  "\\rVert",
  "\\rfloor",
  "\\rceil",
  "\\urcorner",
]);
const opening = new Set([
  "(",
  "[",
  "{",
  "<",
  "\\lbrack",
  "\\lbrace",
  "\\langle",
  "\\lvert",
  "\\lVert",
  "\\lfloor",
  "\\lceil",
  "\\ulcorner",
]);
const delimiter = new Set([
  ...opening,
  ...closing,
  ">",
  "|",
  "/",
  ".",
  "\\{",
  "\\vert",
  "\\Vert",
  "\\|",
  "\\lt",
  "\\gt",
  "\\backslash",
  "\\\\",
  "\\uparrow",
  "\\downarrow",
  "\\Uparrow",
  "\\Downarrow",
]);
const leftCommand = /^(?:\\left|\\(?:big|Big)g?l)$/;
const rightCommand = /^(?:\\right|\\(?:big|Big)g?r)$/;
function enteredBracket(text, offset, reverse) {
  const tokens = [...text.matchAll(/\\(?:[a-zA-Z]+|[^\n])|%[^\n]*|[^\s]/g)];
  let previousOpen;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i][0],
      start = tokens[i].index,
      end = start + token.length,
      prior = tokens[i - 1]?.[0];
    if (reverse) {
      if (start >= offset) break;
      if (opening.has(token) && !rightCommand.test(prior || ""))
        previousOpen = leftCommand.test(prior || "") ? tokens[i - 1].index : start;
    } else if (end > offset) {
      if (rightCommand.test(token) && !delimiter.has(tokens[i + 1]?.[0])) return end;
      if (
        (closing.has(token) && !leftCommand.test(prior || "")) ||
        (rightCommand.test(prior || "") && delimiter.has(token))
      )
        return end;
    }
  }
  return previousOpen;
}
function formulaTab(doc, bounds, head, reverse = false) {
  if (!bounds || head <= bounds.start || head >= bounds.end) return null;
  const width = bounds.block ? 2 : 1;
  let from = bounds.start + width,
    to = bounds.end - width;
  // These are the empty groups framing the writing position in Suite's default mk.
  if (
    !bounds.block &&
    doc.sliceString(from, from + 2) === "{}" &&
    doc.sliceString(to - 2, to) === "{}" &&
    head >= from + 2 &&
    head <= to - 2
  ) {
    from += 2;
    to -= 2;
  }
  const content = doc.sliceString(from, to),
    offset = Math.max(0, head - from);
  const bracket = enteredBracket(content, offset, reverse);
  if (bracket !== undefined) return { selection: { anchor: from + bracket } };
  if (reverse) return content.slice(0, offset).trim() ? null : { selection: { anchor: bounds.start } };
  // With no snippet or closing bracket left, exit instead of indenting the Markdown line.
  const firstLine = doc.lineAt(bounds.start),
    lastLine = doc.lineAt(bounds.end);
  if (firstLine.number === lastLine.number) return { selection: { anchor: bounds.end } };
  const indent = firstLine.text.match(/^[\t ]*/)[0],
    changes = [];
  const line = doc.lineAt(head),
    trimmed = line.text.trimEnd();
  const removed = line.text.length - trimmed.length;
  if (removed && line.number < lastLine.number)
    changes.push({ from: line.from + trimmed.length, to: line.to, insert: "" });
  const adjustment = changes.length ? removed : 0;
  let anchor = lastLine.to + 1 - adjustment;
  if (lastLine.number === doc.lines) {
    changes.push({ from: lastLine.to, insert: "\n" + indent });
    anchor += indent.length;
  } else {
    const next = doc.line(lastLine.number + 1);
    if (!next.text.trim()) {
      if (next.text !== indent) changes.push({ from: next.from, to: next.to, insert: indent });
      anchor += indent.length;
    }
  }
  return { changes, selection: { anchor } };
}
module.exports = { formulaTab };
