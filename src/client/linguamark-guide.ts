/**
 * Live status on /works/linguamark/guide/: whether the LinguaMark extension is running on this page
 * and which reading mode it is in. The extension's content script marks <html> with
 * data-linguamark-state (booting / ready) and, from 1.0.1, data-linguamark-mode.
 */
const MODE_NAMES: Record<string, string> = { off: '关闭', underline: '标记', vocab_only: '伴读', bilingual: '双语' };
const DETECT_TIMEOUT_MS = 3000;

function init(box: HTMLElement): void {
  const text = box.querySelector<HTMLElement>('.lg-status-text')!;
  const help = box.querySelector<HTMLElement>('.lg-status-help')!;
  const actions = box.querySelector<HTMLElement>('.lg-status-actions')!;
  const root = document.documentElement;
  const started = Date.now();

  const render = () => {
    const state = root.getAttribute('data-linguamark-state');
    const mode = root.getAttribute('data-linguamark-mode');
    if (state === 'ready') {
      box.dataset.state = 'ready';
      actions.hidden = true;
      if (mode && MODE_NAMES[mode]) {
        text.textContent = `已检测到 LinguaMark，当前模式：${MODE_NAMES[mode]}`;
        help.hidden = mode !== 'off';
        help.textContent = '现在是关闭状态，按 Alt+T 开启后再往下做。';
      } else {
        text.textContent = '已检测到 LinguaMark';
        help.hidden = false;
        help.textContent = '如果下面的英文段落没有显示释义，按 Alt+T 开启。插件更新到最新版本后，这一页会自动开启伴读。';
      }
      return;
    }
    if (Date.now() - started < DETECT_TIMEOUT_MS) return;
    box.dataset.state = 'missing';
    const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    text.textContent = '没有检测到 LinguaMark';
    help.hidden = false;
    help.textContent = mobile
      ? '手机浏览器不能安装扩展，请在电脑上用 Chrome 或 Edge 打开这一页。'
      : '先安装插件，装好后刷新这一页。已经装过了？确认它在扩展管理页里是开启状态，再刷新。';
    actions.hidden = mobile;
  };

  new MutationObserver(render).observe(root, {
    attributes: true,
    attributeFilter: ['data-linguamark-state', 'data-linguamark-mode'],
  });
  render();
  window.setTimeout(render, DETECT_TIMEOUT_MS + 50);
}

const box = document.querySelector<HTMLElement>('.lg-status');
if (box) init(box);
