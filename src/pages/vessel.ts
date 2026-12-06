import { html, type SafeHtml } from '../lib/html.ts';
import { layout } from '../templates/layout.ts';
import { code, factTable, media, roadmap, section } from './product-kit.ts';

const IMG = '/works/vessel';
const REPO = 'https://github.com/ldehai/vessel';

/**
 * Hero: bars grow in real-time proportion to the measured latencies (1 ms = 6 ms of animation),
 * so the restore path visibly finishes long before a full boot.
 */
const RACE = [
  { label: '完整启动一台 microVM（boot + exec）', ms: 524, cls: 'is-boot' },
  { label: '从快照恢复一个会话', ms: 79, cls: 'is-restore' },
  { label: '从同一模板并发恢复 10 个会话，全部就绪', ms: 173, cls: 'is-clones' },
];

/** Shared scale for the race: the track is 600 ms wide */
const SCALE_MS = 600;
const raceDiagram = html`
<figure class="vs-race">
  <ul class="vs-race-rows">
    ${RACE.map(
      (r) => html`<li class="${r.cls}">
        <span class="vs-race-label">${r.label}</span>
        <span class="vs-race-track"><span class="vs-race-bar" style="--w: ${((r.ms / SCALE_MS) * 100).toFixed(2)}%"></span><span class="vs-race-value" style="--w: ${((r.ms / SCALE_MS) * 100).toFixed(2)}%">${r.ms} ms</span></span>
      </li>`
    )}
  </ul>
  <figcaption>按真实耗时等比放慢播放。数据来自项目 README：Ubuntu 24.04、KVM、Cloud Hypervisor v52，128 MiB 模板，10 次测量。</figcaption>
</figure>`;

const archDiagram = html`
<figure class="pp-diagram">
  <svg class="vs-arch" viewBox="0 0 680 300" role="img" aria-labelledby="vs-arch-title">
    <title id="vs-arch-title">结构：Kubernetes、REST 与 Python SDK、E2B SDK 三个入口进入同一个 vessel 守护进程，再由驱动启动 Cloud Hypervisor microVM 或进程沙箱；虚拟机里运行 vessel agent，通过 vsock 通信</title>
    ${[
      ['Kubernetes', 'containerd shim'],
      ['你的 AI 应用', 'REST / Python SDK'],
      ['E2B SDK', '兼容接口，改两个环境变量'],
    ].map(
      ([a, b], i) => html`<g transform="translate(10 ${20 + i * 90})">
        <rect width="170" height="64" rx="8" class="vs-box"/>
        <text x="85" y="28" class="vs-strong">${a}</text>
        <text x="85" y="48" class="vs-soft">${b}</text>
        <path d="M170 32 H230" class="vs-flow"/>
      </g>`
    )}
    <g transform="translate(240 20)">
      <rect width="180" height="244" rx="10" class="vs-box is-core"/>
      <text x="90" y="80" class="vs-strong">vessel 守护进程</text>
      <text x="90" y="110" class="vs-soft">create · exec</text>
      <text x="90" y="130" class="vs-soft">snapshot · fork</text>
      <text x="90" y="150" class="vs-soft">restore</text>
      <text x="90" y="190" class="vs-soft">单个静态 Go 二进制</text>
    </g>
    <path d="M420 102 H490" class="vs-flow"/>
    <path d="M420 188 H490" class="vs-flow"/>
    <g transform="translate(490 60)">
      <rect width="180" height="84" rx="8" class="vs-box"/>
      <text x="90" y="26" class="vs-strong">Cloud Hypervisor</text>
      <text x="90" y="46" class="vs-soft">microVM，生产环境</text>
      <rect x="18" y="56" width="144" height="20" rx="4" class="vs-guest"/>
      <text x="90" y="70" class="vs-tiny">guest 内核 + vessel agent</text>
    </g>
    <g transform="translate(490 156)">
      <rect width="180" height="64" rx="8" class="vs-box"/>
      <text x="90" y="28" class="vs-strong">process 驱动</text>
      <text x="90" y="48" class="vs-soft">命名空间隔离，无需 KVM</text>
    </g>
  </svg>
  <figcaption>同一个引擎，三个入口。驱动可替换：microVM 用于生产，process 驱动用于开发和没有 KVM 的机器。</figcaption>
</figure>`;

