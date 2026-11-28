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

/** Plain-text excerpt from Markdown (first paragraph-ish text, markup stripped) */
export function excerpt(markdown: string, maxChars = 120): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s.*$/gm, ' ')
    .replace(/[`*_>#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > maxChars ? `${text.slice(0, maxChars)}…` : text;
}
