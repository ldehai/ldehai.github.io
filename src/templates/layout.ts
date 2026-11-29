import { html, type HtmlValue, type SafeHtml } from '../lib/html.ts';
import { site } from '../site.ts';

export interface PageMeta {
  /** Page title; the site title is appended unless `fullTitle` is set */
  title?: string;
  fullTitle?: string;
  description?: string;
  /** Root-relative canonical path, e.g. /blog/ */
  path: string;
  /** Extra stylesheets (root-relative) */
  styles?: string[];
  /** Module scripts (root-relative) */
  scripts?: string[];
  /** Adds a modifier class on <body> for page-specific layout */
  bodyClass?: string;
  /** Nav item to mark as current */
  section?: string;
  ogType?: 'website' | 'article';
  /** Extra tags for <head>, e.g. a page-specific <meta> */
  headExtra?: HtmlValue;
}

export function layout(meta: PageMeta, content: HtmlValue): SafeHtml {
  const title = meta.fullTitle ?? (meta.title ? `${meta.title} | ${site.shortTitle}` : site.title);
  const description = meta.description ?? site.description;
  const canonical = `${site.url}${meta.path}`;
  return html`<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${meta.ogType ?? 'website'}">
<meta property="og:title" content="${meta.title ?? site.title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<link rel="alternate" type="application/atom+xml" title="${site.title}" href="/feed.xml">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/styles/site.css">
${(meta.styles ?? []).map((href) => html`<link rel="stylesheet" href="${href}">`)}
${(meta.scripts ?? []).map((src) => html`<script type="module" src="${src}"></script>`)}
${meta.headExtra ?? ''}
</head>
<body class="${meta.bodyClass ?? ''}">
<a class="skip-link" href="#main">跳到正文</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="site-name" href="/">ldehai</a>
    <nav aria-label="主导航">
      ${site.nav.map(
        (item) =>
          html`<a href="${item.href}"${item.href === meta.section ? html` aria-current="page"` : ''}>${item.label}</a>`
      )}
    </nav>
  </div>
</header>
<main id="main">
${content}
</main>
<footer class="site-footer">
  <div class="wrap footer-inner">
    <p>© ${new Date().getFullYear()} Andy</p>
    <p class="footer-links">
      <a href="${site.links.github}">GitHub</a>
      <a href="${site.links.email}">邮件</a>
      <a href="/feed.xml">订阅</a>
    </p>
  </div>
</footer>
</body>
</html>
`;
}
