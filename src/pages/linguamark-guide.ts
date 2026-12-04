import { html, type SafeHtml } from '../lib/html.ts';
import { CHROME_STORE, EDGE_STORE } from '../linguamark/stores.ts';
import { LDEHAI_COM, type LmTarget } from '../linguamark/target.ts';

interface Step {
  id: string;
  title: string;
  body: SafeHtml;
  /** English practice text; the extension annotates it like any other page */
  practice?: string;
  image: { src: string; alt: string; width: number; height: number; caption: string };
}

/*
 * Practice paragraphs are written for this page. The levels named in the instructions were checked
 * against the extension's dictionary (graded-vocab.json); words whose glosses are known to be off
 * were left out on purpose.
 */
const STEPS: Step[] = [
  {
    id: 'gloss',
    title: '看生词释义',
    body: html`<p>打开这一页时，伴读模式已经自动开启：比你的水平难的单词下面有一条虚线，后面跟着简短的中文释义。</p>
      <p>按默认的“四级”水平，下面这段会标出六级词 <code>linger</code>、<code>ritual</code>，雅思词 <code>meticulous</code>、<code>artisan</code>、<code>aroma</code>、<code>frugal</code>。四级以内的词不会打扰你。</p>`,
    practice:
      'Every morning, Lena passes a tiny bakery run by a meticulous artisan. The aroma of fresh bread lingers on the street, and the owner, a frugal man with a vivid sense of humour, still makes everything himself. His ritual never changes: he starts at four, works without hurry, and refuses to cut corners.',
    image: {
      src: 'gloss.webp',
      alt: '伴读模式：生词下有虚线，后面跟着中文释义，例如 meticulous 一丝不苟的、artisan 工匠',
      width: 1120,
      height: 500,
      caption: '伴读模式：生词后面是简短释义。',
    },
  },
  {
    id: 'card',
    title: '点单词，看详细解释',
    body: html`<p>点一下下面这段里的 <code>consolidates</code>，或者任何带虚线的词，会弹出一张卡片：原形、音标、发音按钮、词典释义，还有它所在的整句和译文。</p>
      <p>按 <kbd>Esc</kbd> 或点页面空白处关掉卡片。没有虚线的词也能查，下面第 5 步会讲。</p>`,
    practice:
      'Sleep researchers have found that the brain is far from idle at night. It consolidates what we learned during the day, discards trivial details, and makes subtle connections that are hard to see while awake. That is why an intricate problem often feels more tractable after a good night’s rest.',
    image: {
      src: 'card.webp',
      alt: '单词卡片：consolidate，音标，词典释义，原句和中文译文，底部有收藏和熟词按钮',
      width: 712,
      height: 788,
      caption: '单词卡片：释义、发音、原句和译文。',
    },
  },
  {
    id: 'collect',
    title: '收藏到生词本',
    body: html`<p>在卡片里点“☆ 收藏”，这个词就连同它所在的句子一起存进了生词本。也可以把鼠标停在词上，按 <kbd>Alt</kbd>+<kbd>S</kbd>。</p>
      <p>收藏过的词，以后在任何网页上出现都会标出来，帮你在新的句子里再见到它。认识的词点“✓ 熟词”，以后就不再标注。</p>`,
    practice:
      'Most of what we read online is forgotten by the next morning. Saving a single sentence, together with the word you did not know, is a small habit that makes reading cumulative rather than ephemeral.',
    image: {
      src: 'collect.webp',
      alt: '收藏后，单词卡片上的按钮变成“★ 已收藏”',
      width: 712,
      height: 788,
      caption: '收藏后，单词和原句都进了生词本。',
    },
  },
  {
    id: 'bilingual',
    title: '显示整段译文',
    body: html`<p>按 <kbd>Alt</kbd>+<kbd>M</kbd> 依次切换三种模式：“标记”只给生词画线，“伴读”在生词后加释义，“双语”在每段英文下面显示中文译文。现在是伴读，按一下就到双语。</p>
      <p>按 <kbd>Alt</kbd>+<kbd>T</kbd> 关闭或重新开启当前页面。Mac 上的 <kbd>Alt</kbd> 就是 <kbd>Option</kbd> 键。</p>`,
    practice:
      'Many cities are experimenting with car-free streets. Proponents say pedestrians spend more in local shops; sceptics worry about deliveries and older residents. The evidence so far is ambiguous, but once a street has been closed to traffic, few people want it back.',
    image: {
      src: 'bilingual.webp',
      alt: '双语模式：英文段落下方显示中文译文',
      width: 1120,
      height: 668,
      caption: '双语模式：段落下面是中文译文。',
    },
  },
  {
    id: 'select',
    title: '查任意词句',
    body: html`<p>用鼠标选中一段文字，旁边会出现一个“译”字按钮，点它就能看到译文。不管有没有虚线、是一个词还是一整句都可以查。</p>
      <p>试着选中下面的 <code>a matter of perseverance</code>，或者整句话。快捷键是 <kbd>Alt</kbd>+<kbd>Q</kbd>。</p>`,
    practice:
      'Learning a language is rarely glamorous. It is mostly a matter of perseverance: practising every day, tolerating tedious drills, and accepting that progress is slow until, one day, it suddenly is not.',
    image: {
      src: 'select.webp',
      alt: '选中一段文字后，旁边出现“译”按钮',
      width: 1120,
      height: 396,
      caption: '选中文字，点“译”。',
    },
  },
  {
    id: 'book',
    title: '打开生词本',
    body: html`<p>按 <kbd>Alt</kbd>+<kbd>B</kbd>，浏览器右边会打开生词本。刚才收藏的词都在这里，每个词都带着原句、译文和来源网页。</p>
      <p>生词本可以按“学习中”“已掌握”筛选，也可以导出成 CSV 放进 Anki 复习。</p>`,
    image: {
      src: 'book.webp',
      alt: '侧边栏生词本：收藏的单词，每个带原句和中文译文',
      width: 800,
      height: 1000,
      caption: '生词本：单词、原句和译文。',
    },
  },
  {
    id: 'popup',
    title: '调整水平，或者在某个网站关掉',
    body: html`<p>点浏览器右上角的 LinguaMark 图标。没看到图标的话，先点拼图形状的扩展图标，再点 LinguaMark 旁边的图钉，把它固定到工具栏。</p>
      <p>在这里可以改英文水平（标得太多就调高，太少就调低），也可以切换阅读模式：觉得释义打扰阅读，就选“标记”，只画线不加释义，想看时再点单词。不想让它在某个网站自动开启，就选“关闭”，再勾上“记住此站点的模式”。</p>`,
    image: {
      src: 'popup.webp',
      alt: '插件弹窗：阅读模式依次为关闭、标记、伴读、双语，下面是记住此站点的模式、生词分级基准和生词本按钮',
      width: 688,
      height: 1026,
      caption: '点工具栏上的图标打开。',
    },
  },
];

