const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EditorState } = require("@codemirror/state");
const {
  defaults,
  loadSettings,
  validateRule,
  group,
  rule,
  formulaSpec,
  eq,
  emptyScope,
  scopeAllows,
  pauseReason,
  decide,
  context,
} = require("../src/rules");
const { fileFacts, vimMode } = require("../src/region");
const { editFor } = require("../src/edit");
const note = { path: "课程/数学/代数.md", tags: ["#课/数学"] };
const choose = (s, on, ctx, file = note, paused = "") =>
  decide(s, { [on]: context({ ...ctx, path: file.path }) }, file, paused).rule?.id;
const commit = (text, more = {}) => ({ ime: "zh", commitKey: "Enter", text, ...more });
function course(s) {
  const g = group("course", "数学课", [rule("blk", "课程块公式", formulaSpec("blk", true))]);
  g.scope.folders = ["课程/数学/"];
  s.tree.custom.groups.push(g);
  return g;
}
test("首次安装全部默认值和所有预设的 JSON 均有效", () => {
  const s = defaults();
  assert.equal(s.options.interval, 2000);
  assert.equal(s.options.englishLimit, 100);
  assert.equal(s.options.showSource, false);
  assert.equal(s.tree.custom.groups.length, 0);
  assert.equal(s.tree.builtin.enabled, true);
  assert.ok(s.tree.builtin.groups.every((g) => g.enabled));
  const all = s.tree.builtin.groups.flatMap((g) => g.rules);
  assert.equal(all.length, 11);
  assert.ok(all.every((r) => r.enabled));
  for (const r of all) assert.equal(validateRule(r.spec), r.spec);
});
test("升级保留 1.1.3 已保存的中文块公式和英文双空格开关", () => {
  const saved = defaults();
  for (const g of saved.tree.builtin.groups)
    for (const r of g.rules) if (r.id === "dm" || r.id === "double") r.enabled = false;
  const updated = loadSettings(saved);
  assert.deepEqual(updated.tree, saved.tree);
  assert.equal(choose(updated, "imeCommit", commit("dm")), undefined);
  assert.equal(choose(updated, "textInput", { before: "设 x ", linePrefix: "设 x  ", text: " ", ime: "en" }), undefined);
});
test("1.0.6 的两个输入源与含空格的工具路径原样升级，旧 changed 不写入", () => {
  const old = {
    switchToEnglish: "A",
    switchToPrevious: "B",
    imeSelectorPath: "/my tools/macism",
    changed: true,
  };
  const s = loadSettings(old);
  for (const k of Object.keys(old).slice(0, 3)) assert.equal(s[k], old[k]);
  assert.equal(s.changed, undefined);
  assert.equal(s.tree.builtin.groups.length, 3);
  assert.ok(s.tree.builtin.groups.flatMap((g) => g.rules).every((r) => r.enabled));
  assert.deepEqual(loadSettings(JSON.parse(JSON.stringify(s))), s);
});
test("父级只暂停，改词、勾选和排序跨保存仍保留", () => {
  const s = defaults(),
    b = s.tree.builtin,
    g = b.groups[0];
  g.rules[0].spec = formulaSpec("inl");
  g.rules.find((r) => r.id === "dm").enabled = false;
  g.enabled = false;
  assert.equal(choose(s, "imeCommit", commit("inl")), undefined);
  g.enabled = true;
  assert.equal(choose(s, "imeCommit", commit("inl")), "mk");
  assert.equal(choose(s, "imeCommit", commit("dm")), undefined);
  g.rules.reverse();
  b.groups.reverse();
  b.enabled = false;
  const again = loadSettings(JSON.parse(JSON.stringify(s)));
  again.tree.builtin.enabled = true;
  assert.deepEqual(
    again.tree.builtin.groups.map((g) => g.id),
    ["mixed", "position", "formula"],
  );
  assert.deepEqual(
    again.tree.builtin.groups[2].rules.map((r) => r.enabled),
    [true, true, false, true],
  );
  assert.equal(choose(again, "imeCommit", commit("mk")), undefined);
  assert.equal(choose(again, "imeCommit", commit("inl")), "mk");
});
test("自建组置顶、课内外作用域、我的规则与预定义规则独立", () => {
  const s = defaults(),
    g = course(s);
  assert.equal(choose(s, "imeCommit", commit("blk")), "blk");
  assert.equal(choose(s, "imeCommit", commit("blk"), { path: "日记/今天.md" }), undefined);
  g.rules.unshift(rule("hold", "保留", { ...formulaSpec(), then: ["keep"] }));
  assert.equal(choose(s, "imeCommit", commit("mk")), "hold");
  s.tree.builtin.enabled = false;
  assert.equal(choose(s, "imeCommit", commit("blk")), "blk");
  s.tree.custom.enabled = false;
  assert.equal(choose(s, "imeCommit", commit("blk")), undefined);
});
test("同类任选、跨类同时、排除优先，路径及标签按完整层级", () => {
  const scope = {
    ...emptyScope(),
    folders: ["日记", "课程/数学/"],
    notes: [note.path, "其它.md"],
    tags: ["无", "#课"],
  };
  assert.ok(scopeAllows(scope, note));
  assert.ok(!scopeAllows(scope, { ...note, tags: ["课外"] }));
  assert.ok(!scopeAllows(scope, { ...note, path: "课程/数学史/代数.md" }));
  scope.excludeTags = ["课/数学"];
  assert.ok(!scopeAllows(scope, note));
  scope.excludeTags = [];
  scope.excludeNotes = [note.path];
  assert.ok(!scopeAllows(scope, note));
  scope.excludeNotes = [];
  scope.excludeFolders = ["课程"];
  assert.ok(!scopeAllows(scope, note));
});
test("上层保持原输入法和调序共用同一裁决，试规则无副作用", () => {
  const s = defaults(),
    g = group("x", "例外", [
      rule("exception", "保留", { on: "textInput", when: eq("hanSpace", true), then: ["keep"] }),
    ]);
  s.tree.custom.groups.push(g);
  const ctx = context({ before: "设", linePrefix: "设 ", text: " " }),
    ev = { textInput: ctx, cursorMove: ctx };
  const initial = JSON.stringify([s, ev]);
  assert.equal(decide(s, ev, note, "", true).rule.id, "exception");
  assert.equal(JSON.stringify([s, ev]), initial);
  s.tree.custom.enabled = false;
  assert.equal(decide(s, ev, note).rule.id, "space");
  assert.equal(decide(s, ev, note, "暂停").rule, undefined);
});
test("英文、空格选词、未知提交键及非正文不展开", () => {
  const s = defaults();
  for (const change of [
    { ime: "en" },
    { ime: "unknown" },
    { commitKey: "Space" },
    { commitKey: "unknown" },
    ...["math", "code", "properties", "comment", "string", "unknown"].map((region) => ({ region })),
  ]) {
    assert.equal(choose(s, "imeCommit", commit("mk", change)), undefined);
  }
});
test("默认开启的块公式仅限词边界与右侧空白，保留段落和任务前文", () => {
  const s = defaults();
  for (const before of ["", "- [ ] ", "- [x] 证明：", "正文 "])
    assert.equal(choose(s, "imeCommit", commit("dm", { before, after: " \t" })), "dm");
  for (const bad of [{ before: "adm" }, { before: "foo_" }, { after: "还有文字" }])
    assert.equal(choose(s, "imeCommit", commit("dm", bad)), undefined);
  assert.deepEqual(
    editFor("insertBlockMath", { from: 6, to: 8 }, context({ before: "- [ ] ", after: " " })),
    { from: 6, to: 9, insert: "\n$$\n\n$$", head: 10 },
  );
});
test("进入和离开统一按树序，语法前缀在同一范围内移动不重复命中", () => {
  const s = defaults(),
    ctx = context({
      region: "comment",
      previousRegion: "math",
      scopes: ["comment.js"],
      oldScopes: ["math.block"],
    });
  const events = { enterScope: ctx, leaveScope: ctx };
  assert.equal(decide(s, events, note).rule.id, "enterComment");
  s.tree.builtin.groups[1].rules.reverse();
  assert.equal(decide(s, events, note).rule.id, "leaveMath");
  const same = context({ scopes: ["comment.block"], oldScopes: ["comment.line"] });
  assert.equal(decide(s, { enterScope: same, leaveScope: same }, note).rule, undefined);
  const string = context({ scopes: ["string"], oldScopes: ["comment"] });
  assert.equal(decide(s, { leaveScope: string, enterScope: string }, note).rule.id, "leaveComment");
});
test("按 Unicode 汉字、字符检测间隔和直接打空格分别判断", () => {
  const s = defaults();
  assert.equal(choose(s, "cursorMove", { linePrefix: "𠀀" }), "han");
  assert.equal(choose(s, "cursorMove", { linePrefix: "。" }), undefined);
  assert.equal(choose(s, "cursorMove", { linePrefix: "设", intervalReady: false }), undefined);
  assert.equal(choose(s, "textInput", { before: "设", linePrefix: "设 ", text: " " }), "space");
  assert.equal(choose(s, "cursorMove", { before: "设", linePrefix: "设 " }), undefined);
});
test("双空格须英文、同一行已有汉字、前一字符是 Latin-1", () => {
  const s = defaults();
  const sample = { before: "设 é ", linePrefix: "设 é  ", text: " ", ime: "en" };
  assert.equal(choose(s, "textInput", sample), "double");
  for (const change of [
    { ime: "zh" },
    { before: "hi x ", linePrefix: "hi x  " },
    { before: "设 π ", linePrefix: "设 π  " },
    { region: "code" },
    { text: "  " },
  ]) {
    assert.equal(choose(s, "textInput", { ...sample, ...change }), undefined);
  }
});
test("自定义文本光标及指定目标输入源", () => {
  const spec = {
    on: "imeCommit",
    when: eq("text", "frac"),
    then: [{ insertText: { text: "\\frac{}{}", cursor: 6 } }, { switchToSource: "ABC" }],
  };
  validateRule(spec);
  assert.deepEqual(editFor(spec.then[0], { from: 3, to: 7 }, context()), {
    from: 3,
    to: 7,
    insert: "\\frac{}{}",
    head: 9,
  });
});
for (const [change, where] of [
  [{ on: "foo" }, "on"],
  [{ when: { eval: "x" } }, "when"],
  [{ when: { "===": [{ var: "noSuch" }, "x"] } }, "var"],
  [{ then: ["nonsense"] }, "then[0]"],
  [{ then: [{ insertText: { text: "x", cursor: 5 } }] }, "insertText"],
  [{ then: ["keep", "switchToEnglish"] }, "then[0]"],
  [{ wat: true }, "wat"],
]) {
  test("错误定位 " + where + " " + JSON.stringify(change), () =>
    assert.throws(
      () => validateRule({ ...formulaSpec(), ...change }),
      (e) => e.message.includes(where),
    ),
  );
}
test("阈值严格大于、排除换行、Latin-1、文件标记和 Vim 独立暂停", () => {
  const s = defaults(),
    reason = (d, v = "off") =>
      pauseReason(EditorState.create({ doc: d, extensions: [fileFacts] }).field(fileFacts), s.options, v);
  assert.equal(reason("é".repeat(50) + "\n" + "x".repeat(50)), "");
  assert.equal(reason("x".repeat(101)), "");
  s.options.pauseEnglish = true;
  assert.match(reason("x".repeat(101)), /100/);
  assert.equal(reason("x".repeat(101) + "😀"), "");
  s.options.englishLimit = -1;
  assert.equal(reason("x".repeat(500)), "");
  assert.match(reason("DISABLE_SMART_IME", "normal"), /DISABLE/);
  assert.match(reason("DISABLE_SMART_IME", "insert"), /DISABLE/);
  s.options.pauseMarker = false;
  assert.match(reason("DISABLE_SMART_IME", "normal"), /Vim/);
  assert.equal(reason("DISABLE_SMART_IME", "insert"), "");
});
test("文档多段变更后的暂停统计等于全文重新计算", () => {
  let state = EditorState.create({ doc: "设\nx\n文\nDISABLE_SMART_IME\nz", extensions: [fileFacts] });
  let seed = 1123;
  const rand = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let i = 0; i < 300; i++) {
    const points = Array.from({ length: 4 }, () => rand(state.doc.length + 1)).sort((a, b) => a - b);
    const texts = ["", "abc", "\n", "☀️", "DISABLE_SMART_IME", "\n文\n"];
    state = state.update({
      changes: [
        { from: points[0], to: points[1], insert: texts[rand(6)] },
        { from: points[2], to: points[3], insert: texts[rand(6)] },
      ],
    }).state;
    const fresh = EditorState.create({ doc: state.doc, extensions: [fileFacts] });
    assert.deepEqual(state.field(fileFacts), fresh.field(fileFacts));
  }
});
test("Vim 实际模式、不可识别模式和关闭 Vim 分开处理", () => {
  for (const [flags, expected] of [
    [{}, "normal"],
    [{ insertMode: true }, "insert"],
    [{ visualMode: true }, "visual"],
    [{ replaceMode: true }, "replace"],
  ]) {
    assert.equal(vimMode({ cm: { state: { vim: flags } } }, true), expected);
  }
  assert.equal(vimMode({ contentDOM: { ownerDocument: { defaultView: {} } } }, true), "unknown");
  assert.equal(vimMode({}, false), "off");
});
