# Math Note IME

在 macOS 版 Obsidian 里用苹果拼音写中文笔记：打完缩写直接回车进公式，中英文自动切换。

[English](README.md) · [规则速查](docs/rules.md)

![Math Note IME 演示](ime_switch_demo.gif)

## 核心特性

- **拼音直接回车进公式**：苹果拼音下打 `mk` 或 `dm` 按回车，自动插入行内公式（`$...$`）或块公式（`$$...$$`）并切英文；想打“门口”“代码”时正常选词即可，不会误触发。
- **中英混排自动切换**：进出公式与注释时自动切换中英文；汉字后面打一个空格自动切英文，英文后面连按两下空格自动切回中文（多出来的空格会自动删掉）。
- **自带 11 条常用规则，也可自由定制**：装好即用，可按文件夹、单篇笔记或标签限制生效范围，也支持新建自定义规则，并在设置里随时用「试规则」测效果。完整清单见 [规则速查](docs/rules.md)。
- **与 LaTeX Suite 共存**：同时装了 LaTeX Suite 时，它的快捷键和占位符优先，不会互相打架；没装时，在公式里按 `Tab` 也能跳过右括号或直接跳出公式。

## 快速开始

需要 **macOS** 与 **Obsidian 1.15.1+**。

1. **安装 `macism`**：
   ```bash
   brew tap laishulu/homebrew && brew install macism
   command -v macism
   ```
   记下输出的路径（M 芯片 Mac 通常是 `/opt/homebrew/bin/macism`），其他安装方式见 [macism 安装说明](https://github.com/laishulu/macism#install)。
2. **安装插件**：
   上架后可在「设置 → 第三方插件」搜索安装 **Math Note IME**；目前可从 [最新发布版](https://github.com/ppppangu/imswitch_mathblock_obsidian/releases/latest) 下载 `main.js`、`manifest.json`、`styles.css`，放进 `<笔记库>/.obsidian/plugins/math-note-ime/`，重启 Obsidian 后启用。
3. **核对输入法 ID**：
   打开插件设置，把第 1 步得到的路径填进「输入法切换工具路径」，再核对输入法 ID：
   - **正文输入法**（苹果简体拼音）：`com.apple.inputmethod.SCIM.ITABC`
   - **英文输入法**（ABC）：`com.apple.keylayout.ABC`

   如果用其他输入法，切到该输入法后在终端运行 `macism` 就能看到它的 ID。

## 工作原理与隐私

- **全程本地运行**：不联网、不上传任何笔记内容。
- **安全调用工具**：切换输入法时，插件使用 Obsidian 的权限、通过 Node.js `execFile`（**禁用 shell**）直接调用你填写的 `macism` 程序。
- **最小参数**：读取当前输入法时不传参数，切换时只传入目标输入法 ID。

## 迁移与开发

<details>
<summary>从旧插件 IMSwitch in Math Block 迁移</summary>

1. 先停用旧插件 **IMSwitch in Math Block**。
2. 启用新版前，备份 `.obsidian/plugins/imswitch-mathblock/data.json` 并复制到 `.obsidian/plugins/math-note-ime/data.json`。

</details>

<details>
<summary>本地开发与打包</summary>

需要 **Node.js 22**：

```bash
npm ci
npm test
npm run build      # 重新生成 main.js
npm run package    # 在 dist/ 生成手动安装 ZIP
```

开发归档见 [实机验收记录](docs/dev/adaptive-ime-acceptance.md) 与 [发版检查清单](docs/dev/release.md)。

</details>

## 致谢与协议

由 **ppppangu** 维护，基于 **IMSwitch in Math Block**（[cailurus/imswitch_mathblock_obsidian](https://github.com/cailurus/imswitch_mathblock_obsidian)，MIT 协议，原 manifest 署名 XXM）改编而来，在此基础上加入了拼音回车进公式、中英混排自动切换和自定义规则功能。中英混排规则参考了 [Smart IME](https://github.com/OrangeX4/vscode-smart-ime)，英文公式快捷输入与 `Tab` 跳转参考了 [LaTeX Suite](https://github.com/artisticat1/obsidian-latex-suite)。

基于 [MIT 协议](LICENSE) 开源。
