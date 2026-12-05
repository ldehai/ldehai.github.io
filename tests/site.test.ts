import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.ts';
import { escapeHtml, html, raw } from '../src/lib/html.ts';
import { excerpt, parseFrontMatter } from '../src/lib/markdown.ts';
import { DEMO_PARAGRAPHS, DEMO_WORDS, parseDemoParagraph } from '../src/pages/linguamark-data.ts';

/** Permalinks the old Jekyll site served; they are linked from elsewhere and must keep working */
const LEGACY_POST_URLS = [
  '/2013/06/13/ios-app-database-version-control.html',
  '/2013/07/15/free-design.html',
  '/2013/09/22/pyinstaller-matplotlib-scipy.html',
  '/2013/11/02/file-already-exists-but-should-not-pyconfig.html',
  '/2013/11/08/how-framer-works.html',
  '/2013/11/12/embedded-image-with-base64.html',
  '/2015/10/18/ios-beginner-guide.html',
  '/2015/10/20/android-support-library.html',
  '/2015/11/03/mongodb-introduction.html',
  '/2016/11/30/write-with-gitbook.html',
  '/2017/05/13/how-to-use-mydocument.html',
  '/2018/04/15/qiniu-imageinfo-avinfo.html',
];

let out: string;
let htmlFiles: string[];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const read = (rel: string) => readFileSync(path.join(out, rel), 'utf8');

/** Resolves a root-relative URL the way GitHub Pages does (directory → index.html) */
function resolves(urlPath: string): boolean {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const file = path.join(out, clean);
  if (clean.endsWith('/')) return existsSync(path.join(file, 'index.html'));
  return existsSync(file) && statSync(file).isFile();
}

beforeAll(async () => {
  out = mkdtempSync(path.join(os.tmpdir(), 'site-test-'));
  await build(out);
  htmlFiles = walk(out).filter((f) => f.endsWith('.html'));
});

afterAll(() => rmSync(out, { recursive: true, force: true }));

