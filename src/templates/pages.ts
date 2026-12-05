import type { Work } from '../../content/works.ts';
import type { Post } from '../lib/content.ts';
import { html, raw, type SafeHtml } from '../lib/html.ts';
import { site } from '../site.ts';
import { layout } from './layout.ts';

function workHref(work: Work): string | undefined {
  return work.page ? `/works/${work.id}/` : work.link?.href;
}

function statusClass(status: Work['status']): string {
  return status === '已发布' ? 'is-live' : 'is-wip';
}

function homeWorkCard(work: Work): SafeHtml {
  const href = workHref(work);
  const titleInner = html`${
    work.icon ? html`<img class="work-icon" src="${work.icon}" alt="" width="24" height="24" aria-hidden="true">` : ''
  }<span>${work.name}</span>`;
  const title = href ? html`<a href="${href}">${titleInner}</a>` : titleInner;
  const secondaryAction = work.actions?.[0];
  return html`
  <article class="home-work-card" style="--work-color: ${work.color}">
    ${
      work.preview
        ? html`<a class="home-work-media${work.preview.theme === 'dark' ? ' is-dark' : ''}" href="${href ?? '/works/'}">
      <img src="${work.preview.src}" alt="${work.preview.alt}" width="${work.preview.width}" height="${work.preview.height}" loading="lazy" decoding="async">
    </a>`
        : ''
    }
    <div class="home-work-body">
      <div class="work-eyebrow">
        <span class="work-status ${statusClass(work.status)}">${work.status}</span>
        <span class="work-kind">${work.kind}</span>
      </div>
      <h3 class="home-work-title">${title}</h3>
      <p class="home-work-summary">${work.summary}</p>
      <ul class="work-highlights">${work.highlights.map((item) => html`<li>${item}</li>`)}</ul>
      <div class="home-work-foot">
        ${href ? html`<a class="work-link-primary" href="${href}">查看介绍 →</a>` : ''}
        ${secondaryAction ? html`<a class="work-link-secondary" href="${secondaryAction.href}">${secondaryAction.label}</a>` : ''}
      </div>
    </div>
  </article>`;
}

function workShowcaseCard(work: Work): SafeHtml {
  const href = workHref(work);
  const titleInner = html`${
    work.icon ? html`<img class="work-icon is-lg" src="${work.icon}" alt="" width="30" height="30" aria-hidden="true">` : ''
  }<span>${work.name}</span>`;
  const title = href ? html`<a href="${href}">${titleInner}</a>` : titleInner;
  const secondaryActions = work.actions ?? (work.link && !work.page ? [work.link] : []);
  return html`
  <article class="work-showcase" style="--work-color: ${work.color}">
    <div class="work-showcase-copy">
      <div class="work-eyebrow">
        <span class="work-status ${statusClass(work.status)}">${work.status}</span>
        <span class="work-kind">${work.kind}</span>
      </div>
      <h3 class="work-showcase-title">${title}</h3>
      <p class="work-showcase-summary">${work.summary}</p>
      <ul class="work-highlights">${work.highlights.map((item) => html`<li>${item}</li>`)}</ul>
      <dl class="work-specs">
        ${work.specs.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
      </dl>
      <div class="work-actions">
        ${work.page && href ? html`<a class="work-btn-primary" href="${href}">查看介绍 →</a>` : ''}
        ${secondaryActions.map((a) => html`<a class="work-btn-link" href="${a.href}">${a.label}</a>`)}
      </div>
      ${
        work.relatedPost
          ? html`<p class="work-related"><span>相关复盘</span><a href="${work.relatedPost.href}">${work.relatedPost.label} →</a></p>`
          : ''
      }
    </div>
    ${
      work.preview
        ? html`<a class="work-stage${work.preview.theme === 'dark' ? ' is-dark' : ''}" href="${href ?? '#'}">
      <img src="${work.preview.src}" alt="${work.preview.alt}" width="${work.preview.width}" height="${work.preview.height}" loading="lazy" decoding="async">
    </a>`
        : ''
    }
  </article>`;
}

