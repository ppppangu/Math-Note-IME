# 独立上架 Obsidian 社区插件目录

核验日期为 2026-12-08。ppppangu 计划以 **Math Note IME**、插件 ID `math-note-ime` 和版本 `1.1.4` 独立发布。第一步是在上游仓库取得 cailurus 对独立上架的公开书面同意。原项目的 MIT 许可证允许修改和分发代码，Obsidian 的目录政策另有针对 fork 的准入条件。[上游 MIT 许可证](https://github.com/cailurus/imswitch_mathblock_obsidian/blob/1.1.0/LICENSE) · [Obsidian 对 fork 的规定](https://docs.obsidian.md/community-directory/developer-policies#Forks)

2026-12-08 按 `math-note-ime` 和 `Math Note IME` 核对公开目录清单，未发现 ID 或名称相同的已登记条目。名称可用性在正式提交时由目录再次校验。仓库首页 README 末尾已写明独立版名称及原项目来源。[公开登记清单](https://github.com/obsidianmd/obsidian-releases/blob/master/community-plugins.json) · [GitHub README 署名](https://github.com/ppppangu/imswitch_mathblock_obsidian/blob/main/README.md#project-origin)

## 原项目与授权记录

| 核对项 | 公开记录 |
| --- | --- |
| 现有市场条目 | **IMSwitch in Math Block**，ID 为 `imswitch-mathblock`，公开作者为 cailurus。核验时目录显示当前版本 **1.0.6**，更新日期为 2025-03-27。[官方条目](https://community.obsidian.md/plugins/imswitch-mathblock) |
| 原仓库与最近一次发布 | 登记仓库是 `cailurus/imswitch_mathblock_obsidian`。cailurus 于 2026-12-08 合并了 #7、#8，当日北京时间 12:12 发布 **1.1.0**。目录定期检查 GitHub Release，两处显示的版本可能有时间差。[上游发布](https://github.com/cailurus/imswitch_mathblock_obsidian/releases/tag/1.1.0) · [PR #8](https://github.com/cailurus/imswitch_mathblock_obsidian/pull/8) · [目录更新机制](https://docs.obsidian.md/community-directory/manage-entry) |
| 本项目的来源 | GitHub 将 `ppppangu/imswitch_mathblock_obsidian` 标为上述仓库的公开 fork。上游 manifest 的作者名为 XXM，MIT 版权署名为 `Copyright (c) 2025 More Z.`。分发包含其代码或实质部分的副本时，须附上版权及许可声明。[本项目](https://github.com/ppppangu/imswitch_mathblock_obsidian) · [上游 manifest](https://github.com/cailurus/imswitch_mathblock_obsidian/blob/1.1.0/manifest.json) · [许可证原文](https://github.com/cailurus/imswitch_mathblock_obsidian/blob/1.1.0/LICENSE) |
| 能核实的公开表态 | 上游 README 欢迎提 issue 和 PR，cailurus 也在当天用中文答复了 #5 的功能建议。在本次查到的上游公开 issue、PR 和评论中，未找到明确同意 ppppangu 将该 fork 作为独立插件上架的回复。[上游贡献说明](https://github.com/cailurus/imswitch_mathblock_obsidian/blob/1.1.0/README.md#contributing) · [维护者在 #5 的回复](https://github.com/cailurus/imswitch_mathblock_obsidian/issues/5#issuecomment-7505077531) · [全部 issue 与 PR 记录](https://api.github.com/repos/cailurus/imswitch_mathblock_obsidian/issues?state=all) |

目录允许的另一种情形要求能证明原作者无法联系，且项目至少六个月没有更新。满六个月后还须联系原作者，给对方 30 天公开回应。上游今天发布了新版本，因此当前应走公开授权路线。两种情形都要求在新项目中将原作者列为贡献者。[官方 fork 政策](https://docs.obsidian.md/community-directory/developer-policies#Forks)

## 可复制的上游授权申请

建议在原仓库单开一个 issue，便于审核人员查看原作者回复的永久链接。下面是一份尚待发送的草稿。[上游新建 issue](https://github.com/cailurus/imswitch_mathblock_obsidian/issues/new)

**标题**　请求授权将基于 IMSwitch in Math Block 的 Math Note IME 独立上架

> cailurus 你好，我是 ppppangu。我在你的 IMSwitch in Math Block 基础上增加了中文拼音回车进入公式、公式 Tab 跳转，以及按笔记范围配置的中英输入规则。感谢你做的输入法切换插件。
>
> 我想把 `ppppangu/imswitch_mathblock_obsidian` 作为独立维护的 fork，以 Math Note IME（`math-note-ime`）为名称和 ID 提交并发布到 Obsidian Community 社区目录。我会保留原 MIT 版权和许可声明，在 README 末尾注明改编自 cailurus（XXM）的原作，并在社区目录将你列为贡献者。
>
> 如果你同意，能否在此公开回复“我同意 ppppangu 将这个 fork 以 Math Note IME（math-note-ime）的名义独立提交并发布到 Obsidian Community 社区目录”？我会在提交时引用这条回复。如对命名或署名有偏好，也请告诉我。

GitHub README、独立版源码和 Release 附件可以预先准备。公开书面同意用于这个 fork 在 Obsidian 社区目录的独立登记。[目录政策](https://docs.obsidian.md/community-directory/developer-policies#Forks)

## 独立候选的发布文件

独立分支为 `release/math-note-ime`，仓库根目录的 manifest 使用 `math-note-ime`、`Math Note IME` 和 `1.1.4`，维护者为 `ppppangu`。首个独立候选支持 Obsidian 1.15.1 起的桌面版。仓库名可继续使用 `ppppangu/imswitch_mathblock_obsidian`。[候选 manifest](../manifest.json) · [兼容版本表](../versions.json)

在独立分支运行下列命令即可产出三个市场附件和手动安装 ZIP。发布前，把测试过的独立分支合入 GitHub 默认分支，用同一个提交创建标签和 Release。[本项目打包脚本](../scripts/package.mjs) · [官方提交要求](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin)

```sh
npm ci
npm test
npm run package
npm run test:editor
```

| GitHub Release 附件名 | 本地文件 |
| --- | --- |
| `main.js` | `dist/math-note-ime/main.js` |
| `manifest.json` | `dist/math-note-ime/manifest.json` |
| `styles.css` | `dist/math-note-ime/styles.css` |
| 可选手动安装包 | `dist/math-note-ime-1.1.4.zip` |

## 取得授权后的上架步骤

1. **确认新身份。** 在官方目录复核名称与 ID。显示名须唯一，插件 ID 也须唯一，仅用小写字母和连字符，不含 `obsidian`，也不能以 `plugin` 结尾。在默认分支根目录的 `manifest.json` 写入最终名称、ID、版本、实际维护者和经过验证的最低 Obsidian 版本。本插件调用系统输入法工具，应保留 `isDesktopOnly: true`。[官方目录](https://community.obsidian.md/plugins) · [Manifest 规范](https://docs.obsidian.md/Reference/Manifest) · [插件提交要求](https://docs.obsidian.md/community-directory/submission-requirements-for-plugins)
2. **写清来源与使用条件。** 根目录提供 README、LICENSE 和 manifest。在 README 说明所需的本机输入法工具及用途，在末尾写明改编自 cailurus（XXM）的 IMSwitch in Math Block，附上原仓库和公开授权回复链接。分发文件保留上游及其他复用代码的许可声明。[开发者政策](https://docs.obsidian.md/community-directory/developer-policies)
3. **准备 GitHub Release。** 把可构建的源码和准确的 manifest 合入提交仓库的默认分支，运行 `npm ci`、`npm test`、`npm run package`。从同一提交创建标签 `1.1.4` 及 Release 草稿，标签与 manifest 的 `version` 必须逐字相同。将 **main.js、manifest.json、styles.css** 分别作为附件上传后发布。本项目使用了 CSS。ZIP 可额外提供给手动安装者，客户端从 Release 单独下载这三个文件。[官方发布说明](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin) · [本项目打包脚本](../scripts/package.mjs)
4. **由仓库所有者提交。** 用 Obsidian 账号登录 Community，在个人资料的 **GitHub → Connect** 绑定仓库所有者账号。目录通过 GitHub 公开资料的只读访问核验仓库归属。在 **Plugins → New plugin** 填写现有仓库 `https://github.com/ppppangu/imswitch_mathblock_obsidian`，选择 Owner，确认开发者政策及后续维护承诺，再提交。在条目管理页使用 **Add contributor** 给 cailurus 署名。现行入口是 Community 开发者后台，旧的 GitHub 目录提交队列已迁入该站。[账号与表单说明](https://docs.obsidian.md/community-directory/set-up-and-claim) · [目录贡献者署名](https://docs.obsidian.md/community-directory/manage-entry#Credit%20a%20contributor) · [官方迁移公告](https://obsidian.md/blog/future-of-plugins/)
5. **确认可以安装。** 后台会检查 manifest、Release 附件、源码和构建产物是否一致。按错误提示修复后递增版本并发布新的 Release。处理所有阻断错误并在后台选择 **Publish**，再从 Obsidian 的社区插件浏览器按新名称安装复验。后续正式更新直接发新 Release，每个版本都会重新扫描。[提交与发布](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin) · [检查结果与重新扫描](https://docs.obsidian.md/community-directory/manage-entry)

## 发布说明草稿

**Math Note IME 1.1.4**

- 使用拼音按一次回车建立行内或块公式，保留中文选词。英文片段支持直接触发。
- 11 条预设默认全部开启，涵盖公式、光标位置和中英混排。各库可分别调整开关、顺序、触发词和笔记范围。
- macOS 桌面版需要用户自行安装 macism。与 LaTeX Suite 同开时优先使用其片段和 Tab 占位符。
- 本项目改编自 cailurus 维护、原 manifest 署名 XXM 的 IMSwitch in Math Block，沿用其 MIT 许可证。[原仓库](https://github.com/cailurus/imswitch_mathblock_obsidian)

## 已安装原版或试用版的用户

原插件的已安装用户继续跟随 `imswitch-mathblock` 的更新，切换到 Math Note IME 需要另行安装和启用。Obsidian 按插件目录读取设置。默认配置下，旧文件是 `.obsidian/plugins/imswitch-mathblock/data.json`，新版使用 `.obsidian/plugins/math-note-ime/data.json`。迁移前备份旧文件并停用原插件，避免两款插件同时切换输入法。在新插件设置中核对英文输入源、正文输入源和工具路径。如需沿用兼容试用版的规则，先停用两个插件并备份原文件，将旧 `data.json` 复制到新目录，再启用 Math Note IME。上游 1.1.0 新增的个别选项需按独立版支持的字段分别核对。[Obsidian 设置文件 API](https://github.com/obsidianmd/obsidian-developer-docs/blob/main/en/Reference/TypeScript%20API/Plugin/loadData.md) · [上游升级说明](https://github.com/cailurus/imswitch_mathblock_obsidian/blob/1.1.0/README.md#upgrading) · [目录关于标识符的说明](https://docs.obsidian.md/community-directory/faq)

若未来希望让原有用户直接收到这些功能，可向上游发 PR，由 cailurus 合入原仓库后发布新版本。届时应基于上游最新代码适配，覆盖 1.1.0 的价格与公式判定、输入源读取、Vim 行为及设置兼容性。旧条目从登记的上游仓库下载对应版本。若双方决定移交旧条目，目录所有者可在后台转移管理权。要变更条目指向的 GitHub 仓库，须在官方 Discord 的 `#community-directory` 提供新旧仓库地址和原作者授权情况，由管理员处理。[上游 1.1.0 变更](https://github.com/cailurus/imswitch_mathblock_obsidian/releases/tag/1.1.0) · [所有权移交](https://docs.obsidian.md/community-directory/manage-entry#Transfer%20ownership) · [仓库迁移说明](https://docs.obsidian.md/community-directory/faq)
