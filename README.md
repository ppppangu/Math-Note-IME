# Math Note IME

Write formulas in Chinese notes with Apple Pinyin on macOS. Type `mk` or `dm` and press Enter to start an inline or display formula. The plugin switches to English inside the formula and restores your configured input source when you return to prose.

[简体中文](README.zh-CN.md)

## Installation

1. On macOS with Obsidian 1.15.1 or later, install macism. Run `command -v macism` in Terminal and keep the path it prints. [macism installation guide](https://github.com/laishulu/macism#install)
2. Download `main.js`, `manifest.json`, and `styles.css` from the same release. Create `.obsidian/plugins/math-note-ime/` inside your vault and place all three files directly in that folder. [Latest release](https://github.com/ppppangu/imswitch_mathblock_obsidian/releases/latest)
3. Reload Obsidian. Open **Settings → Community plugins**, turn on community plugins if prompted, and enable **Math Note IME**.
4. In the plugin settings, paste the macism path into **输入法切换工具路径**. For Apple Simplified Pinyin and ABC, set **正文输入法** to `com.apple.inputmethod.SCIM.ITABC` and **英文输入法** to `com.apple.keylayout.ABC`. To find another input source’s ID, select it in macOS and run `macism` in Terminal.

## Usage

| Try this in a note | Result |
| --- | --- |
| With Apple Pinyin, type `mk`, press Enter to commit the letters, then type `x`. | The note contains `$x$`. |
| On an empty line, type `dm` with Pinyin, press Enter, then type `x`. | The note contains three lines with `$$`, `x`, and `$$`. |
| Type `dm` and choose the Pinyin candidate “代码”. | The note contains “代码”. |
| Type a space after “设”, then type `x` followed by two spaces. | The first space switches to English. The double space leaves one space after `x` and switches back to Chinese. |

With English input active, `mk` and `dm` expand on the second letter. A display-math trigger must start at a word boundary with only whitespace to its right. Inside math, Tab can move past a closing bracket or out of the formula. LaTeX Suite snippets and placeholders take priority when that plugin is enabled.

All 11 preset rules are enabled on first install. Under **规则** in settings, you can change a trigger, toggle individual rules or groups, and limit them to folders, notes, or tags.

## How input switching works

The plugin runs your configured macism executable with Obsidian’s permissions. It uses Node.js `execFile` with the shell disabled. A call with no arguments reads the current input source. To switch sources, the plugin passes only the target input source ID. It processes note text locally.

## Migrating from IMSwitch in Math Block

Disable **IMSwitch in Math Block** first. To reuse its settings, back up `.obsidian/plugins/imswitch-mathblock/data.json` and copy it to `.obsidian/plugins/math-note-ime/data.json` before enabling Math Note IME.

## Development

With Node.js 22, run `npm ci`, `npm test`, and `npm run build`. To build a ZIP for manual installation, run `npm run package`. The archive is written to `dist/`. [Acceptance notes (Chinese)](docs/adaptive-ime-acceptance.md)

## Credits

ppppangu maintains Math Note IME. It is adapted from **IMSwitch in Math Block** by cailurus, credited as XXM in the original manifest. The original MIT copyright and license are included. [Upstream project and attribution](docs/community-marketplace.md#原作者授权) · [MIT license](LICENSE)

The mixed-language rules draw on Smart IME. The English formula shortcuts and Tab behavior draw on LaTeX Suite. [Smart IME](https://github.com/OrangeX4/vscode-smart-ime) · [LaTeX Suite](https://github.com/artisticat1/obsidian-latex-suite)
