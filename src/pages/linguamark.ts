import { html, raw, type SafeHtml } from '../lib/html.ts';
import { site } from '../site.ts';
import { layout } from '../templates/layout.ts';
import { DEMO_PARAGRAPHS, DEMO_WORDS, parseDemoParagraph } from './linguamark-data.ts';

/** Listing on Microsoft Edge Add-ons; the Chrome Web Store listing is still in review */
export const EDGE_STORE = 'https://microsoftedge.microsoft.com/addons/detail/ebeonhklbbkekihklomiapahfehlmdhf';
export const CHROME_STORE = 'https://chromewebstore.google.com/detail/cgkmafcbaakmlbopknlcaoablkmfjhkh';
const IMG = '/works/linguamark';

function demoParagraph(source: string, zh: string, index: number): SafeHtml {
  const glossed = new Set<string>();
  const parts = parseDemoParagraph(source).map((seg) => {
    if ('text' in seg) return html`${seg.text}`;
    const word = DEMO_WORDS[seg.key];
    const first = !glossed.has(seg.key);
    glossed.add(seg.key);
    return html`<button type="button" class="lm-w${word.phrase ? ' is-phrase' : ''}" data-key="${seg.key}" data-p="${index}">${seg.surface}</button>${
      first ? html`<span class="lm-g" aria-hidden="true">${word.brief}</span>` : ''
    }`;
  });
  return html`<p class="lm-p">${parts}</p><p class="lm-zh" lang="zh-CN">${zh}</p>`;
}

