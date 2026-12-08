const { Modal, Setting, setIcon } = require("obsidian");
const {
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
  scopeFields,
  splitList,
  group,
  emptyScope,
  formulaSpec,
  rule,
} = require("./rules");

const clone = (x) => JSON.parse(JSON.stringify(x));
const uid = () => crypto.randomUUID();
function option(select, value, label) {
  select.createEl("option", { value, text: label });
}
function select(parent, values, value, label, change) {
  const control = parent.createEl("select", { attr: { "aria-label": label } });
  for (const [v, text] of Object.entries(values)) option(control, v, text);
  control.value = value;
  control.onchange = () => change(control.value);
  return control;
}
function field(parent, label, value, change, placeholder = "") {
  return new Setting(parent)
    .setName(label)
    .addText((t) => t.setValue(value).setPlaceholder(placeholder).onChange(change));
}
function pick(parent, label, values, value, change) {
  return new Setting(parent)
    .setName(label)
    .addDropdown((d) => d.addOptions(values).setValue(value).onChange(change));
}
function icon(parent, name, label, click, disabled = false) {
  const b = parent.createEl("button", {
    cls: "clickable-icon",
    attr: { type: "button", "aria-label": label, title: label },
  });
  setIcon(b, name);
  b.disabled = disabled;
  b.onclick = click;
  return b;
}
function button(parent, label, click) {
  const b = parent.createEl("button", { text: label, attr: { type: "button" } });
  b.onclick = click;
  return b;
}
const scopeNames = {
  folders: "文件夹",
  notes: "笔记",
  tags: "标签",
  excludeFolders: "排除文件夹",
  excludeNotes: "排除笔记",
  excludeTags: "排除标签",
};
function scopeForm(parent, scope) {
  const details = parent.createEl("details");
  details.createEl("summary", { text: "适用范围 · " + scopeLabel(scope) });
  details.createEl("p", {
    cls: "setting-item-description",
    text: "每行或每个逗号分隔一项。文件夹含子目录。同类任选，不同类须同时满足，排除项优先。",
  });
  for (const key of scopeFields)
    field(
      details,
      scopeNames[key],
      scope[key].join(", "),
      (text) => {
        scope[key] = splitList(text);
        details.querySelector("summary").textContent = "适用范围 · " + scopeLabel(scope);
      },
      { folders: "课程/数学/", notes: "课程/数学/代数.md", tags: "#数学" }[key] || "",
    );
  return details;
}
function scopeLabel(scope) {
  const parts = scopeFields
    .filter((k) => scope[k].length)
    .map((k) => scopeNames[k] + " " + scope[k].join("、"));
  return parts.join(" · ") || "全部笔记";
}
class GroupModal extends Modal {
  constructor(app, existing, done) {
    super(app);
    this.draft = existing ? clone(existing) : group(uid(), "");
    this.done = done;
  }
  onOpen() {
    this.titleEl.setText("规则组");
    field(this.contentEl, "组名", this.draft.name, (v) => (this.draft.name = v));
    scopeForm(this.contentEl, this.draft).open = true;
    const error = this.contentEl.createEl("p", { cls: "ime-error" });
    button(this.contentEl, "取消", () => this.close());
    button(this.contentEl, "保存组", () => {
      if (!this.draft.name.trim()) {
        error.setText("请填写组名");
        return;
      }
      this.draft.name = this.draft.name.trim();
      this.done(this.draft);
      this.close();
    }).addClass("mod-cta");
  }
}
function conditionType(expr) {
  if (typeof expr === "boolean") return expr ? "true" : "false";
  const key = Object.keys(expr)[0];
  return ["and", "or", "!"].includes(key) ? key : "field";
}
function newCondition(type) {
  if (type === "true" || type === "false") return type === "true";
  if (type === "field") return eq("text", "");
  return { [type]: [eq("text", "")] };
}
function conditionEditor(parent, expr, replace, draw, remove) {
  const box = parent.createDiv({ cls: "ime-condition" }),
    row = box.createDiv({ cls: "ime-controls" });
  const type = conditionType(expr);
  select(
    row,
    { field: "字段", and: "全部满足", or: "任一满足", "!": "取反", true: "总是", false: "从不" },
    type,
    "条件类型",
    (selected) => {
      replace(newCondition(selected));
      draw();
    },
  );
  if (type === "field") {
    const op = Object.keys(expr)[0],
      [v, value] = expr[op],
      name = v.var;
    const operations = SCOPE_FIELDS.has(name)
      ? { scopePrefix: OPS.scopePrefix }
      : Object.fromEntries(
          Object.entries(OPS).filter(
            ([k]) => k !== "scopePrefix" && (!BOOL_FIELDS.has(name) || ["===", "!=="].includes(k)),
          ),
        );
    select(row, FIELDS, name, "条件字段", (f) => {
      const key = SCOPE_FIELDS.has(f) ? "scopePrefix" : "===";
      replace({ [key]: [{ var: f }, BOOL_FIELDS.has(f) ? true : ""] });
      draw();
    });
    select(row, operations, op, "比较方式", (key) => {
      replace({ [key]: [v, value] });
      draw();
    });
    if (BOOL_FIELDS.has(name))
      select(row, { true: "是", false: "否" }, String(value), "比较值", (s) =>
        replace({ [op]: [v, s === "true"] }),
      );
    else {
      const input = row.createEl("input", {
        attr: { type: "text", "aria-label": name === "text" ? "完整触发词" : "比较值" },
      });
      input.value = value;
      input.oninput = () => replace({ [op]: [v, input.value] });
    }
  }
  if (remove)
    icon(row, "x", "删除条件", () => {
      remove();
      draw();
    });
  if (["and", "or", "!"].includes(type)) {
    const children = expr[type];
    children.forEach((child, i) =>
      conditionEditor(
        box,
        child,
        (value) => (children[i] = value),
        draw,
        type === "!"
          ? null
          : () => {
              children.splice(i, 1);
              if (!children.length) replace(true);
            },
      ),
    );
    if (type !== "!")
      button(box, "＋ 条件", () => {
        children.push(eq("text", ""));
        draw();
      });
  }
}
class RuleModal extends Modal {
  constructor(app, plugin, existing, owner, branch, done) {
    super(app);
    this.plugin = plugin;
    this.existing = existing;
    this.done = done;
    this.owner = owner;
    this.branch = branch;
    this.draft = existing ? clone(existing) : rule(uid(), "", formulaSpec("blk", true));
    this.destination = owner?.id || "";
    this.newGroup = group(uid(), "");
  }
  onOpen() {
    this.modalEl.addClass("ime-rule-modal");
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    this.titleEl.setText(this.existing ? "编辑规则" : "自定义规则");
    field(el, "规则名", this.draft.name, (value) => (this.draft.name = value), "课程块公式");
    const spec = this.draft.spec;
    if (this.advanced) {
      const textarea = el.createEl("textarea", {
        cls: "ime-json",
        attr: { "aria-label": "规则 JSON", spellcheck: "false" },
      });
      textarea.value = this.raw;
      textarea.oninput = () => (this.raw = textarea.value);
    } else {
      pick(el, "当什么发生", EVENTS, spec.on, (value) => {
        spec.on = value;
      });
      const head = el.createDiv({ cls: "ime-controls" });
      head.createEl("strong", { text: "满足哪些条件" });
      button(head, "组合条件", () => {
        spec.when = { and: [spec.when, eq("region", "prose")] };
        this.draw();
      });
      conditionEditor(
        el,
        spec.when,
        (value) => (spec.when = value),
        () => this.draw(),
      );
      this.actions(el, spec);
    }
    const error = el.createDiv({ cls: "ime-error", attr: { role: "alert" } });
    const parse = () => {
      try {
        const next = this.advanced ? JSON.parse(this.raw) : spec;
        validateRule(next);
        this.draft.spec = next;
        return true;
      } catch (e) {
        error.setText((this.advanced && e instanceof SyntaxError ? "JSON · " : "") + e.message);
        return false;
      }
    };
    button(el, this.advanced ? "返回表单" : "编辑规则文本", () => {
      if (this.advanced && !parse()) return;
      this.advanced = !this.advanced;
      this.raw = JSON.stringify(this.draft.spec, null, 2);
      this.draw();
    });
    if (this.branch !== "builtin") {
      const groups = this.plugin.settings.tree.custom.groups;
      const options = { "": "未分组" };
      for (const g of groups) if (g.id !== "ungrouped") options[g.id] = g.name;
      options["@new"] = "＋ 新建组";
      pick(
        el,
        "保存到「我的规则」",
        options,
        this.destination === "ungrouped" ? "" : this.destination,
        (id) => {
          this.destination = id;
          this.draw();
        },
      );
      if (this.destination === "@new") {
        field(el, "新组名称", this.newGroup.name, (value) => (this.newGroup.name = value), "数学课");
        scopeForm(el, this.newGroup.scope).open = true;
      } else {
        const target = groups.find((g) => g.id === (this.destination || "ungrouped"));
        el.createEl("p", {
          cls: "setting-item-description",
          text: "适用范围 · " + scopeLabel(target?.scope || emptyScope()),
        });
      }
    }
    button(el, "取消", () => this.close());
    button(el, "保存规则", () => {
      if (!parse()) return;
      if (this.destination === "@new" && !this.newGroup.name.trim()) {
        error.setText("请填写新组名称");
        return;
      }
      this.draft.name = this.draft.name.trim() || ACTIONS[actionName(this.draft.spec.then[0])];
      this.done(this.draft, this.destination, this.newGroup);
      this.close();
    }).addClass("mod-cta");
  }
  actions(el, spec) {
    const edit = spec.then.find((a) => EDITS.has(actionName(a))),
      target = spec.then.find((a) => !EDITS.has(actionName(a)));
    const build = (a, b) => {
      spec.then = [a, b].filter(Boolean);
      this.draw();
    };
    const edits = { "": "保留文字" },
      targets = { "": "仅编辑文字" };
    for (const [key, name] of Object.entries(ACTIONS)) (EDITS.has(key) ? edits : targets)[key] = name;
    pick(el, "做什么", edits, edit ? actionName(edit) : "", (key) =>
      build(
        key === "insertText" ? { insertText: { text: "", cursor: 0 } } : key,
        key && target === "keep" ? null : target,
      ),
    );
    if (edit?.insertText) {
      new Setting(el)
        .setName("插入文字")
        .addTextArea((t) => t.setValue(edit.insertText.text).onChange((v) => (edit.insertText.text = v)));
      field(
        el,
        "光标偏移（从 0 起）",
        String(edit.insertText.cursor),
        (v) => (edit.insertText.cursor = Number(v)),
      );
    }
    pick(el, "输入法动作", targets, target ? actionName(target) : "", (key) =>
      build(key === "keep" ? null : edit, key === "switchToSource" ? { switchToSource: "" } : key),
    );
    if (target && typeof target === "object")
      field(el, "输入源 ID", target.switchToSource, (v) => (target.switchToSource = v));
  }
}
module.exports = { clone, uid, field, pick, icon, button, scopeLabel, GroupModal, RuleModal };
