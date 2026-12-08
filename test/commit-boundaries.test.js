const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Text } = require("@codemirror/state");
const { Composition } = require("../src/composition");
const { defaults, context, cursorEvents, decide, rule, group, eq } = require("../src/rules");

test("相同 compositionend 可先后到达，后续独立回车不能借用会话", () => {
  const c = new Composition(0, {}),
    doc = Text.of(["mk"]);
  c.observeInput("insertCompositionText", "mk");
  c.write([{ fromA: 0, toA: 0, fromB: 0, toB: 2 }], doc, 2, true);
  c.key({ key: "Enter", code: "Enter" });
  assert.ok(c.end("mk"));
  assert.ok(c.end("mk"));
  assert.equal(c.result(doc, 2).text, "mk");
  assert.equal(c.end("门口"), false);
  assert.equal(c.key({ key: "Enter" }), false);
});
test("仅离开嵌套范围时不会产生进入事件", () => {
  const ctx = context({ scopes: ["code"], oldScopes: ["code", "string"] });
  const events = cursorEvents(ctx, false);
  assert.equal(events.enterScope, undefined);
  assert.equal(events.leaveScope, ctx);
});
test("预览指出胜者、被覆盖的下层规则与被关闭的匹配项", () => {
  const s = defaults(),
    ctx = context({ before: "设", text: " ", linePrefix: "设 " }),
    note = { path: "课.md" };
  s.tree.custom.groups.push(
    group("g", "例外", [
      rule("hold", "保持", { on: "textInput", when: eq("hanSpace", true), then: ["keep"] }),
    ]),
  );
  const events = cursorEvents(ctx, true),
    win = decide(s, events, note, "", true);
  assert.equal(win.rule.id, "hold");
  assert.deepEqual(win.overridden, ["中英混排 / 汉字后手打空格"]);
  s.tree.custom.enabled = false;
  s.tree.builtin.groups[2].rules[1].enabled = false;
  assert.match(decide(s, events, note, "", true).reason, /汉字后手打空格已关闭/);
});
