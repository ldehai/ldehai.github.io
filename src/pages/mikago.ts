import { html, type SafeHtml } from '../lib/html.ts';
import { layout } from '../templates/layout.ts';
import { code, factTable, media, roadmap, section } from './product-kit.ts';

const IMG = '/works/mikago';
const REPO = 'https://github.com/ldehai/miKago';

/** Animated illustration of Raft log replication (CSS keyframes in product.css) */
const raftDiagram = html`
<figure class="pp-diagram">
  <svg class="mk-raft" viewBox="0 0 680 300" role="img" aria-labelledby="mk-raft-title">
    <title id="mk-raft-title">示意：生产者把消息发给 leader，leader 复制到两个 follower，多数节点确认后才向生产者返回 ack</title>
    <g class="mk-links">
      <line x1="140" y1="150" x2="270" y2="150"/>
      <line x1="420" y1="132" x2="520" y2="66"/>
      <line x1="420" y1="168" x2="520" y2="234"/>
    </g>
    <g class="mk-node">
      <rect x="20" y="118" width="120" height="64" rx="8"/>
      <text x="80" y="146" class="mk-name">生产者</text>
      <text x="80" y="166" class="mk-role">kafka-go 客户端</text>
      <text x="80" y="206" class="mk-ack">收到 ack</text>
    </g>
    <g class="mk-node is-leader">
      <rect x="270" y="104" width="150" height="92" rx="8"/>
      <text x="345" y="128" class="mk-name">Broker 1</text>
      <text x="345" y="146" class="mk-role">Leader</text>
      <g class="mk-log" transform="translate(299 160)">
        <rect width="18" height="18"/><rect x="24" width="18" height="18"/><rect x="48" width="18" height="18"/>
        <rect x="72" width="18" height="18" class="mk-new mk-new-leader"/>
      </g>
      <text x="345" y="220" class="mk-commit">多数派已确认，提交</text>
    </g>
    ${[
      { y: 30, name: 'Broker 2', cls: 'mk-new-f2' },
      { y: 198, name: 'Broker 3', cls: 'mk-new-f3' },
    ].map(
      (f) => html`<g class="mk-node">
      <rect x="520" y="${f.y}" width="140" height="72" rx="8"/>
      <text x="590" y="${f.y + 22}" class="mk-name">${f.name}</text>
      <text x="590" y="${f.y + 38}" class="mk-role">Follower</text>
      <g class="mk-log" transform="translate(545 ${f.y + 46})">
        <rect width="16" height="16"/><rect x="22" width="16" height="16"/><rect x="44" width="16" height="16"/>
        <rect x="66" width="16" height="16" class="mk-new ${f.cls}"/>
      </g>
    </g>`
    )}
    <circle r="7" cx="140" cy="150" class="mk-dot mk-dot-produce"/>
    <circle r="6" cx="420" cy="132" class="mk-dot mk-dot-rep2"/>
    <circle r="6" cx="420" cy="168" class="mk-dot mk-dot-rep3"/>
    <circle r="6" cx="520" cy="66" class="mk-dot mk-dot-ack2 is-ack"/>
    <circle r="6" cx="520" cy="234" class="mk-dot mk-dot-ack3 is-ack"/>
    <circle r="7" cx="270" cy="150" class="mk-dot mk-dot-ack is-ack"/>
  </svg>
  <figcaption>示意图：消息先写进 leader，再复制到 follower；超过半数节点写入后才提交，并向生产者返回 ack。</figcaption>
</figure>`;

const storageDiagram = html`
<figure class="pp-diagram">
  <svg class="mk-storage" viewBox="0 0 680 170" role="img" aria-labelledby="mk-storage-title">
    <title id="mk-storage-title">示意：每个分区由多个 segment 组成，每个 segment 有 .log 数据文件和稀疏 .index 索引，按 offset 二分查找定位</title>
    ${[0, 1, 2].map(
      (i) => html`<g transform="translate(${20 + i * 220} 30)" class="${i === 2 ? 'is-active' : ''}">
        <rect width="200" height="70" rx="6" class="mk-seg"/>
        <text x="14" y="28" class="mk-file">${['00000000000000000000', '00000000000000065536', '00000000000000131072'][i]}.log</text>
        <text x="14" y="50" class="mk-hint">${i === 2 ? '正在追加写入' : '已写满，只读'}</text>
        <rect y="86" width="200" height="40" rx="6" class="mk-idx"/>
        <text x="14" y="111" class="mk-file">.index（稀疏）</text>
      </g>`
    )}
  </svg>
  <figcaption>示意图：按 offset 先选中 segment，再在 .index 里二分查找到文件位置，然后从 .log 顺序读取。文件名就是该 segment 的起始 offset。</figcaption>
</figure>`;