function workCompactCard(work: Work): SafeHtml {
  const href = workHref(work);
  const title = href ? html`<a href="${href}">${work.name}</a>` : html`${work.name}`;
  return html`
  <article class="work-compact" style="--work-color: ${work.color}">
    <div class="work-eyebrow">
      <span class="work-status ${statusClass(work.status)}">${work.status}</span>
      <span class="work-kind">${work.kind}</span>
    </div>
    <h3 class="work-compact-title">${title}</h3>
    <p class="work-showcase-summary">${work.summary}</p>
    <ul class="work-highlights">${work.highlights.map((item) => html`<li>${item}</li>`)}</ul>
    <dl class="work-specs">
      ${work.specs.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
    </dl>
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
  const featuredWorks = works.filter((w) => w.featured);
  const otherWorks = works.filter((w) => !w.featured);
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
    <h2 id="works-title">精选作品</h2>
    <a href="/works/">全部 ${works.length} 个作品</a>
  </div>
  <div class="home-works-grid">${featuredWorks.map(homeWorkCard)}</div>
  ${
    otherWorks.length
      ? html`<div class="home-works-more">
    <p>还有 ${otherWorks.length} 个开发中项目：${otherWorks.map((w, idx) => {
      const href = workHref(w);
      const sep = idx > 0 ? ' · ' : '';
      return href ? html`${sep}<a href="${href}">${w.name}</a>` : html`${sep}<span>${w.name}</span>`;
    })}</p>
    <a href="/works/">进入作品展厅 →</a>
  </div>`
      : ''
  }
</section>

<section class="wrap section" aria-labelledby="posts-title">
  <div class="section-head">
    <h2 id="posts-title">最近文章</h2>
    <a href="/blog/">全部 ${posts.length} 篇</a>
  </div>
  ${postList(posts.slice(0, 5), false)}
</section>
`
  );
}

export function worksPage(works: Work[]): SafeHtml {
  const published = works.filter((w) => w.status === '已发布');
  const systems = works.filter((w) => w.status !== '已发布' && w.preview);
  const incubating = works.filter((w) => w.status !== '已发布' && !w.preview);
  const wipCount = works.length - published.length;
  return layout(
    { path: '/works/', title: '作品', section: '/works/', description: '我做的工具和系统项目：浏览器插件、macOS 效率工具、AI Agent 沙箱与分布式基础设施。' },
    html`
<section class="wrap page-head">
  <h1>作品</h1>
  <p class="page-lede">自己需要、也天天在用的工具与系统项目。已发布的可以直接安装使用，其余仍在持续打磨。</p>
  <p class="works-summary-bar" aria-label="作品概览">
    <span>共 ${works.length} 个作品</span>
    <span class="works-summary-sep" aria-hidden="true">·</span>
    <span class="work-status is-live">${published.length} 个已发布</span>
    <span class="works-summary-sep" aria-hidden="true">·</span>
    <span class="work-status is-wip">${wipCount} 个开发中</span>
  </p>
</section>

${
  published.length
    ? html`<section class="wrap section" aria-labelledby="works-published">
  <div class="section-head">
    <h2 id="works-published">已发布</h2>
    <span class="section-note">可直接安装使用</span>
  </div>
  <div class="work-showcase-list">${published.map(workShowcaseCard)}</div>
</section>`
    : ''
}

${
  systems.length
    ? html`<section class="wrap section" aria-labelledby="works-systems">
  <div class="section-head">
    <h2 id="works-systems">开源系统</h2>
    <span class="section-note">开发中 · 源码已公开</span>
  </div>
  <div class="work-showcase-list">${systems.map(workShowcaseCard)}</div>
</section>`
    : ''
}

${
  incubating.length
    ? html`<section class="wrap section" aria-labelledby="works-incubating">
  <div class="section-head">
    <h2 id="works-incubating">孵化中</h2>
    <span class="section-note">早期打磨</span>
  </div>
  <div class="work-compact-list">${incubating.map(workCompactCard)}</div>
</section>`
    : ''
}`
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
