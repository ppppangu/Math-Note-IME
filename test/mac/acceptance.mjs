// Run this opt-in desktop test while the keyboard is free. All edits go to a temporary vault.
import assert from "node:assert/strict";
import { checkEditor } from "./editor-cases.mjs";
import { checkRepeatedShortcuts } from "./repeated-shortcuts.mjs";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

assert.equal(process.platform, "darwin", "需要 macOS 桌面和苹果简体拼音");
const appBin = process.env.OBSIDIAN_BIN || "/Applications/Obsidian.app/Contents/MacOS/Obsidian";
const tool = process.env.MACISM_PATH || "/opt/homebrew/bin/macism";
const en = "com.apple.keylayout.ABC",
  zh = "com.apple.inputmethod.SCIM.ITABC";
const exec = (file, args = []) => execFileSync(file, args, { encoding: "utf8" }).trim();
const macism = (id) => exec(tool, id ? [id] : []);
const appKit = (expr) =>
  exec("/usr/bin/osascript", ["-l", "JavaScript", "-e", 'ObjC.import("AppKit");' + expr]);
const foreground = () =>
  Number(appKit("$.NSWorkspace.sharedWorkspace.frontmostApplication.processIdentifier"));
const activate = (pid) =>
  appKit(
    "$.NSRunningApplication.runningApplicationWithProcessIdentifier(" +
      Number(pid) +
      ").activateWithOptions(3)",
  );
const { id, version } = JSON.parse(await readFile("manifest.json", "utf8"));
const archive = resolve("dist", id + "-" + version + ".zip");
const editorOnly = process.argv.includes("--background");
const archiveArg = process.argv.slice(2).find((arg) => arg !== "--background");
const latex = archiveArg && resolve(archiveArg);
const previousApp = editorOnly ? null : foreground(),
  previousSource = editorOnly ? null : macism();
const tmp = await mkdtemp(join(tmpdir(), "obsidian-ime-test-"));
const profile = join(tmp, "profile"),
  vault = join(tmp, "IME Automated QA"),
  config = join(vault, ".obsidian");
