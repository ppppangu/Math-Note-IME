const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EditorState } = require("@codemirror/state");
const { Language, defineLanguageFacet } = require("@codemirror/language");
const { NodeType, Tree, Parser } = require("@lezer/common");
const { regionAt } = require("../src/region");

// Recorded in Obsidian 1.15.1 from the reported note. The plain final lines have no tokens.
const fixture = [
  "Document",
  0,
  36,
  [
    ["formatting_formatting-math_formatting-math-begin_keyword_math", 0, 1, []],
    ["math_variable-2", 1, 3, []],
    ["formatting_formatting-math_formatting-math-end_keyword_math_math-", 3, 4, []],
    ["formatting_formatting-math_formatting-math-begin_keyword_math", 5, 6, []],
    ["bracket_math", 6, 10, []],
    ["formatting_formatting-math_formatting-math-end_keyword_math_math-", 10, 11, []],
    [
      "HyperMD-math",
      13,
      15,
      [["formatting_formatting-math_formatting-math-begin_keyword_math_math-block", 13, 15, []]],
    ],
    ["HyperMD-math", 16, 18, [["math_variable-2", 16, 18, []]]],
    [
      "HyperMD-math",
      19,
      21,
      [["formatting_formatting-math_formatting-math-end_keyword_math_math-", 19, 21, []]],
    ],
  ],
];
const note = ["$xy$", "${}{}$ ", "$$", "mk", "$$", "mk", "dm", "mk", "mk dm"].join("\n");
function recordedTree([name, from, to, children]) {
  const type = NodeType.define({ name, id: 0, top: name === "Document" });
  return new Tree(
    type,
    children.map(recordedTree),
    children.map((c) => c[1] - from),
    to - from,
  );
}
class RecordedParser extends Parser {
  createParse() {
    return { advance: () => recordedTree(fixture), stopAt() {}, parsedPos: note.length, stoppedAt: null };
  }
}
const state = EditorState.create({
  doc: note,
  extensions: new Language(defineLanguageFacet(), new RecordedParser()),
});
test("用户九行原文的闭合 $$ 内侧为公式，后面四行都是正文", () => {
  assert.equal(regionAt(state, 17).region, "math");
  assert.equal(regionAt(state, 20).region, "math");
  for (let n = 6; n <= 9; n++)
    for (let pos = state.doc.line(n).from; pos <= state.doc.line(n).to; pos++)
      assert.equal(regionAt(state, pos).region, "prose", String(pos));
});
