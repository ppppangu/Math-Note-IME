# Math Note IME

Enter math formulas from Apple Pinyin and switch Chinese/English input sources automatically in Obsidian on macOS.

[简体中文](README.zh-CN.md) · [Rules Reference (中文)](docs/rules.md)

![Math Note IME Demo](ime_switch_demo.gif)

## Features

- **Start formulas directly from Pinyin**: Type `mk` or `dm` and press Enter to insert inline (`$...$`) or display (`$$...$$`) math and switch to English. Choosing Chinese words like “门口” or “代码” still works as usual.
- **Automatic Chinese/English switching**: Switches automatically when entering or leaving math or comments, after a space following Chinese (→ English), or after a double space following English (→ Chinese, removing the extra space).
- **11 built-in rules, fully customizable**: Ready to use out of the box. Limit rule groups to specific folders, notes, or tags, add your own rules, and test them directly in settings. See [Rules Reference](docs/rules.md) for details.
- **Plays nicely with LaTeX Suite**: When LaTeX Suite is enabled, its snippets and placeholders take priority without double-expanding. Without it, pressing `Tab` inside math jumps past closing brackets or exits the formula.

## Quick Start

Requires **macOS** and **Obsidian 1.15.1+**.

1. **Install `macism`**:
   ```bash
   brew tap laishulu/homebrew && brew install macism
   command -v macism
   ```
   Save the printed path (usually `/opt/homebrew/bin/macism` on Apple Silicon). See the [macism installation guide](https://github.com/laishulu/macism#install) for other methods.
2. **Install the plugin**:
   Install **Math Note IME** from **Settings → Community plugins** once listed, or download `main.js`, `manifest.json`, and `styles.css` from the [Latest release](https://github.com/ppppangu/imswitch_mathblock_obsidian/releases/latest) into `<vault>/.obsidian/plugins/math-note-ime/`, restart Obsidian, and enable the plugin.
3. **Check input source IDs**:
   Open plugin settings, paste the `macism` path into **输入法切换工具路径**, and check your input source IDs:
   - **正文输入法** (Apple Simplified Pinyin): `com.apple.inputmethod.SCIM.ITABC`
   - **英文输入法** (ABC): `com.apple.keylayout.ABC`

   To check another input source ID, switch to it in macOS and run `macism` in Terminal.

## How It Works & Privacy

- **100% local**: Processes note text and rules on your Mac with no network requests or telemetry.
- **Direct execution without a shell**: Runs your configured `macism` binary with Obsidian’s permissions via Node.js `execFile` with the **shell disabled**.
- **Minimal arguments**: Passes no arguments to read the current input source, and only the target input source ID to switch.

## Migration & Development

<details>
<summary>Migrating from IMSwitch in Math Block</summary>

1. Disable **IMSwitch in Math Block** first.
2. Back up `.obsidian/plugins/imswitch-mathblock/data.json` and copy it to `.obsidian/plugins/math-note-ime/data.json` before enabling **Math Note IME**.

</details>

<details>
<summary>Development & Building</summary>

Requires **Node.js 22**:

```bash
npm ci
npm test
npm run build      # updates main.js
npm run package    # builds manual-install ZIP in dist/
```

See [acceptance notes](docs/dev/adaptive-ime-acceptance.md) and [release checklist](docs/dev/release.md) for maintainer records.

</details>

## Credits & License

Maintained by **ppppangu**. Adapted from **IMSwitch in Math Block** ([cailurus/imswitch_mathblock_obsidian](https://github.com/cailurus/imswitch_mathblock_obsidian), MIT, originally credited to XXM) with Pinyin formula triggers, mixed Chinese–English switching, and customizable rules. Mixed-language rules draw on [Smart IME](https://github.com/OrangeX4/vscode-smart-ime); English formula shortcuts and `Tab` navigation draw on [LaTeX Suite](https://github.com/artisticat1/obsidian-latex-suite).

Licensed under the [MIT License](LICENSE).
