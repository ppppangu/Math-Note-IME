# 发版与社区目录上架清单

独立插件名为 **Math Note IME**，ID 为 `math-note-ime`，维护者为 `ppppangu`。原项目的市场条目使用 `imswitch-mathblock`。[原条目](https://community.obsidian.md/plugins/imswitch-mathblock)

## 上游归属与社区目录 Fork 审核

Math Note IME 改编自 cailurus 的 **IMSwitch in Math Block**（原 manifest 署名 XXM），按 MIT 协议保留原版权与许可声明。[上游源码](https://github.com/cailurus/imswitch_mathblock_obsidian) · [MIT 许可证](../../LICENSE)

Obsidian 社区目录对 Fork 有独立上架审核要求（即使上游为 MIT）。已在上游公开请求 cailurus 同意将该 fork 独立上架；提交社区目录时引用原作者同意回复，并在条目中将 cailurus 列为贡献者。[授权申请 #9](https://github.com/cailurus/imswitch_mathblock_obsidian/issues/9) · [官方 fork 政策](https://docs.obsidian.md/community-directory/developer-policies#Forks)

## 发布与登记

1. 在默认分支根目录保留 `README.md`、`LICENSE`、`manifest.json` 和完整源码。用 `npm ci`、`npm test`、`npm run build` 构建并检查产物。需要手动安装 ZIP 时，可在本地运行 `npm run package`，从 `dist/` 取用。
2. 推送与 manifest 版本相同的新标签。GitHub Actions 会测试并构建，为 `main.js`、`manifest.json` 和 `styles.css` 签发产物证明，再将三个文件上传到 Release 草稿。核对附件后填写更新说明，发布该 Release。[发版工作流](../../.github/workflows/release.yml) · [官方 GitHub Actions 指南](https://docs.obsidian.md/plugins/releasing/github-actions)
3. 取得授权后，用 Obsidian 账号登录社区目录并关联 GitHub，在 **Plugins → New plugin** 填入本仓库 URL，选择所有者，提交审核。在后台查看审核结果并完成发布。[目录提交入口](https://community.obsidian.md) · [账号与表单说明](https://docs.obsidian.md/community-directory/set-up-and-claim)
