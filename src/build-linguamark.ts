/**
 * Standalone LinguaMark site for https://linguamark.com: public-linguamark/ + the LinguaMark pages → dist-linguamark/
 *   bun src/build-linguamark.ts            build to ./dist-linguamark
 *   bun src/build-linguamark.ts --out=DIR  build elsewhere (used by tests)
 * Deployed by Cloudflare Pages (build command `bun run build:lm`, output directory `dist-linguamark`).
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { html } from './lib/html.ts';
import { loadMarkdownPage } from './lib/content.ts';
import { LM_ORIGIN, lmLayout } from './linguamark/layout.ts';
import { LINGUAMARK_COM } from './linguamark/target.ts';
import { linguamarkPage, linguamarkPrivacyPage } from './pages/linguamark.ts';
import { linguamarkGuidePage } from './pages/linguamark-guide.ts';

const ROOT = path.resolve(import.meta.dir, '..');
const STYLES = ['site.css', 'linguamark.css', 'linguamark-guide.css', 'lm-site.css'];

export interface BuildResult {
  outDir: string;
  pages: string[];
}

function notFoundPage() {
  return lmLayout(
    { path: '/404.html', title: '页面不存在', description: '这个页面不存在。', section: '' },
    html`
<section class="wrap lm-hero">
  <h1 class="lm-title">这个页面不存在</h1>
  <p class="lm-sub">链接可能已经失效。可以回到<a href="/">LinguaMark 介绍</a>，或者打开<a href="/guide/">上手练习页</a>。</p>
</section>`
  );
}

export async function buildLinguamark(outDir = path.join(ROOT, 'dist-linguamark')): Promise<BuildResult> {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  cpSync(path.join(ROOT, 'public-linguamark'), outDir, { recursive: true });
  mkdirSync(path.join(outDir, 'styles'), { recursive: true });
  for (const file of STYLES) cpSync(path.join(ROOT, 'src/styles', file), path.join(outDir, 'styles', file));

  const pages: string[] = [];
  const write = (urlPath: string, content: string) => {
    const file = urlPath.endsWith('/') ? `${urlPath}index.html` : urlPath;
    const target = path.join(outDir, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
    pages.push(urlPath);
  };

  const t = LINGUAMARK_COM;
  write(t.home, linguamarkPage(t).toString());
  write(t.guide, linguamarkGuidePage(t).toString());
  write(
    t.privacy,
    linguamarkPrivacyPage(loadMarkdownPage(path.join(ROOT, 'content/linguamark-privacy.md')).html, t).toString()
  );
  write('/404.html', notFoundPage().toString());

  const bundle = await Bun.build({
    entrypoints: [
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

  writeFileSync(
    path.join(outDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((p) => p !== '/404.html')
  .map((p) => `  <url><loc>${LM_ORIGIN}${p}</loc></url>`)
  .join('\n')}
</urlset>
`
  );
  return { outDir, pages };
}

if (import.meta.main) {
  const outArg = process.argv.find((a) => a.startsWith('--out='));
  const started = performance.now();
  const result = await buildLinguamark(outArg ? path.resolve(outArg.slice(6)) : undefined);
  console.log(
    `Built ${result.pages.length} pages to ${path.relative(process.cwd(), result.outDir) || '.'} in ${Math.round(performance.now() - started)}ms`
  );
}
