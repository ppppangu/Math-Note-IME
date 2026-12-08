const { PluginSettingTab, Setting, ToggleComponent, Modal } = require("obsidian");
const { group, actionName, ACTIONS, literalTrigger } = require("./rules");
const { uid, clone, field, icon, button, scopeLabel, GroupModal, RuleModal } = require("./forms");
const { Preview } = require("./preview");

function move(list, index, by) {
  const next = index + by;
  if (next >= 0 && next < list.length) list.splice(next, 0, list.splice(index, 1)[0]);
}
class ConfirmDelete extends Modal {
  constructor(app, item, done) {
    super(app);
    this.item = item;
    this.done = done;
  }
  onOpen() {
    this.titleEl.setText("删除「" + this.item.name + "」？");
    if (this.item.rules?.length)
      this.contentEl.createEl("p", { text: "组内的 " + this.item.rules.length + " 条规则也会删除。" });
    button(this.contentEl, "取消", () => this.close());
    button(this.contentEl, "删除", () => {
      this.done();
      this.close();
    }).addClass("mod-warning");
  }
}
class RuleSettings extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.expanded = new Set(["custom", "builtin", "formula"]);
  }
  save(redraw = true) {
    this.plugin.save().catch((error) => this.plugin.toolError(error.message));
    if (redraw) this.drawTree();
  }
  display() {
    const el = this.containerEl,
      s = this.plugin.settings;
    el.empty();
    el.addClass("ime-settings");
    for (const [key, label] of [
      ["switchToEnglish", "英文输入法"],
      ["switchToPrevious", "正文输入法"],
      ["imeSelectorPath", "输入法切换工具路径"],
    ]) {
      field(el, label, s[key], (value) => {
        s[key] = value.trim();
        this.save(false);
      });
    }
    const header = el.createDiv({ cls: "ime-heading" });
    header.createEl("h2", { text: "规则" });
    button(header, "＋ 自定义规则", () => this.editRule()).addClass("mod-cta");
    this.treeEl = el.createDiv();
    this.drawTree();
    const bar = el.createDiv({ cls: "ime-controls" });
    button(bar, "试规则", () => new Preview(this.app, this.plugin).open());
    button(bar, "新建组", () => this.editGroup());
    this.more = el.createEl("details", { cls: "ime-options" });
    this.more.createEl("summary", { text: "更多选项" });
    this.drawOptions();
  }
  drawTree() {
    const root = this.treeEl;
    root.empty();
    for (const [key, name] of [
      ["custom", "我的规则"],
      ["builtin", "预定义规则"],
    ]) {
      const branch = this.plugin.settings.tree[key];
      if (key === "custom" && !branch.groups.length) continue;
      const section = root.createDiv({ cls: "ime-section" });
      const row = section.createDiv({ cls: "ime-tree-row" });
      this.fold(row, key, name);
      row.createEl("strong", { text: name });
      this.toggle(row, branch, name);
      if (!this.expanded.has(key)) continue;
      branch.groups.forEach((g, i) => {
        const wrap = section.createDiv({ cls: "ime-group" });
        const r = wrap.createDiv({ cls: "ime-tree-row" });
        this.fold(r, g.id, g.name);
        const title = r.createDiv({ cls: "ime-title" });
        title.createSpan({ text: g.name });
        title.createEl("small", {
          text:
            scopeLabel(g.scope) +
            " · 已选 " +
            g.rules.filter((rule) => rule.enabled).length +
            "/" +
            g.rules.length,
        });
        this.order(r, branch.groups, i);
        icon(r, "pencil", "编辑组", () => this.editGroup(g));
        icon(r, "copy", "复制组到我的规则", () => {
          const copy = clone(g);
          copy.id = uid();
          copy.name += " 副本";
          copy.rules.forEach((rule) => (rule.id = uid()));
          this.plugin.settings.tree.custom.groups.unshift(copy);
          this.expanded.add("custom");
          this.save();
        });
        if (key === "custom") {
          icon(r, "plus", "添加规则", () => this.editRule(undefined, g, key));
          this.del(r, g, branch.groups);
        }
        this.toggle(r, g, g.name);
        if (!this.expanded.has(g.id)) return;
        g.rules.forEach((rule, j) => {
          const rr = wrap.createDiv({ cls: "ime-tree-row ime-rule" });
          const label = rr.createDiv({ cls: "ime-title" });
          label.createSpan({ text: rule.name });
          const word = literalTrigger(rule.spec.when);
          label.createEl("small", {
            text:
              (word == null ? "" : word + (rule.spec.on === "imeCommit" ? " + 回车" : "") + " → ") +
              rule.spec.then.map((a) => ACTIONS[actionName(a)]).join(" → "),
          });
          this.order(rr, g.rules, j);
          icon(rr, "pencil", "编辑规则", () => this.editRule(rule, g, key));
          icon(rr, "copy", "复制规则", () => {
            const copy = clone(rule);
            copy.id = uid();
            copy.name += " 副本";
            if (key === "custom") g.rules.splice(j + 1, 0, copy);
            else {
              const dest = this.destination("");
              dest.rules.push(copy);
              this.expanded.add(dest.id);
              this.expanded.add("custom");
            }
            this.save();
          });
          if (key === "custom") this.del(rr, rule, g.rules);
          this.toggle(rr, rule, rule.name);
        });
      });
    }
  }
  fold(row, key, name) {
    const open = this.expanded.has(key);
    const b = icon(row, open ? "chevron-down" : "chevron-right", (open ? "折叠" : "展开") + name, () => {
      if (open) this.expanded.delete(key);
      else this.expanded.add(key);
      this.drawTree();
    });
    b.setAttribute("aria-expanded", String(open));
  }
  toggle(row, obj, name) {
    const t = new ToggleComponent(row)
      .setValue(obj.enabled)
      .setTooltip(name)
      .onChange((v) => {
        obj.enabled = v;
        this.save();
      });
    t.toggleEl.setAttribute("aria-label", name);
  }
  order(row, list, index) {
    for (const [by, name, title] of [
      [-1, "arrow-up", "上移"],
      [1, "arrow-down", "下移"],
    ]) {
      icon(
        row,
        name,
        title,
        () => {
          move(list, index, by);
          this.save();
        },
        index + by < 0 || index + by >= list.length,
      );
    }
  }
  del(row, item, list) {
    icon(row, "trash-2", "删除", () =>
      new ConfirmDelete(this.app, item, () => {
        list.splice(list.indexOf(item), 1);
        this.save();
      }).open(),
    );
  }
  editGroup(g) {
    new GroupModal(this.app, g, (draft) => {
      if (g) {
        if (g.id === "ungrouped" && draft.name !== "未分组") g.id = uid();
        g.name = draft.name;
        g.scope = draft.scope;
      } else {
        this.plugin.settings.tree.custom.groups.unshift(draft);
        this.expanded.add("custom");
      }
      this.save();
    }).open();
  }
  destination(id, fresh) {
    const groups = this.plugin.settings.tree.custom.groups;
    if (id === "@new") {
      groups.unshift(fresh);
      return fresh;
    }
    let g = groups.find((x) => x.id === (id || "ungrouped"));
    if (!g) {
      g = group("ungrouped", "未分组");
      groups.push(g);
    }
    return g;
  }
  editRule(existing, owner, branch = "custom") {
    new RuleModal(this.app, this.plugin, existing, owner, branch, (draft, destination, fresh) => {
      const g = branch === "builtin" ? owner : this.destination(destination, fresh);
      if (existing && owner === g) g.rules.splice(g.rules.indexOf(existing), 1, draft);
      else {
        if (existing) owner.rules.splice(owner.rules.indexOf(existing), 1);
        g.rules.push(draft);
      }
      this.expanded.add(branch);
      this.expanded.add(g.id);
      this.save();
    }).open();
  }
  drawOptions() {
    const options = this.plugin.settings.options,
      el = this.more;
    for (const [k, label, min] of [
      ["interval", "字符检测间隔（毫秒）", 0],
      ["englishLimit", "纯英文暂停阈值（-1 关闭）", -1],
    ]) {
      new Setting(el).setName(label).addText((t) => {
        t.inputEl.type = "number";
        t.inputEl.min = String(min);
        t.inputEl.step = "1";
        t.setValue(String(options[k])).onChange((v) => {
          if (v.trim() && Number.isSafeInteger(Number(v)) && Number(v) >= min) {
            options[k] = Number(v);
            this.save(false);
          }
        });
      });
    }
    for (const [k, label] of [
      ["pauseEnglish", "纯英文笔记超过阈值时暂停"],
      ["pauseMarker", "文件含 DISABLE_SMART_IME 时暂停"],
      ["pauseVim", "Vim 普通模式暂停"],
      ["warnPaused", "显示暂停提示"],
      ["showSource", "显示输入源提示"],
    ]) {
      new Setting(el).setName(label).addToggle((t) =>
        t.setValue(options[k]).onChange((v) => {
          options[k] = v;
          this.save(false);
        }),
      );
    }
    const scopes = el.createEl("details");
    scopes.createEl("summary", { text: "语法范围前缀" });
    for (const [branch, category] of Object.entries(this.plugin.settings.tree)) {
      for (const g of category.groups)
        for (const rule of g.rules) {
          if (["enterScope", "leaveScope"].includes(rule.spec.on)) {
            new Setting(scopes)
              .setName(rule.name)
              .setDesc(g.name)
              .addButton((b) => b.setButtonText("编辑范围").onClick(() => this.editRule(rule, g, branch)));
          }
        }
    }
  }
}
module.exports = { RuleSettings };
