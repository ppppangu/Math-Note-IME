const { Plugin, Notice, MarkdownView } = require("obsidian");
const { loadSettings, REGIONS } = require("./rules");
const { InputSources, sourceKind } = require("./system");
const { editorExtension } = require("./editor");
const { regionAt } = require("./region");
const { RuleSettings } = require("./settings");

module.exports = class AdaptiveIME extends Plugin {
  async onload() {
    const stored = await this.loadData();
    this.settings = loadSettings(stored);
    this.saves = Promise.resolve();
    this.sessions = new Map();
    this.notices = new Map();
    this.sources = new InputSources(
      this.settings,
      (msg) => this.toolError(msg),
      (source) => this.showSource(source),
    );
    this.status = this.addStatusBarItem();
    this.showSource("");
    this.registerEditorExtension(editorExtension(this));
    this.addSettingTab(new RuleSettings(this.app, this));
    this.addCommand({
      id: "toggle-ime",
      name: "切换中英文",
      editorCallback: (editor) => {
        const session = this.sessions.get(editor.cm);
        if (!session?.active()) return;
        const epoch = session.epoch,
          valid = () => session.active() && epoch === session.epoch;
        this.sources
          .read()
          .then((source) => {
            if (valid())
              this.sources.request(
                session,
                sourceKind(source, this.settings) === "en"
                  ? this.settings.switchToPrevious
                  : this.settings.switchToEnglish,
                valid,
                source,
              );
          })
          .catch((error) => {
            if (valid()) this.toolError(error.message);
          });
      },
    });
    this.addCommand({
      id: "inspect-region",
      name: "查看光标处区域",
      editorCallback: (editor) => {
        const { state } = editor.cm;
        const { region, scopes } = regionAt(state, state.selection.main.head);
        new Notice(
          REGIONS[region] +
            " · " +
            scopes.join(", ") +
            (region === "code" ? "\n此处未识别出更细的注释或字符串范围" : ""),
          6500,
        );
      },
    });
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        for (const [view, session] of this.sessions) if (leaf?.view?.editor?.cm !== view) session.clear();
      }),
    );
    if (!stored?.tree || stored.schemaVersion !== this.settings.schemaVersion) await this.save();
  }
  onunload() {
    this.sources?.cancel();
  }
  save() {
    this.sources.cancel();
    const snapshot = JSON.parse(JSON.stringify(this.settings));
    this.saves = this.saves.catch(() => {}).then(() => this.saveData(snapshot));
    this.showSource(this.currentSource || "");
    return this.saves;
  }
  activeNote() {
    return this.app.workspace.getActiveViewOfType(MarkdownView);
  }
  showSource(source) {
    this.currentSource = source;
    if (!this.status) return;
    this.status.style.display = this.settings.options.showSource ? "" : "none";
    const kind = sourceKind(source, this.settings);
    this.status.setText({ en: "英", zh: "中" }[kind] || source || "输入源未知");
    this.status.title = source;
  }
  refreshSource(session) {
    const epoch = session.epoch;
    this.sources
      .read()
      .then((source) => {
        if (epoch === session.epoch && session.active()) this.sources.remember(source);
      })
      .catch((error) => {
        if (session.active()) this.toolError(error.message);
      });
  }
  pauseNotice(path, reason) {
    if (!this.settings.options.warnPaused) return;
    if (!this.notices.has(path)) this.notices.set(path, new Set());
    if (this.notices.get(path).has(reason)) return;
    this.notices.get(path).add(reason);
    new Notice(path + " · 输入法规则已暂停\n" + reason);
  }
  toolError(message) {
    if (this.lastError !== message || Date.now() - this.lastErrorTime > 10000) {
      new Notice("输入法工具调用失败\n" + message);
      this.lastError = message;
      this.lastErrorTime = Date.now();
    }
  }
};