function shot(file: string, alt: string, width: number, height: number, className = ''): SafeHtml {
  return html`<img class="lm-shot ${className}" src="${IMG}/${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
}

const SHORTCUTS: Array<[string, string]> = [
  ['Alt + T', '开启或关闭当前页的翻译和标注'],
  ['Alt + M', '依次切换标记、伴读、双语'],
  ['Alt + Q', '翻译选中的文字'],
  ['Alt + S', '收藏鼠标指着的词，并记下所在原句'],
  ['Alt + B', '打开生词本'],
];

export function linguamarkPage(): SafeHtml {
  return layout(
    {
      path: '/works/linguamark/',
      title: 'LinguaMark：读英文网页的双语与生词插件',
      description: 'LinguaMark 是一个 Chrome / Edge 浏览器插件：把译文和生词释义放在英文原文旁边，并把生词连同原句存进生词本。',
      section: '/works/',
      bodyClass: 'page-lm',
      styles: ['/styles/linguamark.css'],
      scripts: ['/scripts/linguamark-demo.js'],
    },
    html`
<section class="lm-hero wrap">
  <p class="lm-crumb"><a href="/works/">作品</a></p>
  <h1 class="lm-title">LinguaMark</h1>
  <p class="lm-lede">读英文网页时，把译文和生词释义放在原文旁边。</p>
  <p class="lm-sub">Chrome 和 Edge 浏览器插件。装好后打开英文文章，难词后面会自动出现简短的中文释义；需要时一键显示整段译文。免费可用，也可以接入 DeepSeek、Gemini 等大模型。</p>
  <p class="lm-actions"><a class="lm-install" href="${CHROME_STORE}">从 Chrome 应用商店安装</a> <a class="lm-install lm-install-alt" href="${EDGE_STORE}">从 Edge 扩展商店安装</a> <a class="lm-guide-link" href="/works/linguamark/guide/">已安装？去练习页试试</a></p>
</section>

<section class="wrap lm-demo-wrap" aria-label="LinguaMark 演示">
  <div class="lm-demo" data-mode="vocab">
    <div class="lm-demo-bar">
      <span class="lm-demo-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="lm-demo-url">一篇英文时政报道</span>
      <div class="lm-modes" role="radiogroup" aria-label="阅读模式">
        <button type="button" role="radio" aria-checked="false" data-mode="off">关闭</button>
        <button type="button" role="radio" aria-checked="false" data-mode="underline">标记</button>
        <button type="button" role="radio" aria-checked="true" data-mode="vocab">伴读</button>
        <button type="button" role="radio" aria-checked="false" data-mode="bilingual">双语</button>
      </div>
    </div>
    <div class="lm-demo-page">
      <h2 class="lm-demo-headline">The quiet reshuffle</h2>
      ${DEMO_PARAGRAPHS.map((p, i) => demoParagraph(p.en, p.zh, i))}
    </div>
    <div class="lm-card" role="dialog" aria-modal="false" aria-labelledby="lm-card-title" hidden>
      <div class="lm-card-head">
        <div>
          <p class="lm-card-title" id="lm-card-title"></p>
          <p class="lm-card-meta"></p>
        </div>
        <button type="button" class="lm-card-close" aria-label="关闭卡片">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <p class="lm-card-brief"></p>
      <p class="lm-card-full"></p>
      <blockquote class="lm-card-ctx"><p class="lm-card-en" lang="en"></p><p class="lm-card-zh"></p></blockquote>
      <div class="lm-card-actions">
        <button type="button" class="lm-btn is-primary" data-action="collect" aria-pressed="false">☆ 收藏</button>
        <button type="button" class="lm-btn" data-action="mastered">✓ 熟词</button>
      </div>
    </div>
    <p class="lm-demo-status" role="status" aria-live="polite"></p>
  </div>
  <p class="lm-demo-caption">这是插件在网页上的效果。可以切换阅读模式，也可以点一下带下划线的词。</p>
</section>

<section class="wrap lm-section">
  <div class="lm-text">
    <h2>四种读法，按需要选</h2>
    <dl class="lm-modes-list">
      <div><dt>关闭</dt><dd>页面保持原样，只在你选中单词或句子时提供翻译。</dd></div>
      <div><dt>标记</dt><dd>只给生词和固定短语画下划线，不加释义，想知道意思时再点。</dd></div>
      <div><dt>伴读</dt><dd>不出整段译文，只在生词后面写两三个字的释义。本地词库先给出常用义；接入大模型后，再按上下文修正多义词。</dd></div>
      <div><dt>双语</dt><dd>每段英文下面跟一段译文，生词和固定短语画上下划线。</dd></div>
    </dl>
    <p>装好后打开英文文章会自动用伴读；邮箱、在线文档和登录页不会自动开启。不喜欢可以在新手引导里换成别的读法，也可以对某个网站单独关闭。刷新页面后保持这一页的读法。</p>
  </div>
  <figure class="lm-figure">
    ${shot('bilingual.webp', '双语模式：英文段落下方显示中文译文，生词带下划线', 1440, 940)}
    <figcaption>双语模式</figcaption>
  </figure>
</section>

<section class="wrap lm-section">
  <div class="lm-text">
    <h2>点一下，查这个词在这句话里的意思</h2>
    <ul>
      <li>卡片标题是词典原形：文中的 gave rise to 会显示成 give rise to，收藏时也按原形归档。</li>
      <li>给出这个词在当前句子里的意思，并附上整句译文。</li>
      <li>收藏会把单词连同原句和来源网页存进生词本；标为熟词后，这个词以后不再标注。两个操作都可以撤销。</li>
    </ul>
  </div>
  <figure class="lm-figure lm-figure-card">
    ${shot('card.webp', '查词卡片：显示 speculation 的音标、语境释义、原句和整句译文', 820, 820)}
    <figcaption>查词卡片</figcaption>
  </figure>
</section>

<section class="wrap lm-section">
  <div class="lm-text">
    <h2>带原句的生词本</h2>
    <p>收藏的词按“学习中”和“已掌握”整理在浏览器侧边栏里，每个词都留着遇到它时的原句、译文和来源网页。</p>
    <p>复习时先看原句回忆意思，再翻开释义，记住了就移到已掌握。生词本可以导出 CSV 导入 Anki，也可以导出 Markdown 笔记。</p>
    <p>有几台电脑的话，可以在设置里绑定你自己的 Dropbox，生词本会在它们之间同步，不需要注册 LinguaMark 账号。</p>
  </div>
  <div class="lm-figure lm-pair">
    <figure>
      ${shot('sidepanel.webp', '生词本侧边栏：每个词显示释义、原句、译文和来源', 760, 1520, 'is-tall')}
      <figcaption>生词本</figcaption>
    </figure>
    <figure>
      ${shot('review.webp', '复习模式：在原句中回忆 take for granted 的意思', 760, 880)}
      <figcaption>按原句复习</figcaption>
    </figure>
  </div>
</section>

<section class="wrap lm-section">
  <div class="lm-text">
    <h2>只标你可能不认识的词</h2>
    <p>内置约 8.1 万词的分级词库，按四级、六级、雅思和 GRE 分级。另有 4,372 条由熟词组成、意思却不直观的固定短语，比如 give rise to、take for granted、by and large，动词变了时态也能认出来。</p>
    <p>在工具栏弹窗里选好自己的水平，比它简单的词就不再标注。人名、缩写和代码会自动跳过，不会被当成生词。弹窗里还可以换配色，网页上的标注会一起变。</p>
  </div>
  <figure class="lm-figure lm-figure-narrow">
    ${shot('popup.webp', '工具栏弹窗：阅读模式依次为关闭、标记、伴读、双语，下面是记住此站点、生词分级基准、学习统计和界面主题', 688, 1026, 'is-tall')}
    <figcaption>工具栏弹窗</figcaption>
  </figure>
</section>

<section class="wrap lm-section lm-section-plain">
  <div class="lm-text">
    <h2>常用操作都有快捷键</h2>
    <p>快捷键可以在设置页里改。Mac 上的 Alt 就是 Option 键。</p>
  </div>
  <table class="lm-keys">
    <tbody>
      ${SHORTCUTS.map(([keys, what]) => html`<tr><th scope="row"><kbd>${keys}</kbd></th><td>${what}</td></tr>`)}
    </tbody>
  </table>
</section>

<section class="wrap lm-section lm-section-plain">
  <div class="lm-text">
    <h2>数据留在你的浏览器里</h2>
    <p>不需要注册账号，也没有 LinguaMark 自己的服务器。完整说明见<a href="/works/linguamark/privacy/">隐私政策</a>。</p>
  </div>
  <dl class="lm-facts">
    <div><dt>自动开启</dt><dd>在英文文章上自动开启伴读时，只查插件自带的本地词库，不发送网页内容。</dd></div>
    <div><dt>翻译请求</dt><dd>没填 Key 时用免费翻译（Google 翻译接口，国内网络可能连不上）；填了 Key，要翻译的文字由浏览器直接发给你选的服务商。Key 只保存在浏览器本地。</dd></div>
    <div><dt>生词本</dt><dd>收藏的词、原句和来源都存在浏览器本地数据库里。</dd></div>
    <div><dt>翻译缓存</dt><dd>翻译过的段落缓存在本地，同一段不会重复请求。</dd></div>
    <div><dt>云同步</dt><dd>可选。只有你在设置里绑定自己的 Dropbox 后才会同步，数据存在你网盘里 LinguaMark 专用的文件夹中。</dd></div>
  </dl>
</section>

<section class="wrap lm-section lm-section-plain lm-status">
  <div class="lm-text">
    <h2>目前的进度</h2>
    <p>已经上架 <a href="${CHROME_STORE}">Chrome 应用商店</a>和 <a href="${EDGE_STORE}">Edge 扩展商店（Microsoft Edge 加载项）</a>，免费安装。</p>
    <p>刚装好不知道从哪开始，可以打开<a href="/works/linguamark/guide/">上手练习页</a>，跟着做一遍。</p>
    <p>还在持续更新。用着有问题或有想法，可以<a href="${site.links.email}">写邮件给我</a>。</p>
  </div>
</section>
`
  );
}

/** Privacy policy, linked from the store listings. Source text: PRIVACY.md in the extension repo. */
export function linguamarkPrivacyPage(bodyHtml: string): SafeHtml {
  return layout(
    {
      path: '/works/linguamark/privacy/',
      title: 'LinguaMark 隐私政策',
      description: 'LinguaMark 浏览器插件的隐私政策：数据只存在浏览器本地，没有开发者服务器，不收集统计数据。',
      section: '/works/',
    },
    html`
<article class="wrap post">
  <p class="lm-privacy-crumb"><a href="/works/linguamark/">LinguaMark</a></p>
  <header class="post-header"><h1>LinguaMark 隐私政策 / Privacy Policy</h1></header>
  <div class="prose">${raw(bodyHtml)}</div>
</article>`
  );
}
