const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EditorState } = require("@codemirror/state");
const { formulaTab } = require("../src/tab");

for (const [name, text, pos, end, block, expected, head] of [
  ["中文行内公式末尾", "$x$", 2, 3, false, "$x$", 3],
  ["已有行内公式中途不缩进正文", "$abcd$", 2, 6, false, "$abcd$", 6],
  ["空行内公式", "$$", 1, 2, false, "$$", 2],
  ["LaTeX Suite 的空花括号模板", "${}x{}$", 4, 7, false, "${}x{}$", 7],
  ["优先跳到右括号", "$a(b)c$", 3, 7, false, "$a(b)c$", 5],
  ["跳过 right 命令连同定界符", "$\\left(x\\right) + q$", 7, 20, false, "$\\left(x\\right) + q$", 15],
  ["块公式退出并补下一行", "$$\nx\n$$", 4, 7, true, "$$\nx\n$$\n", 8],
  ["块公式下一行已有正文", "$$\nx\n$$\n正文", 4, 7, true, "$$\nx\n$$\n正文", 8],
  ["块公式保留起始缩进", "  $$\n  x  \n  $$", 8, 15, true, "  $$\n  x\n  $$\n  ", 16],
]) {
  test("Tab · " + name, () => {
    const state = EditorState.create({ doc: text, selection: { anchor: pos } });
    const start = text.indexOf("$");
    const bounds = { start, end: Math.min(end, state.doc.length), block };
    const tr = formulaTab(state.doc, bounds, pos);
    assert.ok(tr);
    const next = state.update(tr).state;
    assert.equal(next.doc.toString(), expected);
    assert.equal(next.selection.main.head, head);
  });
}
test("正文由编辑器处理 Tab", () => {
  const state = EditorState.create({ doc: "prose" });
  assert.equal(formulaTab(state.doc, null, 2), null);
});
test("Shift-Tab 回到左括号", () => {
  const state = EditorState.create({ doc: "$a(b)c$" });
  assert.deepEqual(formulaTab(state.doc, { start: 0, end: 7, block: false }, 4, true), {
    selection: { anchor: 2 },
  });
});