const BENCH: Array<{ label: string; qps: number; mb: number; raw: boolean }> = [
  { label: 'kafka-go 客户端，1 个分区', qps: 884006, mb: 863, raw: false },
  { label: 'kafka-go 客户端，10 个分区', qps: 840305, mb: 821, raw: false },
  { label: '原生 TCP 协议，1 个分区', qps: 1381599, mb: 1349, raw: true },
  { label: '原生 TCP 协议，10 个分区', qps: 1537908, mb: 1502, raw: true },
];

function benchChart(): SafeHtml {
  const max = Math.max(...BENCH.map((b) => b.qps));
  return html`<figure class="pp-bench">
    <table>
      <caption class="visually-hidden">写入吞吐（1KB 消息）</caption>
      <thead><tr><th scope="col">场景</th><th scope="col">每秒消息数</th></tr></thead>
      <tbody>
        ${BENCH.map(
          (b) => html`<tr>
          <th scope="row">${b.label}</th>
          <td>
            <span class="pp-bar${b.raw ? ' is-strong' : ''}" style="--w: ${((b.qps / max) * 100).toFixed(1)}%"></span>
            <span class="pp-bar-value">${b.qps.toLocaleString('en-US')}<small>${b.mb.toLocaleString('en-US')} MB/s</small></span>
          </td>
        </tr>`
        )}
      </tbody>
    </table>
    <figcaption>数据来自项目 README：MacBook Pro（Apple Silicon），1KB 消息，单节点写入。</figcaption>
  </figure>`;
}

const API_ROWS: Array<[string, string]> = [
  ['Produce', '写入消息'],
  ['Fetch', '按 offset 读取消息'],
  ['Metadata', '发现集群节点和分区 leader'],
  ['OffsetCommit / OffsetFetch', '保存和读取消费组位点'],
  ['FindCoordinator', '查找消费组协调节点'],
  ['ApiVersions', '客户端能力握手'],
  ['CreateTopics', '创建 topic 并指定分区数'],
];

