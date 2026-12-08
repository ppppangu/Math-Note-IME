import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { checkRepeatedShortcuts } from "./repeated-shortcuts.mjs";

export async function checkEditor(inEditor, command, withSuite) {
  const zh = "com.apple.inputmethod.SCIM.ITABC",
    en = "com.apple.keylayout.ABC";
  let passed = 0;
  await command("Emulation.setFocusEmulationEnabled", { enabled: false });
  await command("Emulation.setFocusEmulationEnabled", { enabled: true });
  await inEditor(() => {
    window.imeLog = [];
    for (const key of [
      "blur",
      "focus",
      "keydown",
      "compositionstart",
      "compositionend",
      "beforeinput",
      "input",
    ]) {
      document.addEventListener(
        key,
        (e) => imeLog.push([key, e.key, e.data, e.inputType, e.target.className]),
        true,
      );
    }
  });
  await inEditor((initial) => {
    window.testSource = initial;
    imeUnderTest.sources.run = async (_path, args) => {
      if (args.length) window.testSource = args[0];
      return window.testSource;
    };
  }, zh);
  async function note(text, head = text.length, source = en) {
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
    await wait(40);
    await inEditor(async (id) => {
      await imeUnderTest.sources.serial;
      window.testSource = id;
    }, source);
  }
  function event(type, key, code, keyCode, other = {}) {
    return command("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode, ...other });
  }
  async function key(k, shift = false) {
    const tab = k === "Tab",
      code = tab ? "Tab" : k === " " ? "Space" : "Key" + k.toUpperCase();
    const n = tab ? 9 : k.toUpperCase().charCodeAt(0),
      modifiers = shift ? 8 : 0;
    await event("keyDown", k, code, n, { text: tab ? "" : k, modifiers });
    await event("keyUp", k, code, n, { modifiers });
  }
  async function type(word) {
    for (const letter of word) await key(letter);
  }
  async function composition(word, finalText = word, commit = "Enter") {
    for (let i = 0; i < word.length; i++) {
      const k = word[i],
        code = "Key" + k.toUpperCase(),
        text = word
          .slice(0, i + 1)
          .split("")
          .join(" ");
      await event("rawKeyDown", k, code, 229);
      await command("Input.imeSetComposition", {
        text,
        selectionStart: text.length,
        selectionEnd: text.length,
      });
      await event("keyUp", k, code, k.toUpperCase().charCodeAt(0));
      await wait(30);
    }
    const space = commit === "Space";
    await event("rawKeyDown", space ? " " : commit, commit, 229);
    await command("Input.insertText", { text: finalText });
    await event("keyUp", space ? " " : commit, commit, space ? 32 : 13);
    await wait(25);
  }
  const read = () => inEditor(() => [testEditor.state.doc.toString(), testEditor.state.selection.main.head]);
  async function expect(label, text, head) {
    const actual = await read();
    if (actual[0] !== text || actual[1] !== head)
      console.error(
        await inEditor(() => ({
          active: imeUnderTest.sessions.get(testEditor)?.active(),
          docFocus: document.hasFocus(),
          hasFocus: testEditor.hasFocus,
          top: document.activeElement.className,
          live: testEditor === app.workspace.activeLeaf.view.editor.cm,
          dialogs: [...document.querySelectorAll(".modal")].map((e) => e.textContent.slice(0, 150)),
          events: window.imeLog?.slice(-40),
        })),
      );
    assert.deepEqual(actual, [text, head], label);
    passed++;
  }
  for (const suite of withSuite ? [false, true] : [false]) {
    await inEditor(async (on) => {
      if (on) await app.plugins.enablePlugin("obsidian-latex-suite");
      else await app.plugins.disablePlugin("obsidian-latex-suite");
    }, suite);
    for (const source of [true, false]) {
      await inEditor(async (value) => {
        const leaf = app.workspace.activeLeaf,
          s = leaf.getViewState();
        s.state.source = value;
        await leaf.setViewState(s);
        window.testEditor = leaf.view.editor.cm;
        testEditor.focus();
      }, source);
      await wait(150);
      const label = (suite ? "Suite 开" : "Suite 关") + " / " + (source ? "源码" : "实时预览");
      for (const word of ["mk", "dm"]) {
        await note("", 0, zh);
        await composition(word);
        await key("x");
        await expect(label + " 拼音 " + word, word === "mk" ? "$x$" : "$$\nx\n$$", word === "mk" ? 2 : 4);
        assert.equal(await inEditor(() => window.testSource), en);
        await key("Tab");
        await expect(label + " 中文公式 Tab", word === "mk" ? "$x$" : "$$\nx\n$$\n", word === "mk" ? 3 : 8);
        await note("");
        await type(word + "x");
        await expect(label + " 英文 " + word, word === "mk" ? "${}x{}$" : "$$\nx\n$$", 4);
        await key("Tab");
        await expect(
          label + " 英文公式 Tab",
          word === "mk" ? "${}x{}$" : "$$\nx\n$$\n",
          word === "mk" ? 7 : 8,
        );
      }
      for (const [word, result] of [
        ["mk", "门口"],
        ["dm", "代码"],
        ["dm", "对面"],
      ]) {
        await note("", 0, zh);
        await composition(word, result, "Space");
        await expect(label + " 选词", result, 2);
      }
      for (const [label2, text, head, target, end] of [
        ["中途 Tab", "$abcd$", 2, "$abcd$", 6],
        ["括号", "$a(b)c$", 3, "$a(b)c$", 5],
        ["定界命令", "$\\left(x\\right) + q$", 7, "$\\left(x\\right) + q$", 15],
        ["已有下一行", "  $$\n  x\n  $$\n正文", 8, "  $$\n  x\n  $$\n正文", 14],
        ["正文缩进", "text", 4, "\ttext", 5],
      ]) {
        await note(text, head);
        await key("Tab");
        await expect(label + " " + label2, target, end);
      }
      if (suite) {
        const selected = () =>
          inEditor(() =>
            testEditor.state.doc.sliceString(
              testEditor.state.selection.main.from,
              testEditor.state.selection.main.to,
            ),
          );
        await note("$par$", 4);
        await key("Tab");
        assert.equal(await selected(), "y");
        await key("Tab");
        assert.equal(await selected(), "x");
        await key("Tab", true);
        assert.equal(await selected(), "y");
        passed++;
      }
      const waitSource = async (want) => {
        await wait(35);
        await inEditor(() => imeUnderTest.sources.serial);
        assert.equal(await inEditor(() => testSource), want, label + " 输入源");
      };
      // The two native spaces must be typed in the same note. A candidate
      // selection with Space must not count as the first direct space.
      await inEditor(() => {
        imeUnderTest.settings.tree.builtin.groups
          .find((g) => g.id === "mixed")
          .rules.find((r) => r.id === "double").enabled = true;
      });
      await note("", 0, zh);
      await composition("she", "设", "Space");
      await expect(label + " 空格选词", "设", 1);
      await waitSource(zh);
      await key(" ");
      await expect(label + " 汉字后主动空格", "设 ", 2);
      await waitSource(en);
      await type("x  ");
      await waitSource(zh);
      await expect(label + " 英文连续双空格", "设 x ", 4);
      await note("abc", 3, en);
      await type("  ");
      await waitSource(en);
      await expect(label + " 纯英文行保留两格", "abc  ", 5);
      await note("设 x", 3, zh);
      await type("  ");
      await waitSource(zh);
      await expect(label + " 中文输入源保留两格", "设 x  ", 5);
      await note("设 x", 3, en);
      await inEditor(() => {
        imeUnderTest.settings.tree.builtin.groups
          .find((g) => g.id === "mixed")
          .rules.find((r) => r.id === "double").enabled = false;
      });
      await type("  ");
      await waitSource(en);
      await expect(label + " 规则关闭保留两格", "设 x  ", 5);
      const move = async (pos) => {
        await inEditor((to) => testEditor.dispatch({ selection: { anchor: to }, userEvent: "select" }), pos);
        await wait(60);
      };
      const sample = "q 设 xy $a$ abc\n%% 注释 %% zz\n`code`";
      await note(sample, 0, en);
      // Reset only the test clock so every mode starts outside the 2000 ms throttle.
      await inEditor(() => {
        imeUnderTest.sessions.get(testEditor).lastCheck = -Infinity;
      });
      for (const [name, pos, source] of [
        ["汉字后光标", sample.indexOf("设") + 1, zh],
        ["进入公式", sample.indexOf("$a") + 1, en],
        ["离开公式", sample.indexOf("abc") + 1, zh],
        ["离开注释切英文", sample.indexOf("zz") + 1, en],
      ]) {
        if (name === "离开注释切英文") {
          await inEditor((id) => {
            window.testSource = id;
          }, en);
          await move(sample.indexOf("注释") + 1);
          await waitSource(zh);
          passed++;
        }
        await move(pos);
        await waitSource(source);
        await expect(label + " " + name, sample, pos);
      }
      // Check both directions in a single uninterrupted typing sequence.
      await inEditor(() => {
        const r = imeUnderTest.settings.tree.builtin.groups
          .find((g) => g.id === "mixed")
          .rules.find((r) => r.id === "double");
        r.enabled = true;
      });
      const prefix = "之前的公式\n$$\nx\n$$\n设";
      await note(prefix, prefix.length, zh);
      await type(" x  ");
      await waitSource(zh);
      await expect(label + " 公式后连续中英手势", prefix + " x ", prefix.length + 3);
      await note("设 x ", 4, en);
      await key(" ");
      await waitSource(en);
      await expect(label + " 旧空格不构成手势", "设 x  ", 5);
      await note("DISABLE_SMART_IME\n设", "DISABLE_SMART_IME\n设".length, zh);
      await key(" ");
      await waitSource(zh);
      await expect(label + " 文件标记暂停手势", "DISABLE_SMART_IME\n设 ", "DISABLE_SMART_IME\n设 ".length);
      await checkRepeatedShortcuts(note, type, read, label);
      passed += 6;
      console.log(label + " 通过");
    }
  }
  console.log("后台编辑器验收通过 " + passed + " 项");
}
