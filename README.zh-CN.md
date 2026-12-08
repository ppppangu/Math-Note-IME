# Math Note IME

在 macOS 版 Obsidian 里用拼音输入 `mk` 或 `dm`，按一次回车就能写行内或块公式。光标离开公式时自动切回正文输入法。

[English](README.md)

## 安装

1. 使用 Obsidian 1.15.1 或更新版本，先安装 macism。可用 `command -v macism` 查询工具路径。[macism 安装说明](https://github.com/laishulu/macism)
2. 在同一个发布版本中下载 `main.js`、`manifest.json` 和 `styles.css`。在笔记库内新建 `.obsidian/plugins/math-note-ime/` 目录，把三个文件直接放进去。[最新发布版](https://github.com/ppppangu/imswitch_mathblock_obsidian/releases/latest)
3. 重新加载 Obsidian，在「设置 → 第三方插件」启用 **Math Note IME**。首次使用第三方插件时，按提示打开第三方插件开关。
4. 在插件设置的「输入法切换工具路径」填入第 1 步得到的路径。使用苹果简体拼音时，把「正文输入法」设为 `com.apple.inputmethod.SCIM.ITABC`，「英文输入法」设为 ABC 的 `com.apple.keylayout.ABC`。如使用其他输入法，可切到该输入法后在终端运行 `macism` 查看 ID。

插件在本机处理笔记和规则。它通过 Node.js 的 `execFile` 直接启动配置的 macism，使用 Obsidian 的权限，无需 shell。查询当前输入源时不传参数，切换时只传入目标输入源 ID。

## 使用

| 在正文中输入 | 结果 |
| --- | --- |
| 苹果拼音下按 `m k Enter x` | 得到 `$x$` |
| 在空段落按 `d m Enter x` | 得到三行，依次为 `$$`、`x`、`$$` |
| 用 `mk` 选“门口”，或用 `dm` 选“代码” | 所选汉字正常上屏 |
| 在“设”后手打一个半角空格 | 保留空格并切英文 |
| 用英文输入法在“设 x”后连打两个空格 | 留一个空格并切中文 |

英文直接键入 `mk`、`dm` 会在第二个字母后展开。公式内按 Tab 可跳过右括号或跳出公式，启用 LaTeX Suite 时优先处理它的片段和占位符。

首次安装默认开启 11 条预设，覆盖公式快捷输入、光标位置切换和中英混排。可在「规则」中新建规则、修改触发词、开关整组或单条规则，并用文件夹、笔记或标签限定范围。块公式触发词须位于词边界，右侧只剩空白。

## 从旧插件迁移

先停用 **IMSwitch in Math Block**。如需沿用设置，在启用新版前备份 `.obsidian/plugins/imswitch-mathblock/data.json`，再复制一份到 `.obsidian/plugins/math-note-ime/data.json`。

## 开发

使用 Node.js 22，依次运行 `npm ci`、`npm test` 和 `npm run package`。安装包在 `dist/`。[验收记录](docs/adaptive-ime-acceptance.md)

## 项目来源

中英混排规则参考了 [Smart IME](https://github.com/OrangeX4/vscode-smart-ime)，英文片段与 Tab 行为参考了 [LaTeX Suite](https://github.com/artisticat1/obsidian-latex-suite)。

Math Note IME 由 ppppangu 维护，改编自 cailurus 的 **IMSwitch in Math Block**（原 manifest 署名 XXM），保留原作 MIT 版权和许可声明。[上游项目与署名](docs/community-marketplace.md#原作者授权) · [MIT 许可证](LICENSE)