const snapshotDiagram = html`
<figure class="pp-diagram">
  <svg class="vs-snap" viewBox="0 0 680 250" role="img" aria-labelledby="vs-snap-title">
    <title id="vs-snap-title">示意：准备好一个模板沙箱并打快照，之后每个新会话都从快照恢复，跳过内核启动</title>
    <g transform="translate(10 80)">
      <rect width="160" height="90" rx="8" class="vs-box is-core"/>
      <text x="80" y="32" class="vs-strong">模板沙箱</text>
      <text x="80" y="54" class="vs-soft">装好 Python</text>
      <text x="80" y="72" class="vs-soft">解释器已预热</text>
    </g>
    <path d="M170 125 H230" class="vs-flow"/>
    <g transform="translate(240 92)">
      <path d="M0 10 Q0 0 10 0 H90 Q100 0 100 10 V56 Q100 66 90 66 H10 Q0 66 0 56 Z" class="vs-box"/>
      <text x="50" y="30" class="vs-strong">快照</text>
      <text x="50" y="50" class="vs-soft">内存 + 磁盘</text>
    </g>
    ${[0, 1, 2, 3].map(
      (i) => html`<g class="vs-session vs-session-${i}">
        <path d="M340 125 C380 125 380 ${30 + i * 60} 420 ${30 + i * 60}" class="vs-flow"/>
        <rect x="430" y="${10 + i * 60}" width="150" height="40" rx="6" class="vs-box"/>
        <text x="505" y="${35 + i * 60}" class="vs-strong">会话 ${i + 1}</text>
      </g>`
    )}
    <text x="600" y="125" class="vs-note">每个约 79 ms</text>
  </svg>
  <figcaption>示意图：环境只准备一次，之后每个对话从快照恢复出一个新会话。内存按需缺页加载，不用先读入整个内存镜像。</figcaption>
</figure>`;

const forkDiagram = html`
<figure class="pp-diagram">
  <svg class="vs-fork" viewBox="0 0 680 200" role="img" aria-labelledby="vs-fork-title">
    <title id="vs-fork-title">示意：一个已经运行了一段时间的会话被 fork 成两个分支，分支各自继续，互不影响</title>
    <path d="M20 100 H250" class="vs-track"/>
    <circle cx="60" cy="100" r="6" class="vs-step"/><circle cx="130" cy="100" r="6" class="vs-step"/><circle cx="200" cy="100" r="6" class="vs-step"/>
    <text x="130" y="76" class="vs-soft">会话运行中：装依赖、读文件、跑测试</text>
    <circle cx="260" cy="100" r="11" class="vs-fork-point"/>
    <text x="260" y="138" class="vs-strong">fork</text>
    <path d="M271 100 C330 100 330 40 400 40 H640" class="vs-branch vs-branch-a"/>
    <path d="M271 100 C330 100 330 160 400 160 H640" class="vs-branch vs-branch-b"/>
    <text x="420" y="28" class="vs-soft is-left">分支 A：试方案一</text>
    <text x="420" y="188" class="vs-soft is-left">分支 B：试方案二</text>
  </svg>
  <figcaption>示意图：fork 复制的是运行中会话的完整状态，而不只是干净的模板，适合 Agent 同时探索几条路线。</figcaption>
</figure>`;

