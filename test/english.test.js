const test = require("node:test");
const assert = require("node:assert/strict");
const {
  defaults,
  loadSettings,
  context,
  decide,
  scopeAllows,
  pauseReason,
  validateRule,
} = require("../src/rules");
const { editFor } = require("../src/edit");
const file = { path: "日记/今天.md", tags: [] };
function match(s, prefix, count, after = "") {
  const c = { ...context({ linePrefix: prefix, text: prefix.slice(-1), after }), directLength: count };
  return decide(s, { directSequence: c }, file);
}
test("英文打完触发词即匹配，普通正文可匹配 mk 后缀", () => {
  const s = defaults();
  assert.equal(match(s, "mk", 2).rule.id, "english-inline");
  assert.equal(match(s, "premk", 5).rule.id, "english-inline");
  assert.equal(match(s, "dm", 2).rule.id, "english-block");
  assert.equal(match(s, "m", 1).rule, undefined);
});
test("单个物理字母不能借用粘贴或移动到的前缀", () => {
  assert.equal(match(defaults(), "mk", 1).rule, undefined);
});
test("英文 dm 遵守 Suite 的词边界、段落与行尾规则", () => {
  const s = defaults();
  for (const p of ["adm", "_dm", "设dm", "# 标题 dm"]) assert.equal(match(s, p, 2).rule, undefined);
  assert.equal(match(s, "dm", 2, "后文").rule, undefined);
  assert.equal(match(s, "- [ ] dm", 2, "  ").rule.id, "english-block");
});
test("英文模板、光标与两侧空白和 Suite 原文一致", () => {
  assert.deepEqual(editFor("insertSuiteInline", { from: 5, to: 7 }, context()), {
    from: 5,
    to: 7,
    insert: "${}{}$",
    head: 8,
  });
  assert.deepEqual(editFor("insertSuiteBlock", { from: 0, to: 2 }, context({ after: "  " })), {
    from: 0,
    to: 2,
    insert: "$$\n\n$$",
    head: 3,
  });
});
test("新安装全库含长英文笔记，缩小文件夹范围立即生效", () => {
  const s = defaults(),
    g = s.tree.builtin.groups[0];
  assert.equal(s.options.pauseEnglish, false);
  assert.ok(scopeAllows(g.scope, file));
  assert.equal(pauseReason({ chars: 500, markers: 0, nonLatin: 0 }, s.options, "off"), "");
  g.scope.folders = ["课程"];
  assert.equal(match(s, "mk", 2).rule, undefined);
  s.options.pauseEnglish = true;
  assert.match(pauseReason({ chars: 500, markers: 0, nonLatin: 0 }, s.options, "off"), /100/);
});
test("试用版升级添加英文片段一次，保留原树、适用范围、用户设置", () => {
  const old = defaults();
  old.schemaVersion = 1;
  delete old.options.pauseEnglish;
  old.options.englishLimit = 140;
  const g = old.tree.builtin.groups[0];
  g.rules = g.rules.slice(0, 2).reverse();
  g.enabled = false;
  g.scope.folders = ["课程"];
  const s = loadSettings(old),
    n = s.tree.builtin.groups[0];
  assert.deepEqual(
    n.rules.map((r) => r.id),
    ["dm", "mk", "english-inline", "english-block"],
  );
  assert.equal(n.enabled, false);
  assert.deepEqual(n.scope, g.scope);
  assert.equal(s.options.pauseEnglish, true);
  assert.deepEqual(loadSettings(s), s);
});
test("英文高级编辑必须提供实际键入的非空触发词", () => {
  assert.throws(
    () => validateRule({ on: "directSequence", when: true, then: ["insertSuiteInline"] }),
    /when/,
  );
});
