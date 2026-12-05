import type { Work } from '../../content/works.ts';
import type { Post } from '../lib/content.ts';
import { html, raw, type SafeHtml } from '../lib/html.ts';
import { site } from '../site.ts';
import { layout } from './layout.ts';

function workHref(work: Work): string | undefined {
  return work.page ? `/works/${work.id}/` : work.link?.href;
}

function workEntry(work: Work, headingLevel: 'h2' | 'h3'): SafeHtml {
  const href = workHref(work);
  const name = href ? html`<a href="${href}">${work.name}</a>` : html`${work.name}`;
  const heading = headingLevel === 'h2' ? html`<h2 class="work-name">${name}</h2>` : html`<h3 class="work-name">${name}</h3>`;
  return html`
  <article class="work" style="--work-color: ${work.color}">
    <div class="work-head">
      ${heading}
      <p class="work-kind">${work.kind}</p>
    </div>
    <p class="work-summary">${work.summary}</p>
    <dl class="work-specs">
      ${work.specs.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
      <div><dt>状态</dt><dd>${work.status}</dd></div>
    </dl>
    ${
      work.page
        ? html`<p class="work-more"><a href="${href}">查看 ${work.name} 介绍</a></p>`
        : work.link
          ? html`<p class="work-more"><a href="${work.link.href}">${work.link.label}</a></p>`
          : ''
    }
  </article>`;
}

function postList(posts: Post[], groupByYear: boolean): SafeHtml {
  if (!groupByYear) {
    return html`<ul class="post-list">${posts.map(postItem)}</ul>`;
  }
  const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))];
  return html`${years.map(
    (year) => html`
    <section class="year-group" aria-labelledby="y${year}">
      <h2 class="year" id="y${year}">${year}</h2>
      <ul class="post-list">${posts.filter((p) => p.date.startsWith(year)).map(postItem)}</ul>
    </section>`
  )}`;
}

function postItem(post: Post): SafeHtml {
  return html`<li class="post-item">
    <div class="post-item-body">
      <time datetime="${post.date}">${post.date}</time>
      <h3 class="post-item-title"><a href="${post.url}">${post.title}</a></h3>
      ${post.preview ? html`<p class="post-excerpt">${post.preview}</p>` : ''}
      ${
        post.hasMore
          ? html`<div class="post-actions">
        <button type="button" class="post-toggle" data-post-url="${post.url}" aria-expanded="false">显示全部</button>
        <a class="post-permalink" href="${post.url}">独立页</a>
      </div>
      <div class="post-full prose" hidden></div>`
          : ''
      }
    </div>
  </li>`;
}

export function homePage(works: Work[], posts: Post[]): SafeHtml {
  return layout(
    { path: '/', fullTitle: site.title, bodyClass: 'page-home', scripts: ['/scripts/blog-expand.js'] },
    html`
<section class="intro wrap">
  <h1 class="intro-name">Andy</h1>
  <p class="intro-lede">做了很多年嵌入式和分布式系统，现在是技术负责人。业余时间做自己每天都会用的工具，这里放着它们，以及这些年写下的技术笔记。</p>
  <p class="intro-links"><a href="${site.links.github}">GitHub</a><a href="${site.links.email}">写邮件给我</a></p>
</section>

<section class="wrap section" aria-labelledby="works-title">
  <div class="section-head">
    <h2 id="works-title">作品</h2>
    <a href="/works/">全部作品</a>
  </div>
  <div class="works">${works.map((w) => workEntry(w, 'h3'))}</div>
</section>

<section class="wrap section" aria-labelledby="posts-title">
  <div class="section-head">
    <h2 id="posts-title">文章</h2>
    <a href="/blog/">全部 ${posts.length} 篇</a>
  </div>
  ${postList(posts.slice(0, 5), false)}
</section>
`
  );
}

export function worksPage(works: Work[]): SafeHtml {
  return layout(
    { path: '/works/', title: '作品', section: '/works/', description: '我做的工具和产品。' },
    html`
<section class="wrap page-head">
  <h1>作品</h1>
  <p class="page-lede">自己需要、也天天在用的工具。有些还在开发中。</p>
</section>
<section class="wrap section">
  <div class="works">${works.map((w) => workEntry(w, 'h2'))}</div>
</section>`
  );
}

export function blogPage(posts: Post[]): SafeHtml {
  return layout(
    {
      path: '/blog/',
      title: '文章',
      section: '/blog/',
      description: '技术笔记与项目复盘：浏览器插件、词典工程、系统与移动端开发等。',
      scripts: ['/scripts/blog-expand.js'],
    },
    html`
<section class="wrap page-head">
  <h1>文章</h1>
  <p class="page-lede">技术笔记与项目复盘，按年份排列。</p>
</section>
<section class="wrap section">${postList(posts, true)}</section>`
  );
}

export function postPage(post: Post, newer?: Post, older?: Post): SafeHtml {
  return layout(
    {
      path: post.url,
      title: post.title,
      description: post.summary,
      section: '/blog/',
      ogType: 'article',
    },
    html`
<article class="wrap post">
  <header class="post-header">
    <h1>${post.title}</h1>
    <p class="post-meta"><time datetime="${post.isoDateTime}">${post.date}</time>${
      post.tags.length ? html`<span class="post-tags">${post.tags.map((t) => html`<span>${t}</span>`)}</span>` : ''
    }</p>
  </header>
  <div class="prose">${raw(post.html)}</div>
  <nav class="post-nav" aria-label="相邻文章">
    ${newer ? html`<a rel="next" href="${newer.url}"><span>较新</span>${newer.title}</a>` : html`<span></span>`}
    ${older ? html`<a rel="prev" href="${older.url}"><span>较早</span>${older.title}</a>` : ''}
  </nav>
</article>`
  );
}

export function aboutPage(bodyHtml: string): SafeHtml {
  return layout(
    { path: '/about/', title: '关于', section: '/about/' },
    html`
<article class="wrap post">
  <header class="post-header"><h1>关于</h1></header>
  <div class="prose">${raw(bodyHtml)}</div>
</article>`
  );
}

export function notFoundPage(): SafeHtml {
  return layout(
    { path: '/404.html', title: '页面不存在' },
    html`
<section class="wrap page-head">
  <h1>这个页面不存在</h1>
  <p class="page-lede">链接可能已经失效。可以从<a href="/">首页</a>进入，或者看看<a href="/blog/">全部文章</a>。</p>
</section>`
  );
}
