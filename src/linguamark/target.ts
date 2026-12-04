/**
 * Where the LinguaMark pages are rendered. The same page code serves the standalone site
 * (linguamark.com, pages at the root) and the older copy under ldehai.com/works/linguamark/.
 */
import type { HtmlValue, SafeHtml } from '../lib/html.ts';
import { layout, type PageMeta } from '../templates/layout.ts';
import { lmLayout } from './layout.ts';

export interface LmTarget {
  layout: (meta: PageMeta, content: HtmlValue) => SafeHtml;
  home: string;
  guide: string;
  privacy: string;
  /** Folder holding the product page screenshots */
  img: string;
  /** Folder holding the practice page screenshots */
  guideImg: string;
  /** Nav item to mark as current; defaults to the page's own path */
  section?: string;
  /** Breadcrumb above the product page title */
  homeCrumb?: { href: string; label: string };
  /** Whether the guide and privacy pages show a link back to the product page above their title */
  backCrumbs: boolean;
}

export const LINGUAMARK_COM: LmTarget = {
  layout: lmLayout,
  home: '/',
  guide: '/guide/',
  privacy: '/privacy/',
  img: '/img',
  guideImg: '/img/guide',
  backCrumbs: false,
};

export const LDEHAI_COM: LmTarget = {
  layout,
  home: '/works/linguamark/',
  guide: '/works/linguamark/guide/',
  privacy: '/works/linguamark/privacy/',
  img: '/works/linguamark',
  guideImg: '/works/linguamark/guide',
  section: '/works/',
  homeCrumb: { href: '/works/', label: '作品' },
  backCrumbs: true,
};
