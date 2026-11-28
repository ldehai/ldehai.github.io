/**
 * Content for the LinguaMark live demo. Shared by the server-rendered page and the browser
 * script so the markup and the lookup card always agree.
 */
export interface DemoWord {
  /** Dictionary form shown as the card title (the extension normalises inflections the same way) */
  lemma: string;
  phonetic?: string;
  brief: string;
  full: string;
  phrase?: boolean;
}

export const DEMO_WORDS: Record<string, DemoWord> = {
  reshuffle: { lemma: 'reshuffle', phonetic: '/ˌriːˈʃʌfl/', brief: '改组', full: 'n. （人员、职务的）改组；v. 重新安排' },
  'give rise to': { lemma: 'give rise to', brief: '引发', full: 'phr. 引起，导致', phrase: true },
  speculation: { lemma: 'speculation', phonetic: '/ˌspekjuˈleɪʃn/', brief: '猜测', full: 'n. 猜测，推测；投机' },
  commentator: { lemma: 'commentator', phonetic: '/ˈkɒmənteɪtə(r)/', brief: '评论员', full: 'n. 评论员，解说员' },
  ostensibly: { lemma: 'ostensibly', phonetic: '/ɒˈstensəbli/', brief: '表面上', full: 'adv. 表面上，看似' },
  ephemeral: { lemma: 'ephemeral', phonetic: '/ɪˈfemərəl/', brief: '短暂的', full: 'adj. 短暂的，转瞬即逝的' },
  placate: { lemma: 'placate', phonetic: '/pləˈkeɪt/', brief: '安抚', full: 'v. 安抚，平息（怒气）' },
  restive: { lemma: 'restive', phonetic: '/ˈrestɪv/', brief: '躁动不安', full: 'adj. 焦躁不安的；难以控制的' },
};

/**
 * Paragraphs of the demo article. [[surface]] marks a word whose key equals the surface;
 * [[surface|key]] maps an inflected form to its dictionary entry.
 */
export const DEMO_PARAGRAPHS: Array<{ en: string; zh: string }> = [
  {
    en: 'The prime minister announced a cabinet [[reshuffle]] on Monday, and the decision [[gave rise to|give rise to]] widespread [[speculation]] among [[commentators|commentator]] who had long taken the stability of the government for granted.',
    zh: '首相周一宣布改组内阁，此举在评论员中引发了广泛猜测——他们一直认为政府的稳定是理所当然的。',
  },
  {
    en: 'Critics argued that the [[ostensibly]] pragmatic manoeuvre was an [[ephemeral]] gesture, a conspicuous concession designed to [[placate]] [[restive]] backbenchers.',
    zh: '批评者认为，这一表面上务实的举措只是昙花一现的姿态，一次刻意的让步，意在安抚躁动不安的后座议员。',
  },
];

export type DemoSegment = { text: string } | { surface: string; key: string };

export function parseDemoParagraph(source: string): DemoSegment[] {
  const out: DemoSegment[] = [];
  const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  let last = 0;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    if (m.index > last) out.push({ text: source.slice(last, m.index) });
    out.push({ surface: m[1], key: m[2] ?? m[1] });
    last = m.index + m[0].length;
  }
  if (last < source.length) out.push({ text: source.slice(last) });
  return out;
}

/** Plain English text of a paragraph (markers removed), used as the card's context sentence */
export function demoPlainText(source: string): string {
  return parseDemoParagraph(source)
    .map((s) => ('text' in s ? s.text : s.surface))
    .join('');
}
