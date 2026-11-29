/**
 * Interactive LinguaMark demo on /works/linguamark/: reading-mode switch and a lookup card that
 * behaves like the extension's (collect toggle, mark as known with undo, Esc / outside click).
 */
import { DEMO_PARAGRAPHS, DEMO_WORDS, demoPlainText } from '../pages/linguamark-data.ts';

type Mode = 'off' | 'underline' | 'vocab' | 'bilingual';

function init(root: HTMLElement): void {
  const card = root.querySelector<HTMLElement>('.lm-card')!;
  const status = root.querySelector<HTMLElement>('.lm-demo-status')!;
  const modeButtons = [...root.querySelectorAll<HTMLButtonElement>('.lm-modes [data-mode]')];
  const words = () => [...root.querySelectorAll<HTMLButtonElement>('.lm-w')];
  const collected = new Set<string>();
  const mastered = new Set<string>();
  let openKey: string | null = null;
  let opener: HTMLButtonElement | null = null;
  let statusTimer = 0;

  const setMode = (mode: Mode) => {
    root.dataset.mode = mode;
    for (const b of modeButtons) {
      const on = b.dataset.mode === mode;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }
    if (mode === 'off') closeCard(false);
  };

  const syncWordStates = () => {
    for (const w of words()) {
      const key = w.dataset.key!;
      w.classList.toggle('is-saved', collected.has(key));
      w.classList.toggle('is-known', mastered.has(key));
      // Known words are no longer annotated, like in the extension
      w.disabled = mastered.has(key);
      const gloss = w.nextElementSibling;
      if (gloss?.classList.contains('lm-g')) gloss.classList.toggle('is-hidden', mastered.has(key));
    }
  };

  const say = (message: string, undo?: () => void) => {
    window.clearTimeout(statusTimer);
    status.textContent = message;
    if (undo) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '撤销';
      btn.addEventListener('click', () => {
        undo();
        status.textContent = '已撤销';
        statusTimer = window.setTimeout(() => (status.textContent = ''), 2000);
      });
      status.append(' ', btn);
    }
    statusTimer = window.setTimeout(() => (status.textContent = ''), 5000);
  };

  const renderCard = (key: string, paragraphIndex: number) => {
    const word = DEMO_WORDS[key];
    const para = DEMO_PARAGRAPHS[paragraphIndex];
    const surface = opener?.textContent ?? word.lemma;
    card.querySelector('.lm-card-title')!.textContent = word.lemma;
    const meta: string[] = [];
    if (surface.toLowerCase() !== word.lemma) meta.push(`原文：${surface}`);
    if (word.phonetic) meta.push(word.phonetic);
    card.querySelector('.lm-card-meta')!.textContent = meta.join('    ');
    card.querySelector('.lm-card-brief')!.textContent = word.brief;
    card.querySelector('.lm-card-full')!.textContent = word.full;
    card.querySelector('.lm-card-en')!.textContent = demoPlainText(para.en);
    card.querySelector('.lm-card-zh')!.textContent = para.zh;
    const collect = card.querySelector<HTMLButtonElement>('[data-action="collect"]')!;
    const on = collected.has(key);
    collect.setAttribute('aria-pressed', String(on));
    collect.textContent = on ? '★ 已收藏' : '☆ 收藏';
    collect.classList.toggle('is-on', on);
  };

  const placeCard = (anchor: HTMLElement) => {
    const box = root.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    card.hidden = false;
    const width = card.offsetWidth;
    const left = Math.max(12, Math.min(a.left - box.left, box.width - width - 12));
    card.style.left = `${left}px`;
    card.style.top = `${a.bottom - box.top + 8}px`;
  };

  const openCard = (btn: HTMLButtonElement) => {
    opener = btn;
    openKey = btn.dataset.key!;
    renderCard(openKey, Number(btn.dataset.p));
    placeCard(btn);
    card.querySelector<HTMLButtonElement>('[data-action="collect"]')!.focus({ preventScroll: true });
  };

  function closeCard(returnFocus = true) {
    if (card.hidden) return;
    card.hidden = true;
    if (returnFocus && opener && !opener.disabled) opener.focus({ preventScroll: true });
    openKey = null;
  }

  root.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const word = target.closest<HTMLButtonElement>('.lm-w');
    if (word && root.dataset.mode !== 'off') {
      if (openKey === word.dataset.key && opener === word) closeCard();
      else openCard(word);
      return;
    }
    const mode = target.closest<HTMLButtonElement>('.lm-modes [data-mode]');
    if (mode) {
      setMode(mode.dataset.mode as Mode);
      return;
    }
    const action = target.closest<HTMLButtonElement>('.lm-card [data-action]')?.dataset.action;
    if (action && openKey) {
      const key = openKey;
      const lemma = DEMO_WORDS[key].lemma;
      if (action === 'collect') {
        if (collected.has(key)) {
          collected.delete(key);
          say(`已取消收藏 ${lemma}`, () => {
            collected.add(key);
            syncWordStates();
          });
        } else {
          collected.add(key);
          say(`已收藏 ${lemma}，原句也一起存进了生词本`, () => {
            collected.delete(key);
            syncWordStates();
          });
        }
        syncWordStates();
        renderCard(key, Number(opener?.dataset.p ?? 0));
      } else if (action === 'mastered') {
        mastered.add(key);
        collected.delete(key);
        closeCard(false);
        syncWordStates();
        say(`已标为熟词，${lemma} 不再标注`, () => {
          mastered.delete(key);
          syncWordStates();
        });
      }
      return;
    }
    if (target.closest('.lm-card-close')) {
      closeCard();
      return;
    }
    if (!target.closest('.lm-card')) closeCard(false);
  });

  // Arrow keys move between reading modes (radio group pattern)
  root.querySelector('.lm-modes')!.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent;
    const dir = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    ev.preventDefault();
    const idx = modeButtons.findIndex((b) => b.dataset.mode === root.dataset.mode);
    const next = modeButtons[(idx + dir + modeButtons.length) % modeButtons.length];
    setMode(next.dataset.mode as Mode);
    next.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCard();
  });
  window.addEventListener('resize', () => closeCard(false));

  setMode((root.dataset.mode as Mode) || 'vocab');
  root.classList.add('is-ready');
}

document.querySelectorAll<HTMLElement>('.lm-demo').forEach(init);
