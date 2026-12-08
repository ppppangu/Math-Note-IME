const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Text, EditorState, Transaction } = require("@codemirror/state");
const { history, isolateHistory, undo, redo } = require("@codemirror/commands");
const { Composition } = require("../src/composition");
const { editFor } = require("../src/edit");
const { formulaSpec, context, defaults, decide } = require("../src/rules");
const doc = (s) => Text.of(s.split("\n"));
const change = (a, b, c, d) => [{ fromA: a, toA: b, fromB: c, toB: d }];
const enter = { key: "Enter", code: "Enter", keyCode: 229 };
function marked(word = "mk") {
  const session = new Composition(1, {});
  const interim = word[0] + " " + word.slice(1);
  session.observeInput("insertCompositionText", interim);
  assert.ok(
    session.write(change(1, 1, 1, 1 + interim.length), doc("设" + interim), 1 + interim.length, true),
  );
  return session;
}
function committed(word = "mk", key = enter) {
  const s = marked(word);
  s.key(key);
  s.observeInput("insertCompositionText", word);
  assert.ok(s.write(change(2, 3, 2, 2), doc("设" + word), 1 + word.length, true));
  return s;
}
test("苹果全拼预编辑 m k 不展开，回车后严格对应最终 mk 的位置", () => {
  const s = marked();
  assert.equal(s.result(doc("设m k"), 4), null);
  s.key(enter);
  s.observeInput("insertCompositionText", "mk");
  s.write(change(2, 3, 2, 2), doc("设mk"), 3, true);
  assert.ok(s.end("mk"));
  assert.deepEqual(s.result(doc("设mk"), 3), { text: "mk", from: 1, to: 3, adopted: false });
});
test("compositionend 先到也要等 CodeMirror 写入同一段文字", () => {
  const s = marked();
  s.key(enter);
  s.end("mk");
  assert.equal(s.result(doc("设m k"), 4), null);
  s.observeInput("insertFromComposition", "mk");
  s.write(change(2, 3, 2, 2), doc("设mk"), 3, true);
  assert.equal(s.result(doc("设mk"), 3).text, "mk");
});
for (const [label, key] of [
  ["无提交键", {}],
  ["空格", { key: " ", code: "Space" }],
  ["数字", { key: "2" }],
  ["未知的 229", { key: "Process", keyCode: 229 }],
  ["Shift+回车", { ...enter, shiftKey: true }],
  ["长按回车", { ...enter, repeat: true }],
]) {
  test(label + "不能证明回车提交", () => {
    const s = committed("mk", key);
    assert.equal(s.end("mk"), false);
    assert.equal(s.result(doc("设mk"), 3), null);
  });
}
test("取消、不同写入位置或非组词事务均作废", () => {
  const s = marked();
  assert.equal(s.key({ key: "Escape" }), false);
  assert.equal(s.write(change(0, 1, 0, 0), doc("m k"), 3, true), false);
  assert.equal(s.write(change(1, 4, 1, 3), doc("设mk"), 3, false), false);
  const c = committed();
  assert.equal(c.end(""), false);
});
test("不能借用粘贴的文字、旧光标、预编辑值或相邻的相同词", () => {
  const s = new Composition(0, {});
  s.key(enter);
  s.end("mk");
  assert.equal(s.result(doc("mk"), 2), null);
  const c = committed();
  c.end("mk");
  assert.equal(c.result(doc("设mk"), 1), null);
  assert.equal(c.result(doc("设门口"), 3), null);
  const n = committed();
  n.end("MK");
  assert.equal(n.result(doc("设MK"), 3), null);
});
test("LaTeX Suite 替换同一范围时保留它的文字与光标；无关公式不能认领", () => {
  const s = committed();
  assert.ok(s.write(change(1, 3, 1, 4), doc("设$$ "), 2, false));
  s.end("mk");
  assert.equal(s.result(doc("设$$ "), 2).adopted, true);
  const n = committed();
  assert.equal(n.write(change(4, 4, 4, 6), doc("设mk $$"), 5, false), false);
});
for (const [word, block, expected] of [
  ["mk", false, "$x$"],
  ["dm", true, "$$\nx\n$$"],
]) {
  test(word + " 回车后再打 x，得到精确原文与光标", () => {
    const wordState = EditorState.create({ doc: word });
    const { head, ...change } = editFor(formulaSpec(word, block).then[0], { from: 0, to: 2 }, context());
    let state = wordState.update({ changes: change, selection: { anchor: head } }).state;
    state = state.update({ changes: { from: head, insert: "x" }, selection: { anchor: head + 1 } }).state;
    assert.equal(state.doc.toString(), expected);
    assert.equal(state.selection.main.head, expected.indexOf("x") + 1);
  });
}
test("真实 CM 历史把提交与展开分开，一次撤销还原刚提交的词", () => {
  const editor = {
    state: EditorState.create({ doc: "设", extensions: history() }),
    dispatch(tr) {
      editor.state = tr.state;
    },
  };
  editor.dispatch(
    editor.state.update({
      changes: { from: 1, insert: "mk" },
      selection: { anchor: 3 },
      userEvent: "input.type.compose",
    }),
  );
  const { head, ...change } = editFor("insertInlineMath", { from: 1, to: 3 }, context());
  editor.dispatch(
    editor.state.update({
      changes: change,
      selection: { anchor: head },
      annotations: [isolateHistory.of("full"), Transaction.userEvent.of("input.ime-rule")],
    }),
  );
  assert.ok(undo(editor));
  assert.equal(editor.state.doc.toString(), "设mk");
  assert.ok(redo(editor));
  assert.equal(editor.state.doc.toString(), "设$$");
});
test("长简拼提交整串不做后缀匹配", () => {
  for (const text of ["mkk", "amk", "dmx", "门口", "代码", "对面"]) {
    const ctx = context({ ime: "zh", text, commitKey: "Enter" });
    assert.equal(decide(defaults(), { imeCommit: ctx }, { path: "n.md" }).rule, undefined);
  }
});
