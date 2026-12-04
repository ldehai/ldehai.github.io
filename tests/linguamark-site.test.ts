import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildLinguamark } from '../src/build-linguamark.ts';

let out: string;
let htmlFiles: string[];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const read = (rel: string) => readFileSync(path.join(out, rel), 'utf8');

/** Resolves a root-relative URL the way Cloudflare Pages does (directory → index.html) */
function resolves(urlPath: string): boolean {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const file = path.join(out, clean);
  if (clean.endsWith('/')) return existsSync(path.join(file, 'index.html'));
  return existsSync(file) && statSync(file).isFile();
}

beforeAll(async () => {
  out = mkdtempSync(path.join(os.tmpdir(), 'lm-site-test-'));
  await buildLinguamark(out);
  htmlFiles = walk(out).filter((f) => f.endsWith('.html'));
});

afterAll(() => rmSync(out, { recursive: true, force: true }));

describe('linguamark.com build', () => {
  test('serves the product page, practice page and privacy policy at the root', () => {
    for (const p of ['/', '/guide/', '/privacy/', '/404.html', '/sitemap.xml', '/robots.txt', '/favicon.ico']) {
      expect(resolves(p), p).toBe(true);
    }
  });

  test('no broken internal links, image sources or ldehai.com paths', () => {
    const broken: string[] = [];
    for (const file of htmlFiles) {
      const page = readFileSync(file, 'utf8');
      const where = path.relative(out, file);
      for (const m of page.matchAll(/(?:href|src|srcset)="(\/[^"\s]*)/g)) {
        if (m[1].startsWith('//')) continue;
        if (!resolves(m[1])) broken.push(`${where} → ${m[1]}`);
        if (m[1].startsWith('/works/')) broken.push(`${where} → ${m[1]} (ldehai.com path)`);
      }
    }
    expect(broken).toEqual([]);
  });

  test('every page has lang, a title, a description, a linguamark.com canonical and exactly one h1', () => {
    for (const file of htmlFiles) {
      const page = readFileSync(file, 'utf8');
      const where = path.relative(out, file);
      expect(page, where).toContain('<html lang="zh-CN">');
      expect(/<title>[^<]+<\/title>/.test(page), where).toBe(true);
      expect(/<meta name="description" content="[^"]+">/.test(page), where).toBe(true);
      expect(page, where).toMatch(/<link rel="canonical" href="https:\/\/linguamark\.com\/[^"]*">/);
      expect((page.match(/<h1[\s>]/g) ?? []).length, where).toBe(1);
      expect(page, where).not.toContain('class="site-header"');
    }
  });

  test('product page links both stores, the practice page and the privacy policy', () => {
    const page = read('index.html');
    expect(page).toContain('href="https://chromewebstore.google.com/detail/cgkmafcbaakmlbopknlcaoablkmfjhkh"');
    expect(page).toContain('href="https://microsoftedge.microsoft.com/addons/detail/ebeonhklbbkekihklomiapahfehlmdhf"');
    expect(page).toContain('href="/guide/"');
    expect(page).toContain('href="/privacy/"');
    expect(page).toContain('src="/scripts/linguamark-demo.js"');
    expect((page.match(/class="lm-shot/g) ?? []).length).toBeGreaterThanOrEqual(4);
    expect(page).not.toContain('class="lm-crumb"');
  });

  test('practice page still asks the extension for companion mode', () => {
    const guide = read('guide/index.html');
    expect(guide).toContain('<meta name="linguamark-practice" content="vocab_only">');
    expect(guide).toContain('src="/scripts/linguamark-guide.js"');
    expect((guide.match(/class="lg-step"/g) ?? []).length).toBe(7);
    expect(guide).toContain('src="/img/guide/gloss.webp"');
  });

  test('privacy policy carries the full text', () => {
    const privacy = read('privacy/index.html');
    expect(privacy).toContain('Privacy Policy');
    expect(privacy).toContain('chrome.storage.local');
  });

  test('sitemap lists the three pages on linguamark.com, not the 404 page', () => {
    const map = read('sitemap.xml');
    for (const p of ['/', '/guide/', '/privacy/']) expect(map).toContain(`<loc>https://linguamark.com${p}</loc>`);
    expect(map).not.toContain('404');
    expect(read('robots.txt')).toContain('Sitemap: https://linguamark.com/sitemap.xml');
  });
});
