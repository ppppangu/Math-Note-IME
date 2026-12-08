const { test } = require("node:test");
const assert = require("node:assert/strict");
const { InputSources, sourceKind } = require("../src/system");
const { defaults } = require("../src/rules");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function fixture(run) {
  const errors = [],
    sources = [],
    settings = defaults();
  settings.imeSelectorPath = "/my tool/macism";
  settings.switchToEnglish = "EN";
  settings.switchToPrevious = "ZH";
  return {
    queue: new InputSources(
      settings,
      (msg) => errors.push(msg),
      (s) => sources.push(s),
      run,
    ),
    errors,
    sources,
    settings,
  };
}
test("苹果全拼、微信拼音、ABC 与未知来源", () => {
  const s = defaults();
  for (const id of ["com.apple.inputmethod.SCIM.ITABC", "com.tencent.inputmethod.wetype.pinyin"])
    assert.equal(sourceKind(id, s), "zh");
  assert.equal(sourceKind(s.switchToEnglish, s), "en");
  assert.equal(sourceKind("com.apple.inputmethod.Kotoeri.RomajiTyping.Japanese", s), "unknown");
});
test("相同请求合并，工具路径和输入源各为单个参数，切完核对实际源", async () => {
  const calls = [];
  let current = "ZH";
  const { queue } = fixture(async (path, args) => {
    calls.push([path, args]);
    if (args.length) current = args[0];
    return current;
  });
  const view = {};
  const target = "custom source";
  await Promise.all([queue.request(view, target, () => true), queue.request(view, target, () => true)]);
  assert.deepEqual(calls, [
    ["/my tool/macism", []],
    ["/my tool/macism", [target]],
    ["/my tool/macism", []],
  ]);
  await queue.request(view, target, () => true);
  assert.equal(calls.filter((c) => c[1].length).length, 1);
});
test("手动改过输入源后再次切换会读真实状态", async () => {
  let id = "ZH",
    writes = 0;
  const { queue } = fixture(async (_, args) => {
    if (args.length) {
      id = args[0];
      writes++;
    }
    return id;
  });
  const owner = {};
  await queue.request(owner, "EN", () => true);
  id = "ZH";
  await queue.request(owner, "EN", () => true);
  assert.equal(writes, 2);
});
test("两个编辑器的迟到请求失效，切换操作串行", async () => {
  let current = "ZH",
    running = 0,
    max = 0;
  const writes = [];
  const { queue } = fixture(async (_, args, signal) => {
    running++;
    max = Math.max(running, max);
    await wait(8);
    running--;
    if (signal?.aborted) throw Error("aborted");
    if (args.length) {
      current = args[0];
      writes.push(current);
    }
    return current;
  });
  const left = {},
    right = {};
  let leftActive = true;
  const first = queue.request(left, "OLD", () => leftActive, "ZH");
  await wait(1);
  leftActive = false;
  queue.cancel(left);
  const second = queue.request(right, "EN", () => true);
  await Promise.all([first, second]);
  assert.equal(max, 1);
  assert.deepEqual(writes, ["EN"]);
  assert.equal(current, "EN");
});
test("系统保持错误输入源或工具失败时有提示，可恢复重试", async () => {
  let broken = true;
  const { queue, errors } = fixture(async (_, args) => {
    if (broken) throw Error("tool failed");
    return "ZH";
  });
  const owner = {};
  await queue.request(owner, "EN", () => true);
  assert.match(errors[0], /tool failed/);
  broken = false;
  await queue.request(owner, "EN", () => true);
  assert.match(errors[1], /未切到 EN/);
});
test("两栏退出公式均读取最新正文源，当前已是中文时保留该中文输入源", () => {
  const { queue, settings } = fixture(async () => "");
  settings.switchToPrevious = "NEW";
  assert.equal(queue.target("switchToBody"), "NEW");
  assert.equal(
    queue.target("switchToChinese", "com.apple.inputmethod.SCIM.ITABC"),
    "com.apple.inputmethod.SCIM.ITABC",
  );
});

test("macism 切到中文后临时失焦，允许原生窗口完成清理", async () => {
  let current = "EN",
    done = false,
    active = true,
    started,
    resume;
  const begin = new Promise((r) => (started = r)),
    cleanup = new Promise((r) => (resume = r));
  const { queue } = fixture(async (_, args, signal) => {
    if (!args.length) return current;
    current = args[0];
    started();
    await cleanup;
    if (signal.aborted) throw Error("cancelled");
    done = true;
    return "";
  });
  const owner = {};
  const work = queue.request(owner, "ZH", () => active, "EN");
  await begin;
  active = false;
  queue.cancel(owner, true);
  await wait(0);
  resume();
  await work;
  assert.equal(current, "ZH");
  assert.equal(done, true);
});
test("失焦时尚未选中目标输入源，取消迟到的切换", async () => {
  let current = "EN",
    active = true,
    started,
    resume;
  const begin = new Promise((r) => (started = r)),
    hold = new Promise((r) => (resume = r));
  const { queue } = fixture(async (_, args, signal) => {
    if (!args.length) return current;
    started();
    await hold;
    if (!signal.aborted) current = args[0];
    return "";
  });
  const owner = {};
  const work = queue.request(owner, "ZH", () => active, "EN");
  await begin;
  active = false;
  queue.cancel(owner, true);
  await wait(0);
  resume();
  await work;
  assert.equal(current, "EN");
});
