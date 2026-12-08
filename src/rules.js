const logic = require("json-logic-js");

const EVENTS = {
  imeCommit: "输入法按回车提交",
  textInput: "直接键入文字",
  directSequence: "英文连续键入触发词",
  cursorMove: "光标或左侧字符变化",
  enterScope: "进入语法范围",
  leaveScope: "离开语法范围",
};
const REGIONS = {
  prose: "正文",
  math: "公式",
  comment: "注释",
  string: "字符串",
  code: "代码",
  properties: "属性",
  unknown: "未知",
};
const FIELDS = {
  ime: "输入法类别（zh / en / unknown）",
  source: "输入源 ID",
  commitKey: "提交键",
  text: "本次完整文字",
  region: "当前区域",
  previousRegion: "原区域",
  before: "手势前的行内文字",
  linePrefix: "光标前的行内文字",
  leftChar: "光标左侧字符",
  charClass: "左侧字符类别（han / latin1 / other / empty）",
  lineHasHan: "本行前面有汉字",
  hanSpace: "刚在汉字后输入半角空格",
  latinDoubleSpace: "Latin-1 字符后输入第二个空格",
  intervalReady: "已到字符检测间隔",
  scopes: "当前语法范围",
  enteredScopes: "刚进入的范围",
  leftScopes: "刚离开的范围",
  path: "库内笔记路径",
};
const ACTIONS = {
  insertInlineMath: "插入行内公式",
  insertBlockMath: "插入块公式",
  insertSuiteInline: "LaTeX Suite 行内公式",
  insertSuiteBlock: "LaTeX Suite 块公式",
  collapseSpace: "收成一个空格",
  insertText: "插入自定义文字",
  switchToEnglish: "切英文",
  switchToBody: "回正文输入法",
  switchToChinese: "切中文",
  switchToSource: "切指定输入源",
  keep: "保持当前输入法",
};
const OPS = {
  "===": "等于",
  "!==": "不等于",
  in: "包含于",
  startsWith: "开头是",
  endsWith: "结尾是",
  scopePrefix: "匹配范围前缀",
};
const BOOL_FIELDS = new Set(["lineHasHan", "hanSpace", "latinDoubleSpace", "intervalReady"]);
const SCOPE_FIELDS = new Set(["scopes", "enteredScopes", "leftScopes"]);
const EDITS = new Set([
  "insertInlineMath",
  "insertBlockMath",
  "insertSuiteInline",
  "insertSuiteBlock",
  "collapseSpace",
  "insertText",
]);
const actionName = (action) => (typeof action === "string" ? action : Object.keys(action)[0]);
const eq = (field, value) => ({ "===": [{ var: field }, value] });
const prefix = (field, value) => ({ scopePrefix: [{ var: field }, value] });
const splitList = (value) =>
  value
    .split(/[,\n，]/)
    .map((s) => s.trim())
    .filter(Boolean);
function scopeMatches(value, prefixes) {
  if (!value || typeof prefixes !== "string") return false;
  const has = (scopes, p) => scopes.some((s) => s.startsWith(p));
  if (Array.isArray(value)) return splitList(prefixes).some((p) => has(value, p));
  return splitList(prefixes).some((p) => has(value.now, p) && !has(value.was, p));
}
logic.add_operation("scopePrefix", scopeMatches);
logic.add_operation("startsWith", (text, part) => typeof text === "string" && text.startsWith(part));
logic.add_operation("endsWith", (text, part) => typeof text === "string" && text.endsWith(part));

