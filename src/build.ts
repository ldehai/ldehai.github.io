/**
 * Static site build: content/ + public/ → dist/
 *   bun src/build.ts            build to ./dist
 *   bun src/build.ts --out=DIR  build elsewhere (used by tests)
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { works } from '../content/works.ts';
import { loadMarkdownPage, loadPosts } from './lib/content.ts';
import { capitPage, capitPrivacyPage } from './pages/capit.ts';
import { linguamarkPage, linguamarkPrivacyPage } from './pages/linguamark.ts';
import { linguamarkGuidePage } from './pages/linguamark-guide.ts';
import { mikagoPage } from './pages/mikago.ts';
import { vesselPage } from './pages/vessel.ts';
import { atomFeed, sitemap } from './templates/feeds.ts';
import { aboutPage, blogPage, homePage, notFoundPage, postPage, worksPage } from './templates/pages.ts';

const ROOT = path.resolve(import.meta.dir, '..');

export interface BuildResult {
  outDir: string;
  pages: string[];
}

export async function build(outDir = path.join(ROOT, 'dist')): Promise<BuildResult> {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // Static files keep their paths (old image URLs such as /assets/x.png stay valid)
  cpSync(path.join(ROOT, 'public'), outDir, { recursive: true });
  cpSync(path.join(ROOT, 'src/styles'), path.join(outDir, 'styles'), { recursive: true });

  const pages: string[] = [];
  const write = (urlPath: string, content: string) => {
    const file = urlPath.endsWith('/') ? `${urlPath}index.html` : urlPath;
    const target = path.join(outDir, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
    if (urlPath.endsWith('/') || urlPath.endsWith('.html')) pages.push(urlPath);
  };

  const posts = loadPosts(path.join(ROOT, 'content/posts'));

  write('/', homePage(works, posts).toString());
  write('/works/', worksPage(works).toString());
  write('/works/linguamark/', linguamarkPage().toString());
  write('/works/linguamark/guide/', linguamarkGuidePage().toString());
  write('/works/linguamark/privacy/', linguamarkPrivacyPage(loadMarkdownPage(path.join(ROOT, 'content/linguamark-privacy.md')).html).toString());
  write('/works/capit/', capitPage().toString());
  write('/works/capit/privacy/', capitPrivacyPage(loadMarkdownPage(path.join(ROOT, 'content/capit-privacy.md')).html).toString());
  write('/works/vessel/', vesselPage().toString());
  write('/works/mikago/', mikagoPage().toString());
  write('/blog/', blogPage(posts).toString());
  posts.forEach((post, i) => write(post.url, postPage(post, posts[i - 1], posts[i + 1]).toString()));
  write('/about/', aboutPage(loadMarkdownPage(path.join(ROOT, 'content/about.md')).html).toString());
  write('/404.html', notFoundPage().toString());

  // Browser scripts are written in TS and bundled per page
  const bundle = await Bun.build({
    entrypoints: [
      path.join(ROOT, 'src/client/blog-expand.ts'),
      path.join(ROOT, 'src/client/linguamark-demo.ts'),
      path.join(ROOT, 'src/client/linguamark-guide.ts'),
    ],
    outdir: path.join(outDir, 'scripts'),
    target: 'browser',
    minify: true,
  });
  if (!bundle.success) {
    throw new AggregateError(bundle.logs, 'client bundle failed');
  }

  writeFileSync(path.join(outDir, 'feed.xml'), atomFeed(posts));
  writeFileSync(
    path.join(outDir, 'sitemap.xml'),
    sitemap(pages.filter((p) => p !== '/404.html'))
  );
  return { outDir, pages };
}

if (import.meta.main) {
  const outArg = process.argv.find((a) => a.startsWith('--out='));
  const started = performance.now();
  const result = await build(outArg ? path.resolve(outArg.slice(6)) : undefined);
  console.log(
    `Built ${result.pages.length} pages to ${path.relative(process.cwd(), result.outDir) || '.'} in ${Math.round(performance.now() - started)}ms`
  );
}
