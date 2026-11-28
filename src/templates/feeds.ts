import type { Post } from '../lib/content.ts';
import { escapeHtml } from '../lib/html.ts';
import { site } from '../site.ts';

/** Feed readers need absolute URLs: turn root-relative src/href into https://ldehai.com/... */
function absolutize(markup: string): string {
  return markup.replace(/(src|href)="\/(?!\/)/g, `$1="${site.url}/`);
}

export function atomFeed(posts: Post[]): string {
  const updated = posts[0]?.isoDateTime ?? new Date().toISOString();
  const entries = posts
    .map(
      (p) => `  <entry>
    <title>${escapeHtml(p.title)}</title>
    <link href="${site.url}${p.url}" rel="alternate" type="text/html"/>
    <id>${site.url}${p.url}</id>
    <published>${p.isoDateTime}</published>
    <updated>${p.isoDateTime}</updated>
    <summary>${escapeHtml(p.summary)}</summary>
    <content type="html">${escapeHtml(absolutize(p.html))}</content>
  </entry>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeHtml(site.title)}</title>
  <subtitle>${escapeHtml(site.description)}</subtitle>
  <link href="${site.url}/feed.xml" rel="self" type="application/atom+xml"/>
  <link href="${site.url}/" rel="alternate" type="text/html"/>
  <id>${site.url}/</id>
  <updated>${updated}</updated>
  <author><name>${escapeHtml(site.author.name)}</name><email>${site.author.email}</email></author>
${entries}
</feed>
`;
}

export function sitemap(paths: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join('\n')}
</urlset>
`;
}
