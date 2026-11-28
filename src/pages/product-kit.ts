/**
 * Building blocks shared by the infrastructure product pages (miKago, vessel).
 * Styling lives in src/styles/product.css; each page sets its own --pp-* palette.
 */
import { html, raw, type HtmlValue, type SafeHtml } from '../lib/html.ts';
import { renderMarkdown } from '../lib/markdown.ts';

/** Highlighted code block (same renderer as blog posts) */
export function code(lang: string, source: string): SafeHtml {
  return html`<div class="pp-code">${raw(renderMarkdown(`\`\`\`${lang}\n${source.trim()}\n\`\`\``))}</div>`;
}

export interface Media {
  src: string;
  /** Static frame shown instead of the animation when the reader prefers reduced motion */
  still?: string;
  alt: string;
  width: number;
  height: number;
  caption?: HtmlValue;
  className?: string;
  eager?: boolean;
}

/** A recorded image or animation; animated WebP falls back to a still under reduced motion */
export function media(m: Media): SafeHtml {
  const img = html`<img src="${m.src}" alt="${m.alt}" width="${m.width}" height="${m.height}" ${raw(
    m.eager ? 'fetchpriority="high"' : 'loading="lazy"'
  )} decoding="async">`;
  return html`<figure class="pp-media ${m.className ?? ''}">
    ${
      m.still
        ? html`<picture><source srcset="${m.still}" media="(prefers-reduced-motion: reduce)">${img}</picture>`
        : img
    }
    ${m.caption ? html`<figcaption>${m.caption}</figcaption>` : ''}
  </figure>`;
}

export function section(title: string, body: HtmlValue, aside?: HtmlValue, className = ''): SafeHtml {
  return html`<section class="wrap pp-section ${className}${aside ? '' : ' is-single'}">
    <div class="pp-text"><h2>${title}</h2>${body}</div>
    ${aside ? html`<div class="pp-aside">${aside}</div>` : ''}
  </section>`;
}

export function factTable(rows: Array<[HtmlValue, HtmlValue]>, className = ''): SafeHtml {
  return html`<dl class="pp-facts ${className}">${rows.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`;
}

export function roadmap(items: Array<{ done: boolean; title: string; detail: string }>): SafeHtml {
  return html`<ol class="pp-roadmap">${items.map(
    (it) => html`<li class="${it.done ? 'is-done' : 'is-next'}">
      <span class="pp-roadmap-mark" aria-hidden="true">${it.done ? '✓' : '○'}</span>
      <span class="pp-roadmap-title">${it.title}</span>
      <span class="pp-roadmap-detail">${it.detail}<span class="visually-hidden">${it.done ? '（已完成）' : '（计划中）'}</span></span>
    </li>`
  )}</ol>`;
}
