/**
 * Works shown on the home page and /works/. A work with `page` gets its own product page under
 * /works/<id>/ (see src/pages/); otherwise `link` (if any) is used.
 */
export interface Work {
  id: string;
  name: string;
  /** One sentence saying what it does, in the user's terms */
  summary: string;
  kind: string;
  /** Spec rows shown as a small data table; keep values factual */
  specs: Array<[label: string, value: string]>;
  status: '开发中' | '已发布' | '已归档';
  /** The work's own brand color, used as its marker on the neutral site */
  color: string;
  page?: boolean;
  link?: { href: string; label: string };
}

export const works: Work[] = [
  {
    id: 'linguamark',
    name: 'LinguaMark',
    summary: '读英文网页时，把译文和生词释义放在原文旁边，顺手攒下带原句的生词本。',
    kind: '浏览器插件',
    specs: [
      ['平台', 'Chrome / Edge'],
      ['技术', 'TypeScript, Manifest V3；可接 DeepSeek / Gemini / OpenAI / Claude'],
    ],
    status: '已发布',
    color: '#a0523c',
    page: true,
  },
  {
    id: 'capit',
    name: 'Capit',
    summary: 'macOS 截图小工具：一次截图，同时写入剪贴板并保存到指定目录，不用每次重新选择保存方式。',
    kind: 'macOS App',
    specs: [
      ['平台', 'macOS 14+（Apple Silicon / Intel）'],
      ['技术', 'TypeScript (nsh Native Shell), AppKit, screencapture'],
    ],
    status: '已发布',
    color: '#007aff',
    page: true,
    link: { href: 'https://github.com/ldehai/Capit', label: '在 GitHub 查看源码' },
  },
  {
    id: 'vessel',
    name: 'vessel',
    summary: '给 AI Agent 用的沙箱运行时：每个沙箱是一台 microVM，从预热好的快照恢复会话只要几十毫秒，还能把正在运行的沙箱 fork 成多个分支。',
    kind: 'Agent 沙箱',
    specs: [
      ['语言', 'Go'],
      ['接入', 'Kubernetes, REST / Python SDK, 兼容 E2B SDK'],
    ],
    status: '开发中',
    color: '#5f4b8b',
    page: true,
    link: { href: 'https://github.com/ldehai/vessel', label: '在 GitHub 查看源码' },
  },
  {
    id: 'mikago',
    name: 'miKago',
    summary: '用 Go 写的分布式消息中间件，兼容 Kafka 协议，内置 Raft 共识，不依赖任何外部组件。',
    kind: '基础设施',
    specs: [
      ['语言', 'Go'],
      ['特点', 'Kafka 兼容, Raft, 零外部依赖'],
    ],
    status: '开发中',
    color: '#0f6e7a',
    page: true,
    link: { href: 'https://github.com/ldehai/miKago', label: '在 GitHub 查看源码' },
  },
  {
    id: 'frenchear',
    name: 'FrenchEar 法语耳朵',
    summary: '靠听学加拿大法语：句子自动朗读，逐词和搭配重复，再替换人称、宾语和形容词组成新句子，碎片时间不看屏幕也能练。',
    kind: 'iOS App',
    specs: [
      ['平台', 'iOS'],
      ['内容', '加拿大法语日常对话'],
    ],
    status: '开发中',
    color: '#3a5a9b',
  },
];
