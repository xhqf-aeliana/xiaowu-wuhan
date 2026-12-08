# 小武 v91 · 从 GitHub 部署到 Vercel

## 第一次上传

登录 GitHub，创建一个空仓库。可以命名为 `xiaowu-wuhan`，并选择 Private。创建时将 README、`.gitignore` 和 License 初始化选项留空，保留本项目里的文件。复制新仓库的 HTTPS 地址。[GitHub 上传本地项目的说明](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

解压本项目。在包含 `vercel.json` 的目录打开 PowerShell，把下方的仓库地址换成自己的地址后执行。Git 初次提交如果提示缺少身份，用 `git config user.name` 和 `git config user.email` 为该仓库设置自己的 GitHub 名称和已关联的提交邮箱。Git 推送时按提示登录 GitHub。

```powershell
git init -b main
git add .
git commit -m "导入小武 v91"
git remote add origin https://github.com/YOUR_ACCOUNT/xiaowu-wuhan.git
git push -u origin main
```

## 导入 Vercel 并保存网址

在 Vercel 的 **Add New → Project** 中选择 **Import Git Repository**，连接 GitHub 并选择这个仓库。Root Directory 选择仓库根目录。项目里的 `vercel.json` 已配置 Other 框架、`python3 scripts/build.py` 构建命令和 `dist` 输出目录。点击 **Deploy**。[Vercel 部署 GitHub 项目](https://vercel.com/docs/git/vercel-for-github) · [Vercel 构建环境](https://vercel.com/docs/builds/build-image)

部署完成后，在项目的 **Settings → Domains** 复制指向 Production 的 `*.vercel.app` 域名。这个项目域名会指向最新的正式部署。需要使用已有的自有域名时，也可以在同一个页面添加，再按 Vercel 的提示配置 DNS。[Vercel 域名说明](https://vercel.com/docs/domains/working-with-domains)

## 以后更新

在本项目修改 `src` 里的页面和功能，或替换 `assets` 里的图片和语音。提交并推送到 `main` 后，Vercel 自动构建和发布，访客继续使用同一个正式域名。需要在线预览改动时，可以先推到其他分支。[Vercel Git 自动部署说明](https://vercel.com/docs/git)

```powershell
git add .
git commit -m "更新小武网站"
git push
```

公开站点可以使用导览、照片、行程、内置问答和内置播报。自由问答、即时男声和本地普通话识别需要可访问的 HTTPS 接待服务。服务就绪后，在 `vercel.json` 配置 `/api/:path*` 到对应后端的 `/api/:path*`。后端应接受实际站点来源，生成实时音频与读取音频应使用同一后端实例。本机源码及接待服务用法见 `README.md`。[Vercel 外部转发说明](https://vercel.com/docs/routing/rewrites)
