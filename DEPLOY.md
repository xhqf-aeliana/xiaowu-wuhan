# 小武部署和验收

[正式站](https://xiaowu.new.tg/) 使用 Cloudflare Pages，跟踪 GitHub `main`。构建命令为 `python3 scripts/build.py`，输出目录为 `dist`。不要把生成的 `dist` 提交到 GitHub。

- Cloudflare Pages 首页按需加载图片与语音；`saig_receptionist_workbench.html` 保留为可单独打开的离线版。本地默认构建也保留完整单文件。
- 正式站当前可使用内置导览、路线、基本聊天和已收录问答。自由问答依赖另行配置的同源在线服务；不应把 HTML 回退响应当成 API 健康检查成功。

## 接通在线模型

正式站的自由问答使用 Pages Functions。确认 Cloudflare 账号为 Workers Free 后，在小武 Pages 项目的 **Production → Bindings** 添加名为 **AI** 的 Workers AI 绑定，在 Production 变量设 `XIAOWU_AI_ENABLED=1`，再重新部署当前 GitHub 版本。不要在浏览器或 GitHub 存入 API Key，也不要为了启用而升级付费。若该账号使用 Workers Paid，应先批准独立费用上限及相应保护，不要直接开放匿名调用。

先访问 `/api/chat/health`，确认是 JSON 且 `chat: true`。再在正式站连续提两个非预设问题验收。免费额度耗尽、未绑定或模型出错时，网页仍可退回内置导览。停用时删除启用变量并重新部署。在线模型接收本次问题和最近对话，用户不应在聊天中提交敏感信息。

后端离线检查（不调用模型、不产生用量）：`node --test scripts/test_chat_backend.mjs`。

## 改动验证

```shell
python -m pip install playwright
python -m playwright install chromium
python scripts/build.py
python scripts/smoke_mobile.py
```

想使用已安装的 Chromium 或 Edge，可传入 `--browser` 和浏览器程序路径。线上发布后，把命令中的 `COMMIT_SHA` 换成 GitHub 提交号：

```shell
python scripts/smoke_mobile.py --url https://xiaowu.new.tg/ --expect-revision COMMIT_SHA
```

线上检查会核对部署提交、首页体积与手机视口下的问答、行程、路线复制和地图交互。脚本模拟剪贴板，不会覆盖测试者的实际剪贴板。若线上未来改用自由问答后端，仍应分别回归在线回答和未连接时的内置回答。原 Vercel 部署示例保留在本文件下方，供独立部署参考。

---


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