describe('build output', () => {
  test('keeps every old Jekyll post URL', () => {
    for (const url of LEGACY_POST_URLS) expect(resolves(url)).toBe(true);
  });

  test('has the main pages, 404, CNAME, feed and sitemap', () => {
    for (const p of ['/', '/works/', '/works/linguamark/', '/works/linguamark/guide/', '/works/linguamark/privacy/', '/works/capit/', '/works/vessel/', '/works/mikago/', '/blog/', '/about/', '/404.html', '/feed.xml', '/sitemap.xml']) {
      expect(resolves(p)).toBe(true);
    }
    expect(read('CNAME').trim()).toBe('ldehai.com');
  });

  test('no broken internal links or image sources', () => {
    const broken: string[] = [];
    for (const file of htmlFiles) {
      const page = readFileSync(file, 'utf8');
      for (const m of page.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        if (m[1].startsWith('//')) continue;
        if (!resolves(m[1])) broken.push(`${path.relative(out, file)} → ${m[1]}`);
      }
      for (const m of page.matchAll(/srcset="(\/[^"\s]*)/g)) {
        if (!resolves(m[1])) broken.push(`${path.relative(out, file)} → ${m[1]}`);
      }
    }
    expect(broken).toEqual([]);
  });

  test('every page has lang, a title, a description and exactly one h1', () => {
    for (const file of htmlFiles) {
      const page = readFileSync(file, 'utf8');
      const where = path.relative(out, file);
      expect(page, where).toContain('<html lang="zh-CN">');
      expect(/<title>[^<]+<\/title>/.test(page), where).toBe(true);
      expect(/<meta name="description" content="[^"]+">/.test(page), where).toBe(true);
      expect((page.match(/<h1[\s>]/g) ?? []).length, where).toBe(1);
    }
  });

  test('no Jekyll/Liquid leftovers in rendered pages', () => {
    for (const file of htmlFiles) {
      const page = readFileSync(file, 'utf8');
      expect(page.includes('{%') || page.includes('{{'), path.relative(out, file)).toBe(false);
    }
  });

  test('Atom feed lists every post with absolute https URLs', () => {
    const feed = read('feed.xml');
    const postCount = readdirSync(path.resolve('content/posts')).filter((f) => f.endsWith('.md')).length;
    expect((feed.match(/<entry>/g) ?? []).length).toBe(postCount);
    expect(postCount).toBeGreaterThanOrEqual(LEGACY_POST_URLS.length);
    expect(feed).toContain('https://ldehai.com/2026/12/05/linguamark-local-dictionary-optimization.html');
    for (const m of feed.matchAll(/<link href="([^"]+)"/g)) expect(m[1].startsWith('https://ldehai.com/')).toBe(true);
    expect(feed).not.toMatch(/src=&quot;\/(?!\/)/);
  });

  test('sitemap covers pages but not the 404 page', () => {
    const map = read('sitemap.xml');
    for (const id of ['linguamark', 'capit', 'vessel', 'mikago']) expect(map).toContain(`<loc>https://ldehai.com/works/${id}/</loc>`);
    expect(map).toContain('<loc>https://ldehai.com/2018/04/15/qiniu-imageinfo-avinfo.html</loc>');
    expect(map).toContain('<loc>https://ldehai.com/2026/12/05/linguamark-local-dictionary-optimization.html</loc>');
    expect(map).not.toContain('404');
  });

  test('product page ships its demo script and screenshots', () => {
    const page = read('works/linguamark/index.html');
    expect(page).toContain('/scripts/linguamark-demo.js');
    expect(resolves('/scripts/linguamark-demo.js')).toBe(true);
    expect((page.match(/class="lm-shot/g) ?? []).length).toBeGreaterThanOrEqual(4);
  });

  test('LinguaMark page links to its Edge Add-ons listing', () => {
    const page = read('works/linguamark/index.html');
    expect(page).toContain('href="https://microsoftedge.microsoft.com/addons/detail/ebeonhklbbkekihklomiapahfehlmdhf"');
    expect(page).not.toContain('暂未上架');
  });

  test('LinguaMark guide asks the extension for companion mode and is linked from the product page', () => {
    const guide = read('works/linguamark/guide/index.html');
    expect(guide).toContain('<meta name="linguamark-practice" content="vocab_only">');
    expect(guide).toContain('src="/scripts/linguamark-guide.js"');
    expect((guide.match(/class="lg-step"/g) ?? []).length).toBe(7);
    expect((guide.match(/class="lg-practice" lang="en"/g) ?? []).length).toBe(5);
    expect(existsSync(path.join(out, 'scripts/linguamark-guide.js'))).toBe(true);
    expect(read('works/linguamark/index.html')).toContain('href="/works/linguamark/guide/"');
  });

  test('LinguaMark privacy policy is public and linked from the product page', () => {
    const privacy = read('works/linguamark/privacy/index.html');
    expect(privacy).toContain('Privacy Policy');
    expect(privacy).toContain('chrome.storage.local');
    expect(read('works/linguamark/index.html')).toContain('href="/works/linguamark/privacy/"');
    expect(read('sitemap.xml')).toContain('<loc>https://ldehai.com/works/linguamark/privacy/</loc>');
  });

  test('Capit page is linked from /works/ and ships its icon and screenshots', () => {
    const works = read('works/index.html');
    expect(works).toContain('href="/works/capit/"');
    const page = read('works/capit/index.html');
    expect(page).toContain('/styles/capit.css');
    expect(existsSync(path.join(out, 'styles/capit.css'))).toBe(true);
    expect(page).toContain('https://github.com/ldehai/Capit');
    expect(page).toContain('/works/capit/icon.png');
    expect(page).toContain('/works/capit/main-light.png');
    expect(page).toContain('/works/capit/main-dark.png');
    expect(page).toContain('/works/capit/settings.png');
    expect(page).toContain('/works/capit/countdown-hud.png');
    expect(page).toContain('href="/works/capit/privacy/"');
    expect(read('works/capit/privacy/index.html')).toContain('Capit 隐私政策');
    expect(read('sitemap.xml')).toContain('<loc>https://ldehai.com/works/capit/privacy/</loc>');
  });

  test('miKago and vessel pages are linked from /works/ and ship their recordings', () => {
    const works = read('works/index.html');
    for (const id of ['vessel', 'mikago']) {
      expect(works).toContain(`href="/works/${id}/"`);
      const page = read(`works/${id}/index.html`);
      expect(page).toContain('/styles/product.css');
      expect(page).toContain(`https://github.com/ldehai/${id === 'mikago' ? 'miKago' : 'vessel'}`);
      // every animation has a still for readers who prefer reduced motion
      const animated = [...page.matchAll(/<img src="([^"]+\.webp)"/g)].map((m) => m[1]);
      expect(animated.length).toBeGreaterThanOrEqual(1);
      expect((page.match(/prefers-reduced-motion: reduce/g) ?? []).length).toBeGreaterThanOrEqual(1);
    }
  });
  test('home and blog pages show post excerpts and ship the inline expand script', () => {
    expect(resolves('/scripts/blog-expand.js')).toBe(true);
    for (const rel of ['index.html', 'blog/index.html']) {
      const page = read(rel);
      expect(page, rel).toContain('/scripts/blog-expand.js');
      expect((page.match(/class="post-excerpt"/g) ?? []).length, rel).toBeGreaterThanOrEqual(5);
      expect((page.match(/class="post-toggle"/g) ?? []).length, rel).toBeGreaterThanOrEqual(4);
      expect(page, rel).not.toContain('<! more');
      expect(page, rel).not.toContain('&lt;blockquote');
    }
  });

  test('home features published works while /works/ renders the full visual showcase', () => {
    const home = read('index.html');
    expect((home.match(/class="home-work-card"/g) ?? []).length).toBe(2);
    expect(home).toContain('class="home-works-more"');
    expect(home).toContain('/works/linguamark/bilingual.webp');
    expect(home).toContain('/works/capit/main-light.png');

    const works = read('works/index.html');
    expect((works.match(/class="work-showcase"/g) ?? []).length).toBe(4);
    expect((works.match(/class="work-compact"/g) ?? []).length).toBe(1);
    for (const img of [
      '/works/linguamark/bilingual.webp',
      '/works/capit/main-light.png',
      '/works/capit/icon.png',
      '/works/vessel/terminal-still.webp',
      '/works/mikago/dashboard.webp',
    ]) {
      expect(works).toContain(img);
      expect(resolves(img)).toBe(true);
    }
    expect(works).toContain('/2026/12/05/linguamark-local-dictionary-optimization.html');
    expect(works).toContain('https://github.com/ldehai/Capit/releases/latest');
    expect(works).toContain('https://github.com/ldehai/vessel');
    expect(works).toContain('https://github.com/ldehai/miKago');
  });
});

describe('LinguaMark demo data', () => {
  test('every marked word has a dictionary entry', () => {
    for (const p of DEMO_PARAGRAPHS) {
      for (const seg of parseDemoParagraph(p.en)) {
        if ('key' in seg) expect(DEMO_WORDS[seg.key], seg.key).toBeDefined();
      }
    }
  });

  test('inflected surfaces map to their dictionary form', () => {
    const segs = parseDemoParagraph('the decision [[gave rise to|give rise to]] widespread');
    expect(segs).toEqual([{ text: 'the decision ' }, { surface: 'gave rise to', key: 'give rise to' }, { text: ' widespread' }]);
  });
});

describe('templating helpers', () => {
  test('html`` escapes values but keeps nested html and raw()', () => {
    const name = '<script>"x"</script>';
    expect(html`<p>${name}</p>`.toString()).toBe('<p>&lt;script&gt;&quot;x&quot;&lt;/script&gt;</p>');
    expect(html`<div>${html`<b>${'a&b'}</b>`}${raw('<i>ok</i>')}</div>`.toString()).toBe('<div><b>a&amp;b</b><i>ok</i></div>');
    expect(escapeHtml(`'`)).toBe('&#39;');
  });

  test('front matter parsing handles quoted values and missing blocks', () => {
    const { data, body } = parseFrontMatter('---\ntitle:  "七牛云"\ndate: 2018-04-15 15:50:00\n---\n正文');
    expect(data.title).toBe('七牛云');
    expect(data.date).toBe('2018-04-15 15:50:00');
    expect(body).toBe('正文');
    expect(parseFrontMatter('no front matter').body).toBe('no front matter');
  });

  test('excerpt strips HTML comments, tags, bold spacing and decodes entities cleanly', () => {
    expect(excerpt('挖个坑，准备写教程\n<!--more-->')).toBe('挖个坑，准备写教程');
    expect(excerpt('<blockquote>一天冷似一天</blockquote>\n正文开始')).toBe('一天冷似一天 正文开始');
    expect(excerpt('**加粗重点**和&hellip;省略')).toBe('加粗重点和…省略');
  });
});
