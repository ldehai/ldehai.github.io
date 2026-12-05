import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { excerpt, parseFrontMatter, plainTextFromMarkdown, renderMarkdown } from './markdown.ts';

export interface Post {
  title: string;
  /** Calendar date as written in front matter, e.g. 2018-04-15 */
  date: string;
  /** Full timestamp for feeds, in the original authoring timezone (+08:00) */
  isoDateTime: string;
  slug: string;
  /** Root-relative URL, identical to the old Jekyll permalink: /YYYY/MM/DD/slug.html */
  url: string;
  tags: string[];
  /** Concise summary for meta description and Atom feed */
  summary: string;
  /** Longer preview (~300 chars) shown in blog lists before inline expansion */
  preview: string;
  /** True when the full post contains more text/media than `preview` */
  hasMore: boolean;
  html: string;
}

const POST_FILE = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/;

export function loadPosts(dir: string): Post[] {
  const posts = readdirSync(dir)
    .filter((f) => POST_FILE.test(f))
    .map((file) => {
      const [, , , , slug] = POST_FILE.exec(file)!;
      const { data, body } = parseFrontMatter(readFileSync(path.join(dir, file), 'utf8'));
      // Jekyll lets front matter override the filename date; permalinks follow front matter
      const fileDate = file.slice(0, 10);
      const dateTime = (data.date || fileDate).trim();
      const date = dateTime.slice(0, 10);
      const time = /\d{2}:\d{2}(:\d{2})?/.exec(dateTime)?.[0] ?? '00:00:00';
      const [y, m, d] = date.split('-');
      const summary = excerpt(body, 150);
      const preview = excerpt(body, 300);
      const html = renderMarkdown(body);
      const plainLen = plainTextFromMarkdown(body).length;
      const hasRichBlock = /<(?:h[2-6]|pre|img|table|blockquote|ul|ol)\b/i.test(html);
      return {
        title: data.title || slug,
        date,
        isoDateTime: `${date}T${time.length === 5 ? `${time}:00` : time}+08:00`,
        slug,
        url: `/${y}/${m}/${d}/${slug}.html`,
        tags: (data.tags || '').split(/\s+/).filter(Boolean),
        summary,
        preview,
        hasMore: plainLen > preview.length || hasRichBlock,
        html,
      } satisfies Post;
    });
  return posts.sort((a, b) => b.isoDateTime.localeCompare(a.isoDateTime));
}

export function loadMarkdownPage(file: string): { data: Record<string, string>; html: string } {
  const { data, body } = parseFrontMatter(readFileSync(file, 'utf8'));
  return { data, html: renderMarkdown(body) };
}
