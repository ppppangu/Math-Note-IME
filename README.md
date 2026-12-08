# Math Note IME

在 Markdown 正文用中文拼音打 `mk`，按一次回车，接着打 `x`，得到 `$x$`。选“门口”会保留汉字。在空段落打 `dm` 并回车可进入块公式。英文直接输入沿用 LaTeX Suite 的片段行为，`mk` 和 `dm` 默认开启，打完第二个字母就展开。

## 安装与试用

Math Note IME 由 ppppangu 维护，在 macOS 桌面版 Obsidian 上运行。本次独立版以 Obsidian 1.15.1 为支持起点。

1. 安装 [macism](https://github.com/laishulu/macism)，在终端运行 `command -v macism` 确认路径。插件在编辑器内判断上屏文字，查询输入源时无参数调用 macism，切换时传入目标输入源 ID。
2. 将独立版 ZIP 解压到库的 `.obsidian/plugins/`。入口路径应为 `.obsidian/plugins/math-note-ime/main.js`，在「设置 → 第三方插件」中启用 **Math Note IME**。
3. 使用苹果简体拼音时，将「正文输入法」设为 `com.apple.inputmethod.SCIM.ITABC`，英文设为 `com.apple.keylayout.ABC`。选择输入源后运行 `macism` 可以查询本机的实际 ID。

**从 IMSwitch in Math Block 切换。** 如果本库启用了 `imswitch-mathblock`，先停用它，让一款插件负责系统切换。要沿用旧设置，可在首次启用新插件前备份 `.obsidian/plugins/imswitch-mathblock/data.json`，再复制一份到 `.obsidian/plugins/math-note-ime/data.json`。Math Note IME 会读取原来的三个设置和兼容试用版保存的规则树。全新安装从 11 条全开的预设开始。

| 操作 | 笔记原文 |
| --- | --- |
| 苹果简体拼音下按 `m k Enter x` | `$x$` |
| 在空段落按 `d m Enter x` | 三行依次为 `$$`、`x`、`$$` |
| 用 `mk` 选“门口”，或用 `dm` 选“代码”“对面” | 选中的中文 |
| 粘贴 `mk`，再独立按回车 | `mk` 后正常换行 |

英文输入无需回车。按 `m k x` 后原文是 `${}x{}$`，两侧的空花括号来自 LaTeX Suite 的模板。按 Tab 到公式外。空段落按 `d m x` 得到相同的三行块公式，Tab 到下一行。两款插件同开时优先沿用 LaTeX Suite 已展开的模板和光标。[LaTeX Suite 1.14.6 的默认片段](https://github.com/artisticat1/obsidian-latex-suite/blob/1.14.6/src/default_snippets.js)

新安装时，3 个预定义组的 11 条规则全部开启，适用于全库 Markdown 笔记，包括长英文笔记。已有规则树的库升级时保留各组和单条规则的勾选。要缩小范围，点「公式快捷输入」组的铅笔，在「适用范围」填写文件夹、笔记或标签。中文回车和英文直输各有独立的开关和触发词。LaTeX Suite 自己配置的片段由它的设置管理。

公式中的 Tab 优先执行 LaTeX Suite 已配置的片段、占位符和矩阵快捷键。例如在公式中键入 `par` 后按 Tab，默认片段会展开分式并选中 `y`，再按 Tab 会选中 `x`，Shift+Tab 可以返回。单独启用本插件也能用 Tab 跳过右括号和公式边界。块公式下方已有正文时，光标进入下一行。普通正文保留 Obsidian 的 Tab 缩进行为。[LaTeX Suite 默认键位](https://github.com/artisticat1/obsidian-latex-suite/blob/1.14.6/src/latex_suite.ts)

块公式要求触发词位于词边界，右侧只剩空白。段落或任务行已有内容时保留前文，在下一行开始块公式。展开是一次独立编辑，立即撤销会还原触发词。输入法提交识别依赖编辑器收到的回车、组词结果和实际写入位置，证据不足时保留原文。

## 设置

| 原设置 | 初始值 |
| --- | --- |
| 英文输入法 | `com.apple.keylayout.ABC` |
| 正文输入法 | `com.tencent.inputmethod.wetype.pinyin` |
| 输入法切换工具路径 | `/opt/homebrew/bin/macism` |

「规则」中有公式快捷输入、按光标位置切换和中英混排三组预设。箭头控制展开，开关控制启停。关闭父级后，各子项的勾选和顺序会保存在当前库中。

点「＋ 自定义规则」可配置事件、条件和动作。例如保留预填的“回车提交 `blk` → 插入块公式并切英文”，新建「数学课」组，在适用范围的文件夹中填 `课程/数学/`。范围也支持笔记、标签和排除项。先判断暂停条件，再从「我的规则」开始按树的顺序取第一个匹配项。「试规则」可输入示例笔记和手势，查看胜出的规则及预计动作。

表单和「编辑规则文本」使用相同的 `on / when / then` 数据。条件支持嵌套的 `and / or / !`、字段比较和语法范围前缀。动作支持行内或块公式、收起双空格、插入自定义文字并定位光标、保持或切换输入源。输入错误会在保存前标出字段。完整提交示例见[已确认的需求](docs/adaptive-ime-requirements.md)。

「更多选项」提供逗号分隔的语法范围前缀、字符检测间隔、文件与 Vim 暂停条件及提示。默认字符检测间隔为 2000 毫秒。「纯英文笔记超过阈值时暂停」默认关闭。打开后，全文均为 Latin-1 且超过 100 个字符时暂停，计数跳过换行。阈值 `-1` 也可关闭检测。笔记含 `DISABLE_SMART_IME`、Vim 处于普通模式时也会暂停。命令面板提供「切换中英文」和「查看光标处区域」。

### 试中英文空格

在正文先用拼音选出“设”，再手打一个半角空格，接着输入 `x`。此时应是 ABC。连打两个半角空格，应得到 `设 x ` 并回到中文。这个手势要求两个空格连续输入、空格前是 Latin-1 字符、当前行左侧已有汉字。纯英文行保留两格。可在「更多选项」开启状态栏的中／英提示。

## 开发与验收

使用 Node.js 22 和系统的 `zip`。入口源码在 `src/main.js`。构建会把 json-logic-js 和它的许可证打入 `main.js`，CodeMirror 使用 Obsidian 提供的版本。

```sh
npm ci
npm test
npm run package
```

安装目录和 ZIP 位于 `dist/`。在 Mac 上运行 `npm run test:editor` 可在隐藏的 Obsidian 测试库中复验组词事件、英文片段、Tab 和连续公式。末尾可传入 LaTeX Suite 发布 ZIP，以覆盖两款插件同开。在装有 Obsidian、苹果简体拼音、macism 和命令行开发工具的 Mac 上，以下命令用临时库测试实际按键。运行时请留出键盘，终端需有发送键盘事件的辅助功能权限。提供 LaTeX Suite 的发布 ZIP 可同时测试两款插件。也可用 `MACISM_PATH` 指定工具路径。

```sh
npm run test:mac
npm run test:mac -- /path/to/obsidian-latex-suite.zip
```

从 1.0.6 复制的设置会保留两个输入源与工具路径。早期试用版的英文片段会补到原公式组中，自定义规则、勾选与顺序继续保留。

安装、迁移、默认规则及实测结果见[验收记录](docs/adaptive-ime-acceptance.md)。社区目录的登记、原作者授权和发布操作见[独立上架方案](docs/community-marketplace.md)。

![原版公式区域切换演示](ime_switch_demo.gif)

本项目沿用 [MIT 许可证](LICENSE)。

## Project origin

中英混排规则的设计参考了 OrangeX4 的 Smart IME，英文公式片段及 Tab 行为参考了 artisticat1 的 LaTeX Suite。[Smart IME](https://github.com/OrangeX4/vscode-smart-ime) · [LaTeX Suite](https://github.com/artisticat1/obsidian-latex-suite)

**Math Note IME** 基于 cailurus 维护、原 manifest 署名 XXM 的 Obsidian 插件 **IMSwitch in Math Block** 改编。原作采用 MIT 许可证，原版权声明保存在本仓库的 `LICENSE` 中。[原项目](https://github.com/cailurus/imswitch_mathblock_obsidian) · [原项目许可证](https://github.com/cailurus/imswitch_mathblock_obsidian/blob/main/LICENSE)