export function mikagoPage(): SafeHtml {
  return layout(
    {
      path: '/works/mikago/',
      title: 'miKago：Go 写的迷你 Kafka',
      description:
        'miKago 是用 Go 写的分布式消息中间件：兼容 Kafka 协议，内置 Raft 共识，单个二进制文件，自带监控面板。',
      section: '/works/',
      bodyClass: 'page-pp page-mk',
      styles: ['/styles/product.css'],
    },
    html`
<section class="wrap pp-hero">
  <p class="pp-crumb"><a href="/works/">作品</a></p>
  <h1 class="pp-title">miKago</h1>
  <p class="pp-lede">用 Go 写的迷你 Kafka。一个二进制文件就是一个 broker，标准 Kafka 客户端直接连。</p>
  <p class="pp-sub">内置 Raft 共识，不需要 ZooKeeper，也不需要 JVM；核心只用 Go 标准库。开源，开发中。</p>
  <p class="pp-actions"><a class="pp-button" href="${REPO}">在 GitHub 查看源码</a></p>
</section>

<section class="wrap pp-showcase">
  ${media({
    src: `${IMG}/dashboard-live.webp`,
    still: `${IMG}/dashboard-live-still.webp`,
    alt: 'miKago 自带监控面板的实时画面：三个节点的状态、写入速率、吞吐量和写入延迟曲线在持续变化',
    width: 1200,
    height: 400,
    eager: true,
    caption: '实录：3 个节点的集群，6 个分区持续写入。面板是 miKago 自带的，2 倍速播放。',
    className: 'is-dark',
  })}
</section>

${section(
  '不需要 ZooKeeper：内置 Raft',
  html`<p>Kafka 传统上靠 ZooKeeper 管理集群。miKago 自己从头实现了 Raft：节点之间用随机超时和投票选出 leader，写入会变成 Raft 日志复制到其他节点，超过半数写入后才确认。</p>
  <p>节点间通信只用 Go 标准库的 <code>net/rpc</code> 和 <code>encoding/gob</code>。分区的 leader 由控制节点分配，节点宕机后自动重新选举。</p>`,
  raftDiagram
)}

${section(
  '节点宕机，集群自己恢复',
  html`<p>右边是真实录屏：关掉当时的 Raft leader（节点 3），面板立刻把它标为离线，剩下两个节点随即选出新的 leader，Raft 任期（term）从 1 变成 2。</p>
  <p>节点之间通过心跳互相通告各自的监控地址，所以打开任意一个节点的面板，都能看到整个集群。</p>`,
  media({
    src: `${IMG}/failover.webp`,
    still: `${IMG}/failover-still.webp`,
    alt: '集群节点卡片：节点 3 变为 offline，节点 1 和节点 2 的 term 从 1 变为 2',
    width: 708,
    height: 152,
    caption: '实录：关掉节点 3 之后的集群状态变化。',
    className: 'is-dark',
  })
)}

${section(
  '像 Kafka 一样落盘',
  html`<ul>
    <li>每个分区由多个 segment 组成：只追加的 <code>.log</code> 数据文件，加上稀疏的 <code>.index</code> 索引，按 offset 二分查找，复杂度 O(log N)。</li>
    <li>segment 写满自动滚动，旧数据按时间清理；进程崩溃后能从磁盘恢复。</li>
    <li>消费者读取时用 <code>sendfile</code> 零拷贝，数据从页缓存直接进网卡缓冲区，不经过用户态。</li>
    <li>写入路径用环形缓冲区攒批：并发的生产者把消息推进缓冲区，由一个写协程批量落盘，一次 <code>Flush()</code>。</li>
  </ul>`,
  storageDiagram
)}

${section(
  '吞吐量',
  html`<p>项目自带两个压测工具：一个用标准的 kafka-go 客户端，测真实客户端下的表现；另一个直接发原生 Kafka 二进制协议，测服务端本身的上限。</p>`,
  benchChart()
)}

${section(
  '标准 Kafka 客户端直接连',
  html`<p>miKago 实现了 Kafka 的二进制协议：长度前缀的 TCP 帧、请求头、MessageSet 和 correlation ID。目前支持核心的一组 API，足够完成生产、消费和消费组位点管理。</p>`,
  factTable(API_ROWS.map(([k, v]) => [html`<code>${k}</code>`, v]), 'pp-api')
)}

${section(
  '自带监控面板',
  html`<p>每个 broker 自带一个网页面板（默认 <code>:8080</code>），每 2 秒刷新：连接数、写入和读取速率、吞吐量、P50/P95/P99 延迟、每个分区的 leader 和高水位，以及消费组积压。</p>
  <p>同一个端口还提供 Prometheus 格式的 <code>/metrics</code> 和 JSON 格式的 <code>/api/metrics</code>。面板是单个 HTML 页面，不依赖外部脚本，可以放在内网使用。</p>`,
  media({
    src: `${IMG}/dashboard.webp`,
    alt: 'miKago 监控面板：集群节点、指标卡片、请求速率、吞吐量、延迟曲线、分区表和消费组积压表',
    width: 1440,
    height: 790,
    caption: '实录截图：分区表和消费组积压表（积压按严重程度着色）。',
    className: 'is-dark',
  })
)}

${section(
  '三条命令起一个集群',
  html`<p>编译后得到一个二进制文件。每个节点指定自己的端口、数据目录和其他节点的 Raft 地址：</p>
  ${code(
    'bash',
    `make build

./mikago -broker-id 1 -port 9091 -admin-port 9181 -data-dir ./data1 \\
  -raft-port 8001 -peers "2@localhost:8002,3@localhost:8003"
./mikago -broker-id 2 -port 9092 -admin-port 9182 -data-dir ./data2 \\
  -raft-port 8002 -peers "1@localhost:8001,3@localhost:8003"
./mikago -broker-id 3 -port 9093 -admin-port 9183 -data-dir ./data3 \\
  -raft-port 8003 -peers "1@localhost:8001,2@localhost:8002"`
  )}
  <p>然后打开任意一个节点的面板，比如 <code>http://localhost:9181</code>。</p>`,
  undefined,
  'pp-wide'
)}

${section(
  '进度',
  html`<p>源码在 <a href="${REPO}">GitHub</a>，MIT 许可。</p>`,
  roadmap([
    { done: true, title: '协议骨架', detail: 'ApiVersions、Metadata、Produce、Fetch' },
    { done: true, title: '磁盘持久化', detail: '.log / .index segment，崩溃恢复' },
    { done: true, title: '多分区与消费组', detail: '消费组位点提交与读取' },
    { done: true, title: 'Raft 复制', detail: '多节点日志复制' },
    { done: true, title: '零拷贝读取', detail: 'Fetch 使用 sendfile' },
    { done: true, title: '分区级 leader', detail: '控制节点均衡分配，宕机自动切换' },
    { done: true, title: '内置监控', detail: '面板、/metrics、/api/metrics' },
    { done: false, title: '精确一次语义', detail: '幂等生产者' },
    { done: false, title: '安全', detail: 'TLS 加密，SASL 认证与 ACL' },
  ])
)}
`
  );
}
