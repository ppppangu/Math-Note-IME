const { Modal, Setting } = require("obsidian");
const {
  EVENTS,
  REGIONS,
  ACTIONS,
  context,
  cursorEvents,
  decide,
  pauseReason,
  actionName,
  splitList,
} = require("./rules");
const { fileContext } = require("./editor");
const { regionAt, vimMode, fileFacts } = require("./region");
const { field, pick, button } = require("./forms");
const { sourceKind } = require("./system");

class Preview extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    const note = plugin.activeNote(),
      state = note?.editor?.cm?.state,
      pos = state?.selection.main.head || 0;
    const here = state ? regionAt(state, pos) : { region: "prose", scopes: ["prose"] };
    this.sample = {
      path: note?.file?.path || "",
      on: "imeCommit",
      text: "mk",
      key: "Enter",
      before: state ? state.doc.sliceString(state.doc.lineAt(pos).from, pos) : "",
      after: state ? state.doc.sliceString(pos, state.doc.lineAt(pos).to) : "",
      region: here.region,
      scopes: here.scopes.join(","),
      previous: "prose",
      oldScopes: "prose",
      source: plugin.currentSource || plugin.settings.switchToPrevious,
      intervalReady: true,
    };
  }
  onOpen() {
    this.titleEl.setText("试规则");
    const el = this.contentEl,
      s = this.sample;
    field(el, "笔记路径", s.path, (v) => (s.path = v), "课程/数学/代数.md");
    pick(el, "事件", EVENTS, s.on, (v) => (s.on = v));
    field(el, "本次文字", s.text, (v) => (s.text = v));
    pick(el, "提交键", { Enter: "回车", Space: "空格选词", unknown: "来源不明" }, s.key, (v) => (s.key = v));
    field(el, "输入源 ID", s.source, (v) => (s.source = v));
    pick(el, "当前区域", REGIONS, s.region, (v) => {
      s.region = v;
      s.scopes = scopeInput.value = v;
    });
    const extra = el.createEl("details");
    extra.createEl("summary", { text: "光标与语法范围" });
    let scopeInput;
    new Setting(extra).setName("当前范围").addText((t) => {
      scopeInput = t.inputEl;
      t.setValue(s.scopes).onChange((v) => (s.scopes = v));
    });
    pick(extra, "原区域", REGIONS, s.previous, (v) => {
      s.previous = v;
      s.oldScopes = oldInput.value = v;
    });
    let oldInput;
    new Setting(extra).setName("原范围").addText((t) => {
      oldInput = t.inputEl;
      t.setValue(s.oldScopes).onChange((v) => (s.oldScopes = v));
    });
    field(extra, "手势左侧", s.before, (v) => (s.before = v));
    field(extra, "光标右侧", s.after, (v) => (s.after = v));
    new Setting(extra)
      .setName("已到字符检测间隔")
      .addToggle((t) => t.setValue(s.intervalReady).onChange((v) => (s.intervalReady = v)));
    button(el, "试规则", () => this.run()).addClass("mod-cta");
    this.output = el.createEl("pre", { cls: "ime-result", attr: { "aria-live": "polite" } });
    button(el, "关闭", () => this.close());
    this.run();
  }
  async run() {
    const revision = (this.revision = (this.revision || 0) + 1);
    const s = { ...this.sample },
      { app, plugin } = this,
      note = plugin.activeNote();
    const file = app.vault.getAbstractFileByPath(s.path);
    const known = file?.extension === "md";
    const fileInfo = known ? fileContext(app, file) : { path: s.path, tags: [] };
    let facts,
      vim = "off";
    if (note?.file === file && note?.editor?.cm) {
      const view = note.editor.cm;
      facts = view.state.field(fileFacts);
      vim = vimMode(view, app.vault.getConfig("vimMode"));
    } else {
      const text = known ? await app.vault.cachedRead(file) : "";
      facts = {
        chars: text.replace(/[\r\n]/g, "").length,
        nonLatin: /[^\x00-\xff]/.test(text),
        markers: +text.includes("DISABLE_SMART_IME"),
      };
      if (app.vault.getConfig("vimMode")) vim = "unknown";
    }
    const typed = ["textInput", "imeCommit", "directSequence"].includes(s.on);
    const ctx = context({
      ...s,
      linePrefix: s.before + (typed ? s.text : ""),
      text: typed ? s.text : "",
      commitKey: s.key,
      ime: sourceKind(s.source, plugin.settings),
      previousRegion: s.previous,
      scopes: splitList(s.scopes),
      oldScopes: splitList(s.oldScopes),
    });
    const events = s.on === "imeCommit" ? { imeCommit: ctx } : cursorEvents(ctx, s.on === "textInput");
    if (s.on === "directSequence") events.directSequence = ctx;
    const found = decide(
      plugin.settings,
      events,
      fileInfo,
      pauseReason(facts, plugin.settings.options, vim),
      true,
    );
    const lines = [s.path || "未指定笔记", EVENTS[s.on] + " · " + s.region];
    if (found.rule)
      lines.push(
        found.group.name + " / " + found.rule.name,
        found.rule.spec.then
          .map((action) => (typeof action === "string" ? ACTIONS[action] : JSON.stringify(action)))
          .join(" → "),
      );
    else lines.push("跳过 · " + found.reason);
    if (found.overridden?.length) lines.push("较低优先级 · " + found.overridden.join("、"));
    if (!known) lines.push("模拟路径，按空笔记和无标签判断。");
    if (vim === "unknown") lines.push("此笔记的 Vim 模式未知。");
    if (this.revision === revision) this.output.setText(lines.join("\n"));
  }
}
module.exports = { Preview };
