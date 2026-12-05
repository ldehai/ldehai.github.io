import hljs from 'highlight.js';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';

const LANG_ALIASES: Record<string, string> = { objectivec: 'objectivec', objc: 'objectivec', sh: 'bash' };

const marked = new Marked(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = LANG_ALIASES[lang] ?? lang;
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(code, { language }).value;
      }
      return hljs.highlightAuto(code).value;
    },
  }),
  { gfm: true }
);

export function renderMarkdown(source: string): string {
  return marked.parse(source, { async: false }) as string;
}

export interface FrontMatter {
  [key: string]: string;
}

/**
 * Splits `---` front matter from a Markdown document. Supports the flat `key: value` subset the
 * existing posts use (quoted or bare strings); nested YAML is intentionally not supported.
 */
export function parseFrontMatter(source: string): { data: FrontMatter; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };
  const data: FrontMatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[kv[1]] = value;
  }
  return { data, body: source.slice(match[0].length) };
}

const HTML_ENTITIES: Record<string, string> = {
  '&hellip;': '…',
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

/** Strips Markdown and HTML markup into clean plain text for excerpts and length checks. */
export function plainTextFromMarkdown(markdown: string): string {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/gi, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#+\s.*$/gm, ' ')
    .replace(/^\s*(?:>+|[-*+]\s+|\d+\.\s+)/gm, ' ')
    .replace(/(\*\*|__|~~|[`*_])/g, '')
    .replace(/&(?:hellip|nbsp|amp|lt|gt|quot|#39);/g, (m) => HTML_ENTITIES[m] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

/** Plain-text excerpt from Markdown (first paragraph-ish text, markup stripped) */
export function excerpt(markdown: string, maxChars = 150): string {
  const text = plainTextFromMarkdown(markdown);
  return text.length > maxChars ? `${text.slice(0, maxChars).trimEnd()}…` : text;
}