export function vesselPage(): SafeHtml {
  return layout(
    {
      path: '/works/vessel/',
      title: 'vessel：给 AI Agent 用的沙箱运行时',
      description:
        'vessel 是给 AI Agent 用的开源沙箱运行时：每个会话一台 microVM，从快照恢复只要几十毫秒，支持 fork 运行中的沙箱，可接入 Kubernetes，兼容 E2B SDK。',
      section: '/works/',
      bodyClass: 'page-pp page-vs',
      styles: ['/styles/product.css'],
    },
    html`
<section class="wrap pp-hero">
  <p class="pp-crumb"><a href="/works/">项目</a></p>
  <h1 class="pp-title">vessel</h1>
  <p class="pp-lede">给 AI Agent 用的沙箱运行时。每个会话一台 microVM，从快照恢复只要几十毫秒。</p>
  <p class="pp-sub">Go 写的单个静态二进制，可以自己部署，支持 x86_64 和 arm64。开源，开发中。</p>
  <p class="pp-actions"><a class="pp-button" href="${REPO}">在 GitHub 查看源码</a></p>
</section>

<section class="wrap pp-showcase">${raceDiagram}</section>

${section(
  '每个会话一台真正的虚拟机',
  html`<p>Agent 刚写出来的代码，不适合和你的服务共用一个内核跑。vessel 给每个会话一台硬件隔离的 microVM：独立的内核、独立的文件系统，出了问题也只影响它自己。</p>
  <p>vessel 不自己写虚拟机监控器，而是用成熟的 Cloud Hypervisor，自己做上面那层：管理沙箱的创建、执行、快照、fork 和恢复。虚拟机里跑的是同一个 vessel 二进制（agent 子命令），通过 vsock 和宿主机通信。</p>`,
  archDiagram
)}

${section(
  '快照恢复：跳过内核启动',
  html`<p>Agent 的用法几乎总是一样的：先把环境准备好（装 Python、预热解释器、加载客户端），然后给每个对话克隆一份。vessel 把这一步当作核心功能来做。</p>
  ${factTable([
    ['完整启动', '524 ms（128 MiB），和 Kata 同一量级'],
    ['从快照恢复', '79 ms（128 MiB），会话的主路径'],
    ['并发恢复 10 个', '全部就绪 173 ms，平均每个 17 ms'],
  ])}
  <p>恢复时内存用 userfaultfd 按需缺页加载，不必先把整块内存读进来，再加上预先启动好的虚拟机进程池；每个克隆用硬链接的快照覆盖层和独立的 vsock，可以并发恢复。</p>`,
  snapshotDiagram
)}

${section(
  'fork 一个正在运行的沙箱',
  html`<p>除了从干净的模板克隆，vessel 还能对一个已经跑了一段时间、带着会话状态的沙箱做 fork：暂停、快照、恢复出一个副本，两边各自继续。</p>
  <p>这让 Agent 可以在同一个起点上同时尝试几种做法，不用把前面的步骤重跑一遍。作者文章里的实测，fork 一个运行中的沙箱约 86 毫秒。</p>`,
  forkDiagram
)}

${section(
  '一行配置接进 Kubernetes',
  html`<p>vessel 提供 containerd shim，在 pod 上写 <code>runtimeClassName: vessel</code> 就能把 pod 跑在 microVM 里，不需要另起一套编排系统。</p>
  <p>再加一个注解，pod 会从缓存的模板快照恢复，而不是从头启动。<code>kubectl exec</code> 和 pod 网络都已支持。</p>`,
  code(
    'yaml',
    `apiVersion: v1
kind: Pod
metadata:
  name: agent-session
  annotations:
    vessel.dev/template: "python-3.12"   # 从这个模板快照恢复
spec:
  runtimeClassName: vessel
  containers:
    - name: sandbox
      image: registry/agent-sandbox:latest`
  )
)}

${section(
  '从 E2B 迁移：改两个环境变量',
  html`<p>vessel 同时提供和 E2B 兼容的控制面接口。用 E2B SDK 的项目，把下面两个环境变量指向自己部署的 vessel，业务代码不用改。</p>
  <p>目前兼容的是创建、列出和销毁沙箱；文件和进程操作走 vessel 自己的 <code>/v1/sandboxes/{id}/exec</code>。</p>`,
  code(
    'bash',
    `export E2B_API_URL="http://localhost:7070"
export E2B_API_KEY="local"`
  )
)}

${section(
  '一条命令部署',
  html`<p>编译后运行 <code>vessel up</code>，它会依次：</p>
  <ol>
    <li>检测 KVM 和 CPU 架构；</li>
    <li>下载 Cloud Hypervisor 和官方 guest 内核；</li>
    <li>用 Alpine 和 vessel 自己构建 rootfs；</li>
    <li>启动 API，并打印可以直接复制的示例。</li>
  </ol>
  <p>不需要 Docker 或数据库。没有 KVM 的机器会自动改用 process 驱动，接口照常可用。下面是在没有 KVM 的机器上的真实操作，用的就是 process 驱动。</p>
  ${media({
    src: `${IMG}/terminal.webp`,
    still: `${IMG}/terminal-still.webp`,
    alt: '终端实录：vessel run 在沙箱里执行命令，vessel serve 启动 API，Python SDK 创建沙箱并执行命令，curl 调用 E2B 兼容接口',
    width: 1350,
    height: 549,
    caption: '实录：命令行、REST API、Python SDK 和 E2B 兼容接口（process 驱动）。',
    className: 'is-dark pp-terminal',
  })}`
)}

${section(
  'Python SDK',
  html`<p>SDK 只有一个文件，只用 Python 标准库。录屏里的 <code>demo.py</code> 用的就是前面几行：</p>`,
  code(
    'python',
    `from vessel import VesselClient

v = VesselClient("http://localhost:7070")
sb = v.create(driver="process")   # 有 KVM 时用 "cloudhypervisor"
print(sb.exec(["python3", "-c", "print(42)"]).stdout)

clone = sb.fork("/var/lib/vessel/snap-1")   # fork 需要 microVM 驱动`
  )
)}

${section(
  '进度',
  html`<p>源码在 <a href="${REPO}">GitHub</a>。真机验证用仓库里的 KVM 和 containerd 端到端脚本。</p>`,
  roadmap([
    { done: true, title: 'v0.1', detail: '100 ms 以内的会话恢复：快照、恢复、fork、REST、Python SDK' },
    { done: true, title: 'v0.2', detail: '按需缺页恢复、并发克隆、虚拟机进程池、vessel up' },
    { done: true, title: 'v0.2.x', detail: 'E2B 兼容控制面' },
    { done: true, title: 'v0.3.0', detail: 'containerd shim、Kubernetes RuntimeClass、pod 网络' },
    { done: true, title: 'v0.3.1', detail: '联网 pod 也走快照恢复' },
    { done: false, title: '下一步', detail: '真实集群端到端测试、E2B 数据面兼容、erofs 镜像分层' },
  ])
)}
`
  );
}
