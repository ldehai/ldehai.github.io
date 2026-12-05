/**
 * Works shown on the home page (featured) and /works/ (full showcase). A work with `page` gets its
 * own product page under /works/<id>/ (see src/pages/); otherwise `link` (if any) is used.
 */
export interface WorkAction {
  href: string;
  label: string;
}

export interface WorkPreview {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Visual framing hint for the screenshot stage */
  theme?: 'light' | 'dark';
}

export interface Work {
  id: string;
  name: string;
  /** One sentence saying what it does, in the user's terms */
  summary: string;
  kind: string;
  /** Short factual highlights rendered as compact chips */
  highlights: string[];
  /** Spec rows shown as a compact data line; keep values factual */
  specs: Array<[label: string, value: string]>;
  status: '开发中' | '已发布' | '已归档';
  /** The work's own brand color, used as its marker on the neutral site */
  color: string;
  /** Shown in the featured shelf on the home page */
  featured?: boolean;
  icon?: string;
  preview?: WorkPreview;
  page?: boolean;
  link?: WorkAction;
  /** Direct secondary actions shown alongside the product page link */
  actions?: WorkAction[];
  /** Optional related blog post linked beneath actions on /works/ */
  relatedPost?: WorkAction;
}

export const works: Work[] = [
  {
    id: 'linguamark',
    name: 'LinguaMark',
    summary: '读英文网页时，把译文和生词释义放在原文旁边，顺手攒下带原句的生词本。',
    kind: '浏览器插件',
    highlights: ['7.9 万离线词库', '默认不上传网页', 'Chrome / Edge'],
    specs: [
      ['平台', 'Chrome / Edge'],
      ['技术', 'TypeScript, Manifest V3；可接 DeepSeek / Gemini / OpenAI / Claude'],
    ],
    status: '已发布',
    color: '#a0523c',
    featured: true,
    preview: {
      src: '/works/linguamark/bilingual.webp',
      alt: 'LinguaMark 双语伴读界面：英文段落下方对照中文译文，重点生词自动标记',
      width: 1440,
      height: 940,
      theme: 'light',
    },
    page: true,
    actions: [
      {
        href: 'https://chromewebstore.google.com/detail/cgkmafcbaakmlbopknlcaoablkmfjhkh',
        label: 'Chrome 商店',
      },
      {
        href: 'https://microsoftedge.microsoft.com/addons/detail/ebeonhklbbkekihklomiapahfehlmdhf',
        label: 'Edge 商店',
      },
    ],
    relatedPost: {
      href: '/2026/12/05/linguamark-local-dictionary-optimization.html',
      label: 'LinguaMark 本地词典优化复盘',
    },
  },
  {
    id: 'capit',
    name: 'Capit',
    summary: 'macOS 截图小工具：一次截图，同时写入剪贴板并保存到指定目录，不用每次重新选择保存方式。',
    kind: 'macOS App',
    highlights: ['剪贴板 + 目录双输出', '原生 AppKit', 'MIT 开源'],
    specs: [
      ['平台', 'macOS 14+（Apple Silicon / Intel）'],
      ['技术', 'TypeScript (nsh Native Shell), AppKit, screencapture'],
    ],
    status: '已发布',
    color: '#007aff',
    featured: true,
    icon: '/works/capit/icon.png',
    preview: {
      src: '/works/capit/main-light.png',
      alt: 'Capit macOS 主界面：区域、窗口、全屏入口，双输出开关与最近截图历史',
      width: 1520,
      height: 1280,
      theme: 'light',
    },
    page: true,
    link: { href: 'https://github.com/ldehai/Capit', label: 'GitHub' },
    actions: [
      { href: 'https://github.com/ldehai/Capit/releases/latest', label: '下载 macOS 版' },
      { href: 'https://github.com/ldehai/Capit', label: 'GitHub' },
    ],
  },
  {
    id: 'vessel',
    name: 'vessel',
    summary: '给 AI Agent 用的沙箱运行时：每个沙箱是一台 microVM，从预热好的快照恢复会话只要几十毫秒，还能把正在运行的沙箱 fork 成多个分支。',
    kind: 'Agent 沙箱',
    highlights: ['79 ms 快照恢复', '运行态 Fork', '兼容 E2B SDK'],
    specs: [
      ['语言', 'Go'],
      ['接入', 'Kubernetes, REST / Python SDK, 兼容 E2B SDK'],
    ],
    status: '开发中',
    color: '#5f4b8b',
    preview: {
      src: '/works/vessel/terminal-still.webp',
      alt: 'vessel 终端演示：启动守护进程并通过 Python SDK 在 23 ms 内创建隔离沙箱',
      width: 1350,
      height: 549,
      theme: 'dark',
    },
    page: true,
    link: { href: 'https://github.com/ldehai/vessel', label: 'GitHub 源码' },
    actions: [{ href: 'https://github.com/ldehai/vessel', label: 'GitHub 源码' }],
  },
  {
    id: 'mikago',
    name: 'miKago',
    summary: '用 Go 写的分布式消息中间件，兼容 Kafka 协议，内置 Raft 共识，不依赖任何外部组件。',
    kind: '基础设施',
    highlights: ['Kafka 协议兼容', '内置 Raft 共识', '零外部依赖'],
    specs: [
      ['语言', 'Go'],
      ['特点', 'Kafka 兼容, Raft, 零外部依赖'],
    ],
    status: '开发中',
    color: '#0f6e7a',
    preview: {
      src: '/works/mikago/dashboard.webp',
      alt: 'miKago 三节点集群监控面板：实时请求率、吞吐量、延迟曲线与分区状态',
      width: 1440,
      height: 790,
      theme: 'dark',
    },
    page: true,
    link: { href: 'https://github.com/ldehai/miKago', label: 'GitHub 源码' },
    actions: [{ href: 'https://github.com/ldehai/miKago', label: 'GitHub 源码' }],
  },
  {
    id: 'frenchear',
    name: 'FrenchEar 法语耳朵',
    summary: '靠听学加拿大法语：句子自动朗读，逐词和搭配重复，再替换人称、宾语和形容词组成新句子，碎片时间不看屏幕也能练。',
    kind: 'iOS App',
    highlights: ['加拿大法语', '盲听跟读', '句式替换训练'],
    specs: [
      ['平台', 'iOS'],
      ['内容', '加拿大法语日常对话'],
    ],
    status: '开发中',
    color: '#3a5a9b',
  },
];
