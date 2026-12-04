/**
 * Page shell for the standalone LinguaMark site (https://linguamark.com).
 * Same base stylesheet as ldehai.com, but the product's own header, palette and footer.
 */
import { html, type HtmlValue, type SafeHtml } from '../lib/html.ts';
import type { PageMeta } from '../templates/layout.ts';
import { CHROME_STORE } from './stores.ts';

export const LM_ORIGIN = 'https://linguamark.com';
export const LM_AUTHOR_SITE = 'https://ldehai.com';
export const LM_EMAIL = 'mailto:ldehai@gmail.com';

const NAV = [
  { href: '/', label: '介绍' },
  { href: '/guide/', label: '上手练习' },
  { href: '/privacy/', label: '隐私政策' },
];

export function lmLayout(meta: PageMeta, content: HtmlValue): SafeHtml {
  const title = meta.fullTitle ?? (meta.title ? `${meta.title} | LinguaMark` : 'LinguaMark');
  const description = meta.description ?? '';
  const canonical = `${LM_ORIGIN}${meta.path}`;
  return html`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="LinguaMark">
<meta property="og:title" content="${meta.title ?? 'LinguaMark'}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta name="theme-color" content="#f5f1ea">
<link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png">
<link rel="apple-touch-icon" href="/icon-128.png">
<link rel="stylesheet" href="/styles/site.css">
<link rel="stylesheet" href="/styles/linguamark.css">
<link rel="stylesheet" href="/styles/lm-site.css">
${(meta.styles ?? []).map((href) => html`<link rel="stylesheet" href="${href}">`)}
${(meta.scripts ?? []).map((src) => html`<script type="module" src="${src}"></script>`)}
${meta.headExtra ?? ''}
</head>
<body class="page-lm lm-site ${meta.bodyClass ?? ''}">
<a class="skip-link" href="#main">跳到正文</a>
<header class="lm-site-header">
  <div class="wrap lm-site-header-inner">
    <a class="lm-brand" href="/"><img src="/icon-32.png" alt="" width="24" height="24">LinguaMark</a>
    <nav aria-label="主导航">
      ${NAV.map(
        (item) =>
          html`<a href="${item.href}"${item.href === meta.section ? html` aria-current="page"` : ''}>${item.label}</a>`
      )}
      <a class="lm-nav-install" href="${CHROME_STORE}">安装</a>
    </nav>
  </div>
</header>
<main id="main">
${content}
</main>
<footer class="lm-site-footer">
  <div class="wrap lm-site-footer-inner">
    <p>© ${new Date().getFullYear()} LinguaMark，作者 <a href="${LM_AUTHOR_SITE}">Andy</a></p>
    <p class="lm-site-footer-links">
      <a href="/privacy/">隐私政策</a>
      <a href="${LM_EMAIL}">反馈</a>
    </p>
  </div>
</footer>
</body>
</html>
`;
}