let child, socket, verifiedPid;
async function jsonFile(path, data) {
  await writeFile(path, JSON.stringify(data));
}
async function connect() {
  for (let i = 0; i < 120; i++) {
    if (child && child.exitCode !== null) throw Error("测试版 Obsidian 已退出");
    try {
      const [port] = (await readFile(join(profile, "DevToolsActivePort"), "utf8")).split("\n");
      const targets = await fetch("http://127.0.0.1:" + port + "/json/list").then((r) => r.json());
      const target = targets.find((t) => t.type === "page" && t.url.startsWith("app://obsidian.md/"));
      if (target) {
        socket = new WebSocket(target.webSocketDebuggerUrl);
        await new Promise((ok, fail) => {
          socket.onopen = ok;
          socket.onerror = fail;
        });
        return;
      }
    } catch {
      /* Startup can precede the renderer and its local debug port. */
    }
    await wait(150);
  }
  throw Error("等待测试库超时");
}
let sequence = 0;
async function command(method, params) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.removeEventListener("message", receive);
      reject(Error("测试库响应超时"));
    }, 5000);
    function receive(event) {
      const reply = JSON.parse(event.data);
      if (reply.id !== id) return;
      clearTimeout(timer);
      socket.removeEventListener("message", receive);
      if (reply.error) reject(Error(reply.error.message));
      else resolve(reply.result);
    }
    socket.addEventListener("message", receive);
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const reply = await command("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
  });
  if (reply.exceptionDetails)
    throw Error(reply.exceptionDetails.exception?.description || reply.exceptionDetails.text);
  return reply.result.value;
}
function inEditor(fn, ...args) {
  return evaluate("(" + fn.toString() + ")(..." + JSON.stringify(args) + ")");
}
async function prepareNote(text, inputSource, head = text.length) {
  await inEditor(
    (value, pos) => {
      window.testEditor = app.workspace.activeLeaf.view.editor.cm;
      testEditor.dispatch({
        changes: { from: 0, to: testEditor.state.doc.length, insert: value },
        selection: { anchor: pos },
      });
      testEditor.focus();
    },
    text,
    head,
  );
  await wait(70);
  await inEditor(() => imeUnderTest.sources.serial.then(() => true));
  macism(inputSource);
  // Allow macOS to activate the requested starting IME before the first key.
  // The measured Enter and x use the same inter-key delay as every other key.
  await wait(240);
  for (let i = 0; i < 20; i++) {
    const focused = await inEditor(() => {
      const leaf = app.workspace.activeLeaf;
      app.workspace.setActiveLeaf(leaf, { focus: true });
      window.testEditor = leaf.view.editor.cm;
      leaf.view.editor.focus();
      testEditor.focus();
      return (
        testEditor.hasFocus &&
        testEditor.contentDOM.isConnected &&
        document.activeElement === testEditor.contentDOM
      );
    });
    if (focused) break;
    await wait(50);
  }
  assert.ok(
    await inEditor(() => testEditor.hasFocus && document.activeElement === testEditor.contentDOM),
    "笔记编辑器未取得键盘焦点",
  );
  assert.equal(foreground(), child.pid, "测试窗口已失焦");
  assert.equal(macism(), inputSource);
}
async function verify(label, expected, head, inputSource, extra = {}) {
  await wait(100);
  const actual = await inEditor(() => ({
    text: testEditor.state.doc.toString(),
    head: testEditor.state.selection.main.head,
    composing: testEditor.composing,
  }));
  const result = { label, ...extra, ...actual, inputSource: macism() };
  console.log(JSON.stringify(result));
  if (actual.text !== expected || actual.head !== head) {
    const diagnostic = await inEditor(() => ({
      view: app.workspace.activeLeaf.view.getState(),
      focused: testEditor.hasFocus,
      windowFocused: document.hasFocus(),
      target: document.activeElement.className,
      dialogs: [...document.querySelectorAll(".modal-title")].map((el) => el.textContent),
      events: window.inputEvents,
      pluginActive: imeUnderTest.sessions.get(testEditor)?.active(),
    }));
    console.error(JSON.stringify(diagnostic));
  }
  assert.deepEqual(actual, { text: expected, head, composing: false });
  assert.equal(result.inputSource, inputSource);
}
try {
  await mkdir(profile);
  await mkdir(config, { recursive: true });
  await jsonFile(join(config, "app.json"), { livePreview: false });
  await jsonFile(join(config, "community-plugins.json"), []);
  await writeFile(join(vault, "Probe.md"), "");
  await jsonFile(join(profile, "obsidian.json"), {
    updateDisabled: true,
    vaults: { a1b2c3d4a1b2c3d4: { path: vault, ts: Date.now(), open: true } },
  });
  await jsonFile(join(config, "workspace.json"), {
    main: {
      id: "1000000000000001",
      type: "split",
      direction: "vertical",
      children: [
        {
          id: "2000000000000002",
          type: "tabs",
          children: [
            {
              id: "3000000000000003",
              type: "leaf",
              state: { type: "markdown", state: { file: "Probe.md", mode: "source", source: true } },
            },
          ],
        },
      ],
    },
    active: "3000000000000003",
    lastOpenFiles: [],
  });
  const keys = join(tmp, "keys");
  const launchArgs = [
    "--user-data-dir=" + profile,
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
  ];
  if (editorOnly) exec("open", ["-gjn", "-a", dirname(dirname(dirname(appBin))), "--args", ...launchArgs]);
  else {
    exec("clang", ["test/mac/keys.c", "-framework", "ApplicationServices", "-o", keys]);
    child = spawn(appBin, launchArgs, { stdio: "ignore" });
  }
  await connect();
  await command("Emulation.setFocusEmulationEnabled", { enabled: true });
  let ready;
  for (let i = 0; i < 80 && !ready; i++) {
    ready = await evaluate("!!window.app?.workspace?.activeLeaf?.view?.editor?.cm");
    if (!ready) await wait(100);
  }
  assert.ok(ready, "编辑器未就绪");
  await inEditor(() => new Promise((ok) => app.workspace.onLayoutReady(() => setTimeout(ok, 350))));
  const path = await evaluate("app.vault.adapter.getBasePath()");
  assert.equal(realpathSync(path), realpathSync(vault));
  verifiedPid = await evaluate("require('electron').remote.process.pid");
  if (child) assert.equal(verifiedPid, child.pid);
  // Install into this already-open, verified empty vault. Opening an unknown
  // vault containing preinstalled plugins would instead display a trust dialog.
  await inEditor(() => app.plugins.setEnable(true));
  await mkdir(join(config, "plugins"), { recursive: true });
  exec("unzip", ["-oq", archive, "-d", join(config, "plugins")]);
  if (latex) exec("unzip", ["-oq", latex, "-d", join(config, "plugins")]);
  await inEditor(async (pluginId) => {
    await app.plugins.loadManifests();
    await app.plugins.enablePlugin(pluginId);
    window.imeUnderTest = app.plugins.plugins[pluginId];
  }, id);
  const initialGroups = await inEditor(() =>
    imeUnderTest.settings.tree.builtin.groups.map((g) => [g.enabled, g.rules.map((r) => r.enabled)]),
  );
  assert.deepEqual(initialGroups, [
    [true, [true, true, true, true]],
    [true, [true, true, true, true]],
    [true, [true, true, true]],
  ]);
  await inEditor(
    (settings) => {
      Object.assign(imeUnderTest.settings, settings);
    },
    { switchToPrevious: zh, switchToEnglish: en, imeSelectorPath: tool },
  );
  if (editorOnly) {
    await inEditor(() => require("electron").remote.getCurrentWindow().hide());
    await checkEditor(inEditor, command, !!latex);
    // Exercise the documented manual migration inside this temporary vault.
    const previous = await inEditor(() => imeUnderTest.settings);
    previous.imeSelectorPath = join(tmp, "test-input-source");
    await writeFile(previous.imeSelectorPath, "#!/bin/sh\nprintf '%s\\n' com.apple.keylayout.ABC\n", {
      mode: 0o755,
    });
    previous.tree.builtin.groups.find((g) => g.id === "mixed").rules.find((r) => r.id === "double").enabled =
      false;
    const course = structuredClone(previous.tree.builtin.groups.find((g) => g.id === "formula"));
    course.id = "math-course";
    course.name = "数学课";
    course.scope.folders = ["课程/数学"];
    previous.tree.custom.groups.push(course);
    const legacy = join(config, "plugins", "imswitch-mathblock");
    const legacyFile = join(legacy, "data.json");
    await mkdir(legacy, { recursive: true });
    const original = JSON.stringify(previous, null, 2);
    await writeFile(legacyFile, original);
    await inEditor((pluginId) => app.plugins.disablePlugin(pluginId), id);
    await copyFile(legacyFile, join(config, "plugins", id, "data.json"));
    const restored = await inEditor(async (pluginId) => {
      await app.plugins.enablePlugin(pluginId);
      return app.plugins.plugins[pluginId].settings;
    }, id);
    assert.deepEqual(restored, previous);
    assert.equal(await readFile(legacyFile, "utf8"), original);
    console.log("独立 ID 导入旧配置通过，原文件逐字节一致");
  } else {
    const press = (...codes) => exec(keys, [String(child.pid), ...codes.map(String)]);
    await inEditor(() => {
      const r = require("electron").remote;
      r.getCurrentWindow().show();
      r.app.focus({ steal: true });
      r.getCurrentWindow().focus();
      r.getCurrentWebContents().focus();
      window.inputEvents = [];
      for (const event of ["keydown", "compositionstart", "compositionend", "input"]) {
        document.addEventListener(event, (e) => inputEvents.push([event, e.key, e.keyCode, e.data]), true);
      }
    });
    activate(child.pid);
    for (const suite of latex ? [false, true] : [false]) {
      if (suite) await evaluate("app.plugins.enablePlugin('obsidian-latex-suite').then(()=>true)");
      assert.equal(await evaluate("!!app.plugins.plugins['obsidian-latex-suite']"), suite);
      for (const sourceMode of [true, false]) {
        await inEditor(async (source) => {
          const leaf = app.workspace.activeLeaf,
            viewState = leaf.getViewState();
          viewState.state.source = source;
          await leaf.setViewState(viewState);
          window.testEditor = leaf.view.editor.cm;
          testEditor.focus();
        }, sourceMode);
        assert.equal(await inEditor(() => app.workspace.activeLeaf.getViewState().state.source), sourceMode);
        for (const [word, codes, expected, head] of [
          ["mk", [46, 40], "$x$", 2],
          ["dm", [2, 46], "$$\nx\n$$", 4],
        ]) {
          await prepareNote("", zh);
          press(...codes, 36, 7);
          await verify(word, expected, head, en, { sourceMode, latexSuite: suite });
          await prepareNote("", en);
          press(...codes, 7);
          const english = word === "mk" ? "${}x{}$" : "$$\nx\n$$";
          await verify("英文 " + word, english, 4, en, { sourceMode, latexSuite: suite });
          press(48);
          await verify(
            "英文 " + word + " Tab",
            english + (word === "dm" ? "\n" : ""),
            word === "dm" ? 8 : 7,
            zh,
          );
        }
      }
    }
    await prepareNote("", zh);
    await inEditor(() => {
      const clipboard = new DataTransfer();
      clipboard.setData("text/plain", "mk");
      testEditor.contentDOM.dispatchEvent(
        new ClipboardEvent("paste", { clipboardData: clipboard, bubbles: true, cancelable: true }),
      );
    });
    press(36);
    await verify("粘贴后回车", "mk\n", 3, zh);
    await prepareNote("", zh);
    press(46, 40, 40, 36);
    await verify("较长简拼", "mkk", 3, zh);
    await prepareNote("", zh);
    press(46, 40, 36);
    await inEditor(() =>
      testEditor.contentDOM.dispatchEvent(
        new CompositionEvent("compositionend", { data: "mk", bubbles: true }),
      ),
    );
    await verify("重复提交通知", "$$", 1, en);
    await inEditor(() => app.workspace.activeLeaf.view.editor.undo());
    await verify("一次撤销", "mk", 2, en);
    for (const [start, expected, source] of [
      ["设 x", "设 x ", zh],
      ["x", "x  ", en],
    ]) {
      await prepareNote(start, en);
      press(49, 49);
      await verify("双空格", expected, expected.length, source);
    }
    await checkRepeatedShortcuts(
      (text, head) => prepareNote(text, en, head),
      (word) => press(...(word === "mk" ? [46, 40] : [2, 46])),
      async () => {
        await wait(80);
        return inEditor(() => [testEditor.state.doc.toString(), testEditor.state.selection.main.head]);
      },
      "连续公式后的正文",
    );
  }
} finally {
  if (editorOnly && verifiedPid && socket?.readyState === WebSocket.OPEN) {
    await inEditor(() => {
      setTimeout(() => require("electron").remote.app.quit(), 25);
      return true;
    });
    for (let i = 0; i < 60; i++) {
      await wait(50);
      try {
        process.kill(verifiedPid, 0);
      } catch {
        break;
      }
    }
  }
  socket?.close();
  if (child && child.exitCode === null) {
    try {
      if (foreground() === child.pid) {
        macism(previousSource);
        activate(previousApp);
      }
    } finally {
      const stopped = once(child, "exit");
      child.kill();
      await stopped;
    }
  }
  await rm(tmp, { recursive: true, force: true });
}
