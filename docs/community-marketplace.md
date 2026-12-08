# 社区目录提交

独立插件名为 **Math Note IME**，ID 为 `math-note-ime`，维护者为 `ppppangu`。原项目的市场条目使用 `imswitch-mathblock`。[原条目](https://community.obsidian.md/plugins/imswitch-mathblock)

## 原作者授权

已在上游公开请求 cailurus 同意将该 fork 独立上架。提交目录时引用原作者明确同意的回复，并在新条目把 cailurus 列为贡献者。[授权申请 #9](https://github.com/cailurus/imswitch_mathblock_obsidian/issues/9) · [官方 fork 政策](https://docs.obsidian.md/community-directory/developer-policies#Forks)

## 发布与登记

1. 在默认分支根目录保留 `README.md`、`LICENSE`、`manifest.json` 和完整源码。用 `npm ci`、`npm test`、`npm run package` 构建并检查产物。
2. 推送与 manifest 版本相同的标签，如 `1.1.4`。GitHub Actions 会测试并构建、签发产物证明、创建 Release 草稿并上传 `main.js`、`manifest.json`、`styles.css` 和手动安装 ZIP。核对附件后填写更新说明，发布该 Release。[发版工作流](../.github/workflows/release.yml) · [官方 GitHub Actions 指南](https://docs.obsidian.md/plugins/releasing/github-actions)
3. 取得授权后，用 Obsidian 账号登录社区目录并关联 GitHub，在 **Plugins → New plugin** 填入本仓库 URL，选择所有者，提交审核。在后台查看审核结果并完成发布。[目录提交入口](https://community.obsidian.md) · [账号与表单说明](https://docs.obsidian.md/community-directory/set-up-and-claim)
