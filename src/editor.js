const { editorInfoField, getAllTags } = require("obsidian");
const { ViewPlugin, EditorView, runScopeHandlers } = require("@codemirror/view");
const { Annotation, Transaction } = require("@codemirror/state");
const { syntaxTree } = require("@codemirror/language");
const { isolateHistory } = require("@codemirror/commands");
const { editFor } = require("./edit");
const { Composition } = require("./composition");
const { context, cursorEvents, scopeAllows, decide, pauseReason, actionName, EDITS } = require("./rules");
const { sourceKind } = require("./system");
const { formulaTab } = require("./tab");
const { fileFacts, regionAt, mathBoundsAt, vimMode } = require("./region");

const ownEdit = Annotation.define();
const mathEdits = new Set(["insertInlineMath", "insertBlockMath", "insertSuiteInline", "insertSuiteBlock"]);
const single = (state) => state.selection.ranges.length === 1 && state.selection.main.empty;
const prose = { region: "prose", scopes: ["prose"] };
function fileContext(app, file) {
  const cache = app.metadataCache.getFileCache(file);
  return { path: file.path, tags: cache ? getAllTags(cache) || [] : [] };
}
class EditorSession {
  constructor(view, plugin) {
    this.view = view;
    this.plugin = plugin;
    this.epoch = 0;
    this.lastCheck = -Infinity;
    this.location = prose;
    this.listeners = [];
    this.file = this.currentFile();
    for (const name of [
      "keydown",
      "keyup",
      "compositionstart",
      "compositionupdate",
      "compositionend",
      "beforeinput",
      "input",
      "paste",
      "cut",
      "drop",
      "pointerdown",
      "focus",
      "blur",
    ]) {
      // Obsidian can re-emit compositionend as an untrusted DOM event. The
      // Enter, native input data and exact CM write must still agree.
      const fn = (e) => {
        if (e.isTrusted || e.type === "compositionend") this.event(e);
      };
      view.contentDOM.addEventListener(name, fn, true);
      this.listeners.push([name, fn]);
    }
    plugin.sessions.set(view, this);
    if (view.hasFocus) this.focused();
  }
  currentFile() {
    const info = editorInfoField && this.view.state.field(editorInfoField, false);
    const active = this.plugin.app.workspace.activeEditor || this.plugin.activeNote();
    return info?.file || (active?.editor?.cm === this.view ? active.file : null);
  }
  active() {
    const workspace = this.plugin.app.workspace;
    return (
      this.view.hasFocus &&
      !this.view.state.readOnly &&
      this.file?.extension?.toLowerCase() === "md" &&
      this.file === this.currentFile() &&
      (workspace.activeEditor || this.plugin.activeNote())?.editor?.cm === this.view &&
      single(this.view.state)
    );
  }
  clear(allowFinishingSwitch = false) {
    this.epoch++;
    this.directRun = this.tabstop = null;
    this.endHandoff();
    this.composition = this.typed = this.claimed = this.lastSpace = this.period = null;
    this.preediting = false;
    this.plugin.sources.cancel(this, allowFinishingSwitch);
  }
  destroy() {
    this.clear();
    for (const [name, fn] of this.listeners) this.view.contentDOM.removeEventListener(name, fn, true);
    this.plugin.sessions.delete(this.view);
  }
  paused() {
    const { app, settings } = this.plugin;
    const mode = vimMode(this.view, app.vault.getConfig("vimMode"));
    const reason = pauseReason(this.view.state.field(fileFacts), settings.options, mode);
    if (reason) this.plugin.pauseNotice(this.file.path, reason);
    return reason;
  }
  focused() {
    this.clear();
    this.file = this.currentFile();
    this.location = prose;
    const epoch = this.epoch;
    queueMicrotask(() => {
      if (epoch !== this.epoch || !this.active()) return;
      this.cursorChange();
      if (this.plugin.settings.options.showSource) this.plugin.refreshSource(this);
    });
  }
  event(e) {
    if (e.type === "focus") return this.focused();
    if (e.type === "blur") return this.clear(true);
    if (!this.active()) {
      this.clear(!this.view.hasFocus);
      return;
    }
    switch (e.type) {
      case "compositionstart":
        return this.start();
      case "compositionupdate":
        return; // Preedit data may contain IME separators, e.g. Apple's "m k".
      case "compositionend": {
        if (!this.preediting && !this.composition) return;
        this.preediting = false;
        if (!this.composition?.end(e.data)) {
          this.composition = null;
          queueMicrotask(() => {
            if (this.active() && !this.preediting) this.cursorChange();
          });
        } else this.finishSoon();
        return;
      }
      case "keydown": {
        if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey && this.leaveSnippet(e)) return;
        if (this.handoff && this.writeDuringSwitch(e)) return;
        if (e.key !== " " || e.ctrlKey || e.altKey || e.metaKey) this.lastSpace = null;
        const period = this.period;
        this.period = null;
        if (
          period?.confirmed &&
          e.key === " " &&
          !e.isComposing &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          this.view.state.doc === period.doc &&
          this.view.state.selection.main.head === period.head
        ) {
          this.period = { ...period, secondDown: true };
          return;
        }
        this.typed = this.claimed = null;
        if (this.composition && !this.composition.key(e)) this.composition = null;
        if (
          !this.preediting &&
          !e.isComposing &&
          e.keyCode !== 229 &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          [...e.key].length === 1
        ) {
          this.typed = { from: this.view.state.selection.main.head, text: e.key, physical: true };
        }
        return;
      }
      case "keyup": {
        if (this.period?.secondDown && e.key === " ") {
          const period = this.period;
          this.period = null;
          if (this.view.state.doc === period.doc && this.view.state.selection.main.head === period.head)
            this.systemDoubleSpace(period.head);
        }
        if (e.key === "Enter" || e.code === "NumpadEnter" || e.code === "Enter") this.claimed = null;
        this.typed = null;
        return;
      }
      case "beforeinput":
      case "input": {
        if (e.type === "beforeinput" && this.handoff) this.endHandoff();
        if (
          this.claimed &&
          e.type === "beforeinput" &&
          ["insertParagraph", "insertLineBreak"].includes(e.inputType) &&
          this.view.state.doc === this.claimed.doc &&
          this.view.state.selection.main.head === this.claimed.head &&
          e.cancelable
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.claimed = null;
          return;
        }
        if (
          e.type === "beforeinput" &&
          ["insertText", "insertReplacementText"].includes(e.inputType) &&
          e.data === ". " &&
          !e.isComposing &&
          this.lastSpace?.doc === this.view.state.doc &&
          this.lastSpace.head === this.view.state.selection.main.head
        ) {
          this.period = {
            ...this.lastSpace,
            secondDown:
              !!this.typed?.physical && this.typed.text === " " && this.typed.from === this.lastSpace.head,
          };
        }
        if (this.composition) {
          if (!this.composition.observeInput(e.inputType, e.data)) this.composition = null;
        } else if (
          e.type === "beforeinput" &&
          !e.isComposing &&
          !this.preediting &&
          e.inputType === "insertText" &&
          e.data
        ) {
          const from = this.view.state.selection.main.head;
          const physical = !!this.typed?.physical && this.typed.from === from && this.typed.text === e.data;
          this.typed = { from, text: e.data, physical };
        } else if (e.type === "beforeinput") this.typed = null;
        return;
      }
      default:
        this.clear();
    }
  }
  leaveSnippet(e) {
    const { view, plugin } = this;
    if (this.preediting || view.composing || e.isComposing || this.paused()) return false;
    const state = view.state,
      head = state.selection.main.head;
    const file = fileContext(plugin.app, this.file),
      tree = plugin.settings.tree;
    const navigationGroup = (g) =>
      g.enabled &&
      scopeAllows(g.scope, file) &&
      g.rules.some((r) => r.enabled && r.spec.then.some((action) => mathEdits.has(action)));
    const enabled = [tree.custom, tree.builtin].some((b) => b.enabled && b.groups.some(navigationGroup));
    if (!enabled) return false;
    const bounds = this.tabstop || mathBoundsAt(state, head);
    if (!bounds) return false;
    const suite = plugin.app.plugins?.plugins?.["obsidian-latex-suite"];
    if (suite) {
      // Invoke the same ordered CM scope as Suite: snippets and placeholders
      // run before bracket navigation. Preserve its custom bindings.
      if (runScopeHandlers(view, e, "latex-suite") || view.state !== state) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }
      if (e.shiftKey || !suite.settings.taboutEnabled || suite.settings.taboutTrigger !== "Tab") return false;
    }
    const tr = formulaTab(state.doc, bounds, head, e.shiftKey);
    if (!tr) return false;
    e.preventDefault();
    e.stopImmediatePropagation();
    this.endHandoff();
    view.dispatch({ ...tr, userEvent: "select" });
    return true;
  }
  start() {
    this.endHandoff();
    this.composition = this.typed = this.claimed = this.lastSpace = this.period = null;
    this.directRun = null;
    this.preediting = true;
    if (this.paused()) return;
    const settings = this.plugin.settings;
    if (
      ![settings.tree.custom, settings.tree.builtin].some(
        (b) =>
          b.enabled &&
          b.groups.some((g) => g.enabled && g.rules.some((r) => r.enabled && r.spec.on === "imeCommit")),
      )
    )
      return;
    const { state } = this.view,
      pos = state.selection.main.head;
    const location = regionAt(state, pos);
    if (location.region !== "prose") return;
    this.plugin.sources.cancel(this);
    const line = state.doc.lineAt(pos);
    const session = (this.composition = new Composition(pos, {
      location,
      before: state.doc.sliceString(line.from, pos),
      after: state.doc.sliceString(pos, line.to),
    }));
    this.plugin.sources
      .read()
      .then((source) => {
        if (this.composition !== session || !this.active()) return;
        session.source = source;
        this.plugin.sources.remember(source);
        if (session.ended) this.finishSoon();
      })
      .catch((error) => {
        if (this.composition === session && this.active()) {
          this.composition = null;
          this.plugin.toolError(error.message);
        }
      });
  }
  finishSoon() {
    const session = this.composition;
    queueMicrotask(() => {
      if (!session || this.composition !== session || !session.source || !session.ended || !this.active())
        return;
      const { state } = this.view,
        span = session.result(state.doc, state.selection.main.head);
      if (!span) return;
      this.composition = null;
      if (this.paused() || sourceKind(session.source, this.plugin.settings) !== "zh") return;
      const { location, before, after } = session.environment;
      const ctx = context({
        before,
        after,
        linePrefix: before + span.text,
        text: span.text,
        commitKey: "Enter",
        ...location,
        source: session.source,
        ime: "zh",
        path: this.file.path,
      });
      this.evaluate({ imeCommit: ctx }, span, session.source);
    });
  }
  update(update) {
    const previousFile = this.file;
    this.file = this.currentFile();
    if (!this.active()) {
      this.clear(!this.view.hasFocus);
      return;
    }
    if (previousFile !== this.file) {
      this.focused();
      return;
    }
    if (!update.docChanged && !update.selectionSet) {
      if (
        !this.preediting &&
        !this.composition &&
        syntaxTree(update.startState) !== syntaxTree(update.state)
      ) {
        const next = regionAt(update.state, update.state.selection.main.head);
        if (
          next.scopes.length !== this.location.scopes.length ||
          next.scopes.some((s) => !this.location.scopes.includes(s))
        )
          this.cursorChange(undefined, next);
      }
      return;
    }
    if (this.handoff && !this.handoff.writing) this.endHandoff();
    const own = update.transactions.some((tr) => tr.annotation(ownEdit));
    const skip = update.transactions.some((tr) =>
      ["undo", "redo", "input.paste", "input.drop", "delete.cut"].some((event) => tr.isUserEvent(event)),
    );
    if (own || skip) {
      this.directRun = this.tabstop = null;
      this.composition = this.typed = this.lastSpace = this.period = null;
      this.location = regionAt(update.state, update.state.selection.main.head);
      return;
    }
    const head = update.state.selection.main.head;
    if (this.tabstop) {
      const place = this.tabstop;
      place.start = update.changes.mapPos(place.start, -1);
      place.end = update.changes.mapPos(place.end, 1);
      if (
        head <= place.start ||
        head >= place.end ||
        !update.state.doc.sliceString(place.start, place.end).endsWith(place.block ? "$$" : "$")
      )
        this.tabstop = null;
    }
    if (this.period && !update.docChanged && head !== this.period.head) this.period = null;
    const ranges = [];
    update.changes.iterChangedRanges((fromA, toA, fromB, toB) => ranges.push({ fromA, toA, fromB, toB }));
    if (this.period && ranges.length) {
      const period = this.period,
        old = period.head;
      this.period = null;
      if (
        period.doc === update.startState.doc &&
        ranges.length === 1 &&
        ranges[0].fromA >= old - 1 &&
        ranges[0].toA <= old &&
        head === old + 1 &&
        update.state.doc.sliceString(old - 1, head) === ". " &&
        update.transactions.some((tr) => tr.isUserEvent("input.type"))
      ) {
        this.period = { ...period, confirmed: true, doc: update.state.doc, head };
        this.typed = this.lastSpace = null;
        return;
      }
    }
    if (this.composition) {
      const session = this.composition;
      const writing = update.transactions.some(
        (tr) => tr.isUserEvent("input.type") || tr.isUserEvent("input.compose"),
      );
      if (
        ranges.length
          ? !session.write(ranges, update.state.doc, head, writing)
          : head !== (session.adopted?.head ?? session.to)
      )
        this.composition = null;
      else if (session.ended) this.finishSoon();
      return;
    }
    if (this.preediting || this.view.composing) return;
    let span;
    if (this.typed && ranges.length === 1) {
      const { fromA, toA, fromB, toB } = ranges[0],
        text = update.state.doc.sliceString(fromB, toB);
      if (
        fromA === toA &&
        fromA === this.typed.from &&
        text === this.typed.text &&
        toB === head &&
        update.transactions.some((tr) => tr.isUserEvent("input.type"))
      )
        span = { from: fromB, to: toB, text, physical: this.typed.physical };
    }
    if (span?.physical && /^[!-~]$/.test(span.text)) {
      const previous = this.directRun;
      const from =
        previous?.doc === update.startState.doc && previous.to === span.from ? previous.from : span.from;
      this.directRun = { from, to: head, doc: update.state.doc };
      span.directLength = head - from;
    } else if (ranges.length || this.directRun?.to !== head) this.directRun = null;
    if (span?.text === " ") {
      span.consecutiveSpace =
        this.lastSpace?.doc === update.startState.doc && this.lastSpace.head === span.from;
      this.lastSpace = { doc: update.state.doc, head };
    } else this.lastSpace = null;
    this.typed = null;
    this.cursorChange(span);
  }
  // Keep focus on the same editor during the short native source change.
  // A focusable, non-editable surface gets actual Latin keydowns without a
  // second Pinyin preedit. Other keys and native editing gestures go to CM.
  beginHandoff() {
    if (process.platform !== "darwin" || !this.active()) return;
    this.endHandoff();
    const { view } = this,
      el = view.contentDOM;
    if (!el.isContentEditable || !view.state.facet(EditorView.editable)) return;
    const h = (this.handoff = {
      editable: el.getAttribute("contenteditable"),
      tab: el.getAttribute("tabindex"),
      doc: view.state.doc,
      head: view.state.selection.main.head,
    });
    if (h.tab === null) el.setAttribute("tabindex", "-1");
    el.setAttribute("contenteditable", "false");
    h.timer = setTimeout(() => this.endHandoff(h), 250);
    return h;
  }
  endHandoff(expected) {
    const h = this.handoff;
    if (!h || (expected && h !== expected)) return;
    this.handoff = null;
    clearTimeout(h.timer);
    const { view } = this,
      el = view.contentDOM;
    if (el.getAttribute("contenteditable") === "false" && view.state.facet(EditorView.editable)) {
      if (h.editable === null) el.removeAttribute("contenteditable");
      else el.setAttribute("contenteditable", h.editable);
    }
    if (h.tab === null && el.getAttribute("tabindex") === "-1") el.removeAttribute("tabindex");
  }
  writeDuringSwitch(e) {
    const h = this.handoff,
      view = this.view;
    if (
      !/^[a-z0-9]$/i.test(e.key) ||
      e.isComposing ||
      e.keyCode === 229 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      !e.cancelable ||
      h.doc !== view.state.doc ||
      h.head !== view.state.selection.main.head ||
      this.paused()
    ) {
      this.endHandoff(h);
      return false;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    h.writing = true;
    try {
      view.dispatch(view.state.replaceSelection(e.key), { userEvent: "input.type" });
      h.doc = view.state.doc;
      h.head = view.state.selection.main.head;
    } finally {
      h.writing = false;
    }
    return true;
  }
  // On macOS the native double-space substitution can reach CM before the
  // second Space keydown. Only that key can confirm this specific replacement.
  systemDoubleSpace(head) {
    const { plugin, view } = this,
      { state } = view;
    const here = regionAt(state, head),
      file = fileContext(plugin.app, this.file);
    if (here.region !== "prose" || this.paused()) return;
    const tree = plugin.settings.tree;
    const enabled = [tree.custom, tree.builtin].some(
      (b) =>
        b.enabled &&
        b.groups.some(
          (g) =>
            g.enabled &&
            scopeAllows(g.scope, file) &&
            g.rules.some(
              (r) => r.enabled && r.spec.on === "textInput" && r.spec.then.includes("collapseSpace"),
            ),
        ),
    );
    if (!enabled) return;
    const line = state.doc.lineAt(head),
      before = state.doc.sliceString(line.from, head - 2) + " ";
    const ctx = context({
      before,
      linePrefix: before + " ",
      after: state.doc.sliceString(head, line.to),
      text: " ",
      ...here,
      path: file.path,
    });
    this.evaluate(cursorEvents(ctx, true), { from: head - 1, to: head, text: " ", systemPeriod: true });
  }
  cursorChange(span, parsed) {
    const { state } = this.view,
      head = state.selection.main.head;
    const old = this.location,
      next = (this.location = parsed || regionAt(state, head));
    if (this.paused()) return;
    const line = state.doc.lineAt(head),
      before = state.doc.sliceString(line.from, span ? span.from : head);
    const ctx = context({
      before,
      after: state.doc.sliceString(head, line.to),
      linePrefix: state.doc.sliceString(line.from, head),
      text: span?.text || "",
      ...next,
      previousRegion: old.region,
      oldScopes: old.scopes,
      path: this.file.path,
      intervalReady: Date.now() - this.lastCheck >= this.plugin.settings.options.interval,
    });
    if (!span?.consecutiveSpace) ctx.latinDoubleSpace = false;
    const events = cursorEvents(ctx, !!span);
    if (span?.directLength && next.region === "prose")
      events.directSequence = { ...ctx, directLength: span.directLength };
    // CM disallows nested dispatch from a ViewPlugin update. Drop the work if the cursor or file has moved.
    const epoch = this.epoch;
    queueMicrotask(() => {
      if (
        this.epoch === epoch &&
        this.active() &&
        this.view.state.doc === state.doc &&
        this.view.state.selection.main.head === head
      )
        this.evaluate(events, span);
    });
  }
  evaluate(events, span, observed) {
    const { plugin, view } = this,
      { state } = view,
      epoch = this.epoch,
      file = this.file;
    const valid = () => this.epoch === epoch && this.active() && this.file === file;
    const atGesture = () =>
      valid() && view.state.doc === state.doc && view.state.selection.eq(state.selection) && !this.paused();
    const choose = (source, probe) => {
      for (const ctx of Object.values(events)) {
        ctx.source = source || "";
        ctx.ime = sourceKind(source, plugin.settings);
      }
      return decide(plugin.settings, events, fileContext(plugin.app, file), this.paused(), false, probe);
    };
    const act = (result, source) => {
      if (!atGesture()) return;
      const dispatch = (change, head) =>
        view.dispatch({
          changes: change,
          selection: { anchor: head },
          annotations: [
            ownEdit.of(true),
            isolateHistory.of("full"),
            Transaction.userEvent.of("input.ime-rule"),
          ],
        });
      const { rule, ctx } = result;
      if (span?.systemPeriod && !rule?.spec.then.some((a) => EDITS.has(actionName(a)))) {
        dispatch({ from: span.from - 1, to: span.to, insert: "  " }, span.to);
      }
      if (!rule) return;
      if (rule.spec.on === "directSequence") {
        const to = state.selection.main.head;
        span = { from: to - ctx.text.length, to, text: ctx.text };
      }
      if (rule.spec.on === "cursorMove" && ctx.charClass === "han") this.lastCheck = Date.now();
      let target;
      for (const action of rule.spec.then) {
        if (EDITS.has(actionName(action))) {
          if (!span) return;
          if (!span.adopted) {
            if (state.doc.sliceString(span.from, span.to) !== span.text) return;
            const { head, ...change } = editFor(action, span, ctx);
            if (span.systemPeriod) {
              change.from--;
              change.insert = " " + change.insert;
            }
            dispatch(change, head);
            if (mathEdits.has(action)) {
              this.tabstop = {
                start: change.from + change.insert.indexOf("$"),
                end: change.from + change.insert.length,
                block: action === "insertSuiteBlock" || action === "insertBlockMath",
              };
            }
          }
          if (events.imeCommit) this.claimed = { doc: view.state.doc, head: view.state.selection.main.head };
        } else target = plugin.sources.target(action, source);
      }
      if (rule.spec.then.includes("keep")) plugin.sources.cancel(this);
      if (target) {
        const formula =
          events.imeCommit && rule.spec.then.some((a) => a === "insertInlineMath" || a === "insertBlockMath");
        const h =
          target === plugin.settings.switchToEnglish &&
          (formula || (events.textInput && ctx.hanSpace)) &&
          this.beginHandoff();
        const switched = plugin.sources.request(this, target, () => valid() && !this.paused(), source);
        if (h) switched.finally(() => this.endHandoff(h));
      }
    };
    const result = choose(observed, !observed);
    if (!result.needsSource) return act(result, observed);
    plugin.sources
      .read()
      .then((source) => {
        if (atGesture()) {
          plugin.sources.remember(source);
          act(choose(source, false), source);
        }
      })
      .catch((error) => {
        if (atGesture()) plugin.toolError(error.message);
      });
  }
}
function editorExtension(plugin) {
  return [fileFacts, ViewPlugin.define((view) => new EditorSession(view, plugin))];
}
module.exports = { editorExtension, fileContext };