function stepSection(t: LmTarget, step: Step, index: number): SafeHtml {
  return html`
<section class="lg-step" id="${step.id}" aria-labelledby="${step.id}-title">
  <div class="lg-text">
    <p class="lg-num" aria-hidden="true">${index + 1}</p>
    <h2 id="${step.id}-title">${step.title}</h2>
    ${step.body}
    ${step.practice ? html`<div class="lg-practice" lang="en"><p>${step.practice}</p></div>` : ''}
  </div>
  <figure class="lg-figure">
    <img src="${t.guideImg}/${step.image.src}" alt="${step.image.alt}" width="${step.image.width}" height="${step.image.height}" loading="lazy" decoding="async">
    <figcaption>${step.image.caption}</figcaption>
  </figure>
</section>`;
}

export function linguamarkGuidePage(t: LmTarget = LDEHAI_COM): SafeHtml {
  return t.layout(
    {
      path: t.guide,
      title: 'LinguaMark 上手练习',
      description: '装好 LinguaMark 后的练习页：在几段英文上一步步试用生词释义、单词卡片、收藏、整段译文、划词翻译和生词本。',
      section: t.section ?? t.guide,
      bodyClass: 'page-lm page-lg',
      styles: ['/styles/linguamark.css', '/styles/linguamark-guide.css'],
      scripts: ['/scripts/linguamark-guide.js'],
      // Asks the extension to turn companion mode on here, whatever the reader's default
      headExtra: html`<meta name="linguamark-practice" content="vocab_only">`,
    },
    html`
<section class="wrap lg-hero">
  ${t.backCrumbs ? html`<p class="lm-crumb"><a href="${t.home}">LinguaMark</a></p>` : ''}
  <h1 class="lg-title">上手练习</h1>
  <p class="lg-lede">跟着下面七步，在这一页的英文段落上把常用功能都试一遍，大约五分钟。</p>
  <div class="lg-status" data-state="checking" role="status" aria-live="polite">
    <p class="lg-status-text">正在检测 LinguaMark…</p>
    <p class="lg-status-help" hidden></p>
    <p class="lg-status-actions" hidden><a class="lm-install" href="${CHROME_STORE}">从 Chrome 应用商店安装</a> <a class="lm-install lm-install-alt" href="${EDGE_STORE}">从 Edge 扩展商店安装</a></p>
  </div>
</section>

<div class="wrap lg-steps">
  ${STEPS.map((step, i) => stepSection(t, step, i))}
</div>

<section class="wrap lg-next">
  <h2>接下来</h2>
  <p>打开任何一篇英文新闻、博客或文档，伴读会自动开启。邮箱、在线文档和登录页不会自动开启，需要时按 <kbd>Alt</kbd>+<kbd>T</kbd>。</p>
  <p>用着有问题，可以看<a href="${t.home}">产品介绍</a>，或者回到插件的新手引导页改设置。</p>
</section>
`
  );
}
