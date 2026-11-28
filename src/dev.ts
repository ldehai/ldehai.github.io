/**
 * Local preview: builds once, rebuilds on changes, and serves dist/ like GitHub Pages
 * (directory → index.html, unknown path → 404.html).
 *   bun run dev            http://localhost:4000
 */
import { existsSync, statSync, watch } from 'node:fs';
import path from 'node:path';
import { build } from './build.ts';

const ROOT = path.resolve(import.meta.dir, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT ?? 4000);

async function rebuild(reason: string) {
  const started = performance.now();
  try {
    const { pages } = await build(DIST);
    console.log(`[${reason}] built ${pages.length} pages in ${Math.round(performance.now() - started)}ms`);
  } catch (err) {
    console.error(`[${reason}] build failed:`, err);
  }
}

await rebuild('start');

let timer: ReturnType<typeof setTimeout> | undefined;
for (const dir of ['src', 'content', 'public']) {
  watch(path.join(ROOT, dir), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => rebuild('change'), 120);
  });
}

Bun.serve({
  port: PORT,
  fetch(req) {
    let file = path.join(DIST, decodeURIComponent(new URL(req.url).pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) return new Response(Bun.file(path.join(DIST, '404.html')), { status: 404 });
    return new Response(Bun.file(file));
  },
});
console.log(`Preview at http://localhost:${PORT}`);