function invalid(path, why) {
  throw new Error(path + " · " + why);
}
function singleKey(obj) {
  return obj && typeof obj === "object" && !Array.isArray(obj) && Object.keys(obj).length === 1
    ? Object.keys(obj)[0]
    : null;
}
function checkCondition(expr, path) {
  if (typeof expr === "boolean") return;
  const op = singleKey(expr);
  if (!op) invalid(path, "请选择条件运算符");
  const args = expr[op];
  if (op === "and" || op === "or" || op === "!") {
    if (!Array.isArray(args) || !args.length || (op === "!" && args.length !== 1))
      invalid(path + "." + op, "条件数量无效");
    args.forEach((child, i) => checkCondition(child, path + "." + op + "[" + i + "]"));
    return;
  }
  if (!Object.hasOwn(OPS, op)) invalid(path, "未知条件 " + op);
  if (!Array.isArray(args) || args.length !== 2) invalid(path + "." + op, "需要字段和比较值");
  const [v, literal] = args;
  if (singleKey(v) !== "var" || typeof v.var !== "string" || !Object.hasOwn(FIELDS, v.var))
    invalid(path + "." + op + "[0].var", "未知字段");
  if (SCOPE_FIELDS.has(v.var) !== (op === "scopePrefix")) invalid(path, "语法范围请使用 scopePrefix");
  const type = BOOL_FIELDS.has(v.var) ? "boolean" : "string";
  if (typeof literal !== type || (type === "boolean" && !["===", "!=="].includes(op)))
    invalid(path + "." + op + "[1]", "需要" + (type === "boolean" ? "布尔值" : "文字"));
}
function validateRule(spec) {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) invalid("rule", "需要 JSON 对象");
  for (const k of Object.keys(spec)) if (!["on", "when", "then"].includes(k)) invalid(k, "未知字段");
  if (typeof spec.on !== "string" || !Object.hasOwn(EVENTS, spec.on)) invalid("on", "未知事件");
  checkCondition(spec.when, "when");
  if (spec.on === "directSequence" && !/^[!-~]+$/.test(literalTrigger(spec.when) || "")) {
    invalid("when", "英文片段需要一个非空的「本次完整文字等于触发词」条件");
  }
  if (!Array.isArray(spec.then) || !spec.then.length) invalid("then", "至少需要一个动作");
  let edit = false,
    destination = false;
  spec.then.forEach((action, i) => {
    const path = "then[" + i + "]";
    const key = typeof action === "string" ? action : singleKey(action);
    if (!key || !Object.hasOwn(ACTIONS, key)) invalid(path, "未知动作");
    if (key === "insertText") {
      const arg = action[key];
      if (
        !arg ||
        typeof arg.text !== "string" ||
        !Number.isInteger(arg.cursor) ||
        arg.cursor < 0 ||
        arg.cursor > arg.text.length ||
        Object.keys(arg).some((k) => k !== "text" && k !== "cursor")
      )
        invalid(path + ".insertText", "请填写文字和有效的光标偏移");
    } else if (key === "switchToSource") {
      if (typeof action[key] !== "string" || !action[key].trim())
        invalid(path + ".switchToSource", "请填写输入源 ID");
    } else if (typeof action !== "string") invalid(path, "此动作无需参数");
    if (EDITS.has(key)) {
      if (edit || destination || !["imeCommit", "textInput", "directSequence"].includes(spec.on))
        invalid(path, "编辑动作须由文字事件触发，且位于切换之前");
      edit = true;
    } else {
      if (destination || (key === "keep" && spec.then.length !== 1))
        invalid(path, "请选择一个输入源，或单独保持当前输入法");
      destination = true;
    }
  });
  return spec;
}
function formulaSpec(word = "mk", block = false) {
  return {
    on: "imeCommit",
    when: { and: [eq("ime", "zh"), eq("commitKey", "Enter"), eq("region", "prose"), eq("text", word)] },
    then: [block ? "insertBlockMath" : "insertInlineMath", "switchToEnglish"],
  };
}
const scopeFields = ["folders", "notes", "tags", "excludeFolders", "excludeNotes", "excludeTags"];
const emptyScope = () => Object.fromEntries(scopeFields.map((k) => [k, []]));
function group(id, name, rules = []) {
  return { id, name, enabled: true, scope: emptyScope(), rules };
}
function rule(id, name, spec, enabled = true) {
  return { id, name, enabled, spec };
}
function literalTrigger(when) {
  if (!when || typeof when !== "object") return undefined;
  if (when["==="]?.[0]?.var === "text") return when["==="][1];
  return (when.and || []).map(literalTrigger).find((v) => v !== undefined);
}
function englishPresets() {
  const entry = (id, name, word, action) =>
    rule(id, name, {
      on: "directSequence",
      when: { and: [eq("region", "prose"), eq("text", word)] },
      then: [action],
    });
  return [
    entry("english-inline", "英文行内公式", "mk", "insertSuiteInline"),
    entry("english-block", "英文块公式", "dm", "insertSuiteBlock"),
  ];
}
function defaults() {
  const scopeRule = (id, name, on, scopes, target) =>
    rule(id, name, {
      on,
      when: prefix(on === "enterScope" ? "enteredScopes" : "leftScopes", scopes),
      then: [target],
    });
  return {
    schemaVersion: 2,
    switchToEnglish: "com.apple.keylayout.ABC",
    switchToPrevious: "com.tencent.inputmethod.wetype.pinyin",
    imeSelectorPath: "/opt/homebrew/bin/macism",
    options: {
      interval: 2000,
      englishLimit: 100,
      pauseEnglish: false,
      pauseMarker: true,
      pauseVim: true,
      warnPaused: true,
      showSource: false,
    },
    tree: {
      custom: { enabled: true, groups: [] },
      builtin: {
        enabled: true,
        groups: [
          group("formula", "公式快捷输入", [
            rule("mk", "中文行内公式", formulaSpec()),
            rule("dm", "中文块公式", formulaSpec("dm", true), false),
            ...englishPresets(),
          ]),
          group("position", "按光标位置切换", [
            scopeRule("enterMath", "进入公式", "enterScope", "math", "switchToEnglish"),
            scopeRule("enterComment", "进入注释", "enterScope", "comment", "switchToChinese"),
            scopeRule("leaveMath", "离开公式", "leaveScope", "math", "switchToBody"),
            scopeRule("leaveComment", "离开注释或字符串", "leaveScope", "comment,string", "switchToEnglish"),
          ]),
          group("mixed", "中英混排", [
            rule("han", "光标紧跟汉字", {
              on: "cursorMove",
              when: { and: [eq("region", "prose"), eq("charClass", "han"), eq("intervalReady", true)] },
              then: ["switchToChinese"],
            }),
            rule("space", "汉字后手打空格", {
              on: "textInput",
              when: { and: [eq("region", "prose"), eq("hanSpace", true)] },
              then: ["switchToEnglish"],
            }),
            rule(
              "double",
              "英文后双空格",
              {
                on: "textInput",
                when: {
                  and: [
                    eq("region", "prose"),
                    eq("ime", "en"),
                    eq("latinDoubleSpace", true),
                    eq("lineHasHan", true),
                  ],
                },
                then: ["collapseSpace", "switchToChinese"],
              },
              false,
            ),
          ]),
        ],
      },
    },
  };
}
function loadSettings(data = {}) {
  const fresh = defaults();
  for (const k of ["switchToEnglish", "switchToPrevious", "imeSelectorPath"])
    if (typeof data?.[k] === "string") fresh[k] = data[k];
  Object.assign(fresh.options, data?.options);
  if (data?.tree?.custom && data?.tree?.builtin) {
    fresh.tree = JSON.parse(JSON.stringify(data.tree));
    if ((data.schemaVersion || 1) < 2) {
      const formulas = fresh.tree.builtin.groups.find((g) => g.id === "formula");
      if (formulas)
        for (const entry of englishPresets()) {
          if (!formulas.rules.some((r) => r.id === entry.id)) formulas.rules.push(entry);
        }
      if (data.options?.englishLimit !== undefined) {
        const limit = data.options.englishLimit;
        fresh.options.pauseEnglish = data.options.pauseEnglish ?? (limit >= 0 && limit !== 100);
      }
    }
  }
  return fresh;
}
function scopeAllows(scope, file) {
  const path = file.path,
    tags = file.tags || [];
  const trim = (s) => s.replace(/^\/+|\/+$/g, "");
  const folder = (s) => !trim(s) || path.startsWith(trim(s) + "/");
  const note = (s) => path === trim(s);
  const tag = (s) =>
    tags.some(
      (t) =>
        t.replace(/^#/, "") === s.replace(/^#/, "") ||
        t.replace(/^#/, "").startsWith(s.replace(/^#/, "") + "/"),
    );
  return [
    [scope.folders, scope.excludeFolders, folder],
    [scope.notes, scope.excludeNotes, note],
    [scope.tags, scope.excludeTags, tag],
  ].every(
    ([include, exclude, matches]) => !exclude.some(matches) && (!include.length || include.some(matches)),
  );
}
function pauseReason(facts, options, vim) {
  if (options.pauseMarker && facts.markers > 0) return "文件含 DISABLE_SMART_IME";
  if (
    options.pauseEnglish &&
    options.englishLimit >= 0 &&
    !facts.nonLatin &&
    facts.chars > options.englishLimit
  )
    return "纯英文笔记超过 " + options.englishLimit + " 字符";
  if (options.pauseVim && vim === "normal") return "Vim 普通模式";
  return "";
}
function canEdit(actions, ctx) {
  const block = actions.includes("insertBlockMath") || actions.includes("insertSuiteBlock");
  if (
    block &&
    (ctx.scopes.some((s) => /^(?:header|heading|table|HyperMD-table|hmd-table)/i.test(s)) ||
      /^ {0,3}#{1,6}[ \t]/.test(ctx.before))
  )
    return false;
  if (actions.includes("insertSuiteBlock")) {
    const delimiters = "., +-\n\t:;!?\\/{}[]()=~$'\"|`<>*^%#@&";
    if ((ctx.before && !delimiters.includes(ctx.before.slice(-1))) || !/^[\t ]*$/.test(ctx.after))
      return false;
  }
  if (actions.includes("insertBlockMath")) {
    if (/[\p{Script=Latin}\p{N}_]$/u.test(ctx.before) || !/^[\t ]*$/.test(ctx.after)) return false;
  }
  if (actions.includes("collapseSpace") && !(ctx.text === " " && ctx.latinDoubleSpace && ctx.ime === "en"))
    return false;
  return true;
}
const sourceFields = new WeakMap();
function sourceRequirement(spec) {
  if (!sourceFields.has(spec)) {
    const expression = JSON.stringify(spec.when);
    sourceFields.set(
      spec,
      expression.includes('"var":"source"') ? "id" : expression.includes('"var":"ime"') ? "kind" : "",
    );
  }
  return sourceFields.get(spec);
}
function decide(settings, events, file, paused, explain = false, resolveSource = false) {
  if (paused) return { reason: paused };
  const commit = events.imeCommit;
  if (
    commit &&
    (commit.ime !== "zh" || commit.commitKey !== "Enter" || commit.region !== "prose" || !commit.text)
  ) {
    return { reason: "需要在正文由中文输入法按回车提交完整文字" };
  }
  let reason = "没有匹配的规则",
    winner;
  const skipped = new Set();
  for (const branch of [settings.tree.custom, settings.tree.builtin]) {
    if (!branch.enabled) {
      if (explain) skipped.add((branch === settings.tree.custom ? "我的规则" : "预定义规则") + "已关闭");
      continue;
    }
    for (const group of branch.groups) {
      if (!group.enabled) {
        if (explain) skipped.add(group.name + "已关闭");
        continue;
      }
      if (!scopeAllows(group.scope, file)) {
        if (explain) skipped.add(group.name + " · 笔记不在适用范围");
        continue;
      }
      for (const rule of group.rules) {
        let ctx = events[rule.spec.on];
        if (!ctx) continue;
        if (rule.spec.on === "directSequence") {
          const word = literalTrigger(rule.spec.when);
          if (
            !word ||
            ctx.region !== "prose" ||
            (ctx.directLength ?? ctx.text.length) < word.length ||
            !ctx.linePrefix.endsWith(word)
          )
            continue;
          ctx = { ...ctx, text: word, before: ctx.linePrefix.slice(0, -word.length) };
        }
        if (!rule.enabled) {
          if (explain && logic.truthy(logic.apply(rule.spec.when, ctx)))
            skipped.add(group.name + " / " + rule.name + "已关闭");
          continue;
        }
        if (resolveSource) {
          const need = sourceRequirement(rule.spec);
          if (
            need === "id" ||
            (need === "kind" &&
              ["en", "zh", "unknown"].some((ime) =>
                logic.truthy(logic.apply(rule.spec.when, { ...ctx, ime })),
              ))
          )
            return { needsSource: true };
        }
        if (logic.truthy(logic.apply(rule.spec.when, ctx))) {
          if (!canEdit(rule.spec.then, ctx)) {
            reason = group.name + " / " + rule.name + " · 不符合文字或行尾边界";
            continue;
          }
          if (!explain) return { group, rule, ctx };
          if (!winner) winner = { group, rule, ctx, overridden: [] };
          else winner.overridden.push(group.name + " / " + rule.name);
        }
      }
    }
  }
  return winner || { reason: [reason, ...skipped].join("\n") };
}
function cursorEvents(ctx, typed) {
  const events = { cursorMove: ctx };
  if (typed) events.textInput = ctx;
  const { now, was } = ctx.enteredScopes;
  if (now.some((s) => !was.includes(s))) events.enterScope = ctx;
  if (was.some((s) => !now.includes(s))) events.leaveScope = ctx;
  return events;
}
const HAN = /\p{Script=Han}/u;
function context({
  linePrefix = "",
  before = linePrefix,
  after = "",
  text = "",
  region = "prose",
  previousRegion = region,
  scopes = [region],
  oldScopes = scopes,
  ime = "unknown",
  source = "",
  path = "",
  commitKey = "",
  intervalReady = true,
} = {}) {
  const leftChar = Array.from(linePrefix.slice(-2)).pop() || "";
  return {
    linePrefix,
    before,
    after,
    text,
    region,
    previousRegion,
    ime,
    source,
    path,
    commitKey,
    intervalReady,
    leftChar,
    charClass: !leftChar
      ? "empty"
      : HAN.test(leftChar)
        ? "han"
        : leftChar.charCodeAt(0) <= 255
          ? "latin1"
          : "other",
    lineHasHan: HAN.test(linePrefix),
    hanSpace: text === " " && /\p{Script=Han}$/u.test(before),
    latinDoubleSpace: text === " " && /[\x00-\xff] $/.test(before),
    scopes,
    enteredScopes: { now: scopes, was: oldScopes },
    leftScopes: { now: oldScopes, was: scopes },
  };
}
module.exports = {
  REGIONS,
  literalTrigger,
  EVENTS,
  FIELDS,
  ACTIONS,
  OPS,
  BOOL_FIELDS,
  SCOPE_FIELDS,
  EDITS,
  actionName,
  eq,
  validateRule,
  formulaSpec,
  emptyScope,
  scopeFields,
  group,
  rule,
  defaults,
  loadSettings,
  splitList,
  scopeAllows,
  pauseReason,
  decide,
  context,
  cursorEvents,
};
