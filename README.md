# ldehai.com

Andy 的个人网站：作品展示与技术笔记。用 TypeScript 写的静态站点生成器，Bun 运行，GitHub Actions 发布到 GitHub Pages。

## 常用命令

```bash
bun install        # 安装依赖
bun run dev        # 本地预览 http://localhost:4000 ，改动后自动重新构建
bun run build      # 构建到 dist/
bun run check      # 类型检查 + 测试
```

## 目录

```text
content/
  posts/*.md        文章（文件名 YYYY-MM-DD-slug.md，网址 /YYYY/MM/DD/slug.html）
  works.ts          作品列表（首页和 /works/）
  about.md          关于页
public/             原样复制到网站根目录（图片、favicon、CNAME）
src/
  build.ts          构建入口
  dev.ts            本地预览服务器
  site.ts           站点设置（标题、链接、导航）
  lib/              Markdown、模板、内容读取
  templates/        页面模板与 RSS / sitemap
  pages/            独立产品页（如 LinguaMark）
  client/           浏览器端脚本（TypeScript，构建时打包）
  styles/           CSS
tests/site.test.ts  构建产物检查：旧网址、死链、页面元信息、RSS
```

## 写一篇新文章

在 `content/posts/` 新建 `2026-12-01-my-post.md`：

```markdown
---
title: "文章标题"
date: 2026-12-01 20:00:00
tags: 标签一 标签二
---

正文……
```

## 加一个作品

在 `content/works.ts` 里加一项。需要独立介绍页时设 `page: true`，并在 `src/pages/` 写页面、在 `src/build.ts` 里注册。

## 发布

推送到 `master` 后，`.github/workflows/deploy.yml` 会先跑 `bun run check`，通过后构建并发布。仓库 Settings → Pages 的 Source 需要设为 **GitHub Actions**。
