import { html, raw, type SafeHtml } from '../lib/html.ts';
import { layout } from '../templates/layout.ts';

const IMG = '/works/capit';
const REPO = 'https://github.com/ldehai/Capit';
const RELEASES = `${REPO}/releases/latest`;

export function capitPage(): SafeHtml {
  return layout(
    {
      path: '/works/capit/',
      title: 'Capit：一次截图，同时写入剪贴板与指定目录的 macOS 工具',
      description:
        'Capit 是一个轻量级开源 macOS 原生截图工具：每次截图自动同时写入系统剪贴板并保存到指定目录，支持区域/窗口/全屏、5秒/10秒定时延时、菜单栏常驻与自定义全局快捷键。',
      section: '/works/',
      bodyClass: 'page-cp',
      styles: ['/styles/capit.css'],
    },
    html`
<nav class="cp-subnav" aria-label="Capit 页面导航">
  <div class="cp-wrap cp-subnav-inner">
    <a class="cp-subnav-brand" href="#overview">
      <img src="${IMG}/icon.png" alt="" width="22" height="22" aria-hidden="true">
      <span>Capit</span>
    </a>
    <div class="cp-subnav-links">
      <a href="#highlights">亮点</a>
      <a href="#appearance">外观</a>
      <a href="#details">细节</a>
      <a href="${REPO}">源码</a>
      <a class="cp-subnav-cta" href="#download">免费下载</a>
    </div>
  </div>
</nav>

<section id="overview" class="cp-hero">
  <div class="cp-wrap">
    <div class="cp-hero-copy">
      <img class="cp-hero-icon" src="${IMG}/icon.png" alt="Capit 应用图标" width="88" height="88" decoding="async">
      <p class="cp-eyebrow">Capit · macOS 原生截图工具</p>
      <h1 class="cp-hero-title">一次截图，<br><span class="cp-hero-accent">剪贴板与归档同时到位。</span></h1>
      <p class="cp-hero-lede">不用再在「直接 ⌘V 粘贴」和「保存本地原图」之间二选一。原生 AppKit 打造，轻量、顺手、开源免费。</p>
      <div class="cp-hero-actions">
        <a class="cp-btn-primary" href="${RELEASES}">下载 macOS 安装包</a>
        <a class="cp-btn-link" href="${REPO}">在 GitHub 查看源码 ›</a>
      </div>
      <p class="cp-hero-meta">支持 macOS 14.0+ · Apple Silicon 与 Intel · MIT 开源协议</p>
    </div>

    <div class="cp-hero-stage">
      <figure>
        <img
          src="${IMG}/main-light.png"
          alt="Capit 主界面：区域、窗口、全屏三个截图入口，双输出开关、定时延时选项、最近截图历史以及底部悬浮轻提示"
          width="1520"
          height="1280"
          fetchpriority="high"
          decoding="async"
        >
      </figure>
    </div>
    <p class="cp-stage-caption">截屏入口、双输出开关、定时延时与最近历史尽在一屏；截完图由底部悬浮胶囊轻提示，不挤占主窗口。</p>
  </div>
</section>

<section id="highlights" class="cp-band cp-band-gray">
  <div class="cp-wrap">
    <header class="cp-section-head">
      <p class="cp-eyebrow">核心体验</p>
      <h2>化繁为简，每一步都顺手。</h2>
      <p>把高频截图里最容易打断思路的几件小事，全部收进一个原生窗口与顶部菜单栏里。</p>
    </header>

    <div class="cp-bento">
      <article class="cp-card cp-span-7">
        <div>
          <p class="cp-card-kicker">双路径输出</p>
          <h3>一次截取，两条路同时走完。</h3>
          <p class="cp-card-desc">默认同时开启「写入剪贴板」与「保存到指定目录」。截完图既能立刻 ⌘V 贴进聊天和文档，也会按时间戳存好原图；两个开关彼此独立，随时可在主窗口或菜单栏单点切换。</p>
        </div>
        <div class="cp-dual-visual" aria-label="截图双输出流程">
          <div class="cp-flow-source">
            <span class="cp-flow-badge is-blue">触发截屏</span>
            <strong>区域 / 窗口 / 全屏</strong>
            <span>原生 screencapture</span>
          </div>
          <div class="cp-flow-arrow" aria-hidden="true">→</div>
          <div class="cp-flow-targets">
            <div class="cp-flow-target">
              <span class="cp-flow-badge is-green">✓ 写入剪贴板</span>
              <strong>直接 ⌘V 粘贴使用</strong>
              <span>微信、飞书、文档、笔记即贴即用</span>
            </div>
            <div class="cp-flow-target">
              <span class="cp-flow-badge is-blue">✓ 保存到本地</span>
              <strong>自动落盘留存原图</strong>
              <span>~/Pictures/Capit · 支持按日期分目录</span>
            </div>
          </div>
        </div>
      </article>

      <article class="cp-card cp-card-hud cp-span-5">
        <div>
          <p class="cp-card-kicker">定时延时</p>
          <h3>5 秒或 10 秒，从容展开菜单。</h3>
          <p class="cp-card-desc">对区域、窗口、全屏三种模式统一生效。先打开右键菜单或悬停提示，再从容框选。</p>
        </div>
        <figure class="cp-hud-visual">
          <img
            src="${IMG}/countdown-hud.png"
            alt="Capit 透明圆角倒计时浮窗：蓝色大号数字 5、秒后开始框选提示与取消按钮"
            width="432"
            height="432"
            loading="lazy"
            decoding="async"
          >
          <figcaption>圆角透明浮窗不抢当前焦点，截屏前自动收起，不会被截进画面。</figcaption>
        </figure>
      </article>

      <article class="cp-card cp-card-dark cp-span-5">
        <div>
          <p class="cp-card-kicker">全局快捷键</p>
          <h3>默认避开系统键位，冲突实时可见。</h3>
          <p class="cp-card-desc">不与系统自带的 ⇧⌘3 / 4 / 5 冲突，随时在偏好设置里改键，并立刻看到「已生效」或「有冲突」状态。</p>
        </div>
        <div class="cp-shortcuts">
          <div class="cp-shortcut-row">
            <div class="cp-shortcut-label">
              <strong>区域截图</strong>
              <span>框选时按空格可切窗口</span>
            </div>
            <div class="cp-keycaps"><kbd>⇧</kbd><kbd>⌘</kbd><kbd>6</kbd></div>
          </div>
          <div class="cp-shortcut-row">
            <div class="cp-shortcut-label">
              <strong>窗口截图</strong>
              <span>可选是否保留窗口阴影</span>
            </div>
            <div class="cp-keycaps"><kbd>⇧</kbd><kbd>⌘</kbd><kbd>7</kbd></div>
          </div>
          <div class="cp-shortcut-row">
            <div class="cp-shortcut-label">
              <strong>全屏截图</strong>
              <span>一键截取当前屏幕</span>
            </div>
            <div class="cp-keycaps"><kbd>⇧</kbd><kbd>⌘</kbd><kbd>8</kbd></div>
          </div>
        </div>
      </article>

      <article class="cp-card cp-card-settings cp-span-7">
        <div>
          <p class="cp-card-kicker">偏好设置与归档</p>
          <h3>目录、格式与命名，全按你的习惯。</h3>
          <p class="cp-card-desc">调用原生 macOS 文件夹选择器指定任意保存位置，按需开启按日期自动建子文件夹，并自由切换图片格式与文件名前缀。</p>
          <div class="cp-pills">
            <span class="cp-pill">PNG</span>
            <span class="cp-pill">JPG</span>
            <span class="cp-pill">WEBP</span>
            <span class="cp-pill">TIFF</span>
            <span class="cp-pill">YYYY-MM-DD 自动归档</span>
          </div>
        </div>
        <div class="cp-settings-frame">
          <img
            src="${IMG}/settings.png"
            alt="Capit 偏好设置界面：保存目录选择、图片格式、文件名前缀、按日期自动分文件夹与全局快捷键状态"
            width="1520"
            height="1280"
            loading="lazy"
            decoding="async"
          >
        </div>
      </article>
    </div>
  </div>
</section>

<section id="appearance" class="cp-band cp-band-dark">
  <div class="cp-wrap">
    <header class="cp-section-head">
      <p class="cp-eyebrow">原生 AppKit 外观</p>
      <h2>浅色通透，深色沉静。</h2>
      <p>基于 nsh（Native Shell）构建原生 AppKit 界面，自动跟随系统浅色与深色模式，没有浏览器套壳的笨重感。</p>
    </header>

    <div class="cp-appearance-shell">
      <input class="cp-appearance-radio" type="radio" name="cp-theme" id="cp-theme-dark" checked>
      <input class="cp-appearance-radio" type="radio" name="cp-theme" id="cp-theme-light">

      <div class="cp-segmented-wrap">
        <div class="cp-segmented" role="group" aria-label="切换深浅色预览">
          <label for="cp-theme-dark">深色模式</label>
          <label for="cp-theme-light">浅色模式</label>
        </div>
      </div>

      <div class="cp-appearance-stage">
        <div class="cp-appearance-frame">
          <figure class="cp-appearance-shot is-dark">
            <img
              src="${IMG}/main-dark.png"
              alt="Capit 深色模式主界面"
              width="1520"
              height="1280"
              loading="lazy"
              decoding="async"
            >
          </figure>
          <figure class="cp-appearance-shot is-light">
            <img
              src="${IMG}/main-light.png"
              alt="Capit 浅色模式主界面"
              width="1520"
              height="1280"
              loading="lazy"
              decoding="async"
            >
          </figure>
        </div>
      </div>
    </div>
  </div>
</section>

<section id="details" class="cp-band cp-band-gray">
  <div class="cp-wrap">
    <header class="cp-section-head">
      <p class="cp-eyebrow">打磨细节</p>
      <h2>小地方，也按原生标准做。</h2>
    </header>

    <div class="cp-specs-grid">
      <div class="cp-spec-item">
        <p class="cp-spec-value">40 条历史</p>
        <p>本地保留最近 40 次截图的缩略图与大图预览，支持重新复制图片、定位 Finder 或连同本地文件一起删除。</p>
      </div>
      <div class="cp-spec-item">
        <p class="cp-spec-value">原生框选</p>
        <p>底层直调系统 <code>/usr/sbin/screencapture</code>，完整保留 Retina 清晰度、多显示器支持与窗口阴影控制。</p>
      </div>
      <div class="cp-spec-item">
        <p class="cp-spec-value">菜单栏常驻</p>
        <p>关闭主窗口后仍在顶部菜单栏安静待命，可随时一键截屏或单独开关剪贴板与目录保存。</p>
      </div>
      <div class="cp-spec-item">
        <p class="cp-spec-value">开源透明</p>
        <p>全部代码以 MIT 协议开源，无联网上传、无账号登录，截图文件只在你的 Mac 本地流转。详见<a href="/works/capit/privacy/">隐私政策</a>。</p>
      </div>
    </div>
  </div>
</section>

<section id="download" class="cp-band cp-band-white">
  <div class="cp-wrap">
    <div class="cp-download-head">
      <img src="${IMG}/icon.png" alt="" width="68" height="68" aria-hidden="true">
      <h2>现在就试试 Capit。</h2>
      <p>按你的 Mac 芯片下载对应安装包，解压后将 <code>Capit.app</code> 拖入「应用程序」即可使用。</p>
    </div>

    <div class="cp-download-grid">
      <div class="cp-dl-card">
        <div>
          <p class="cp-dl-chip">Apple Silicon</p>
          <h3>M1 / M2 / M3 / M4 系列 Mac</h3>
          <p>下载 <code>Capit-*-macos-arm64.zip</code>，原生 Apple Silicon 构建，经过 Developer ID 签名与 Apple 公证。</p>
        </div>
        <a class="cp-btn-primary" href="${RELEASES}">前往 Releases 下载</a>
      </div>

      <div class="cp-dl-card">
        <div>
          <p class="cp-dl-chip">Intel Mac</p>
          <h3>x86_64 芯片 Mac</h3>
          <p>下载 <code>Capit-*-macos-x86_64.zip</code>，需要 macOS 14.0 及以上系统，开源免费。</p>
        </div>
        <a class="cp-btn-primary" href="${RELEASES}">前往 Releases 下载</a>
      </div>
    </div>

    <div class="cp-note-box">
      <strong>首次使用提示：</strong>首次截屏时 macOS 会弹出「屏幕录制」授权提醒，在「系统设置 → 隐私与安全性 → 屏幕录制」中允许 Capit 后，即可正常截取其他应用窗口。
    </div>

    <div class="cp-dev-box">
      <h3>从源码运行</h3>
      <p>如果你装有 <a href="https://nsh.dev">nsh CLI</a>，也可以克隆 <a href="${REPO}">GitHub 仓库</a>在本地热重载运行或自行打包：</p>
      <div class="cp-terminal">
        <div class="cp-terminal-bar" aria-hidden="true">
          <span class="cp-terminal-dot"></span>
          <span class="cp-terminal-dot"></span>
          <span class="cp-terminal-dot"></span>
          <span class="cp-terminal-title">zsh — Capit</span>
        </div>
        <pre><code>git clone https://github.com/ldehai/Capit.git
cd Capit

nsh run                           <span class="cp-dim"># 原生 AppKit 开发热重载</span>
nsh check &amp;&amp; nsh test             <span class="cp-dim"># 类型检查与无头自动化测试</span>
nsh package --target macos -o dist</code></pre>
      </div>
    </div>
  </div>
</section>
`
  );
}

/** Public privacy policy for the Mac App Store listing. */
export function capitPrivacyPage(bodyHtml: string): SafeHtml {
  return layout(
    {
      path: '/works/capit/privacy/',
      title: 'Capit 隐私政策',
      description: 'Capit macOS 截图工具的隐私政策：不联网、不收集任何数据，截图和历史记录只保存在本地 Mac 上。',
      section: '/works/',
    },
    html`
<article class="wrap post">
  <p class="cp-privacy-crumb"><a href="/works/capit/">Capit</a></p>
  <header class="post-header"><h1>Capit 隐私政策 / Privacy Policy</h1></header>
  <div class="prose">${raw(bodyHtml)}</div>
</article>`
  );
}
