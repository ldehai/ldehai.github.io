/**
 * Inline expand/collapse for blog excerpts on `/` and `/blog/`.
 * Fetches the post's static HTML on first click, injects its `.prose` body in place,
 * and caches it in the DOM so subsequent toggles are instant.
 */

const cache = new Map<string, string>();

async function loadPostProse(url: string): Promise<string> {
  const cached = cache.get(url);
  if (cached !== undefined) return cached;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const htmlText = await resp.text();
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const prose = doc.querySelector('.prose');
  if (!prose) throw new Error('missing .prose container');
  const content = prose.innerHTML;
  cache.set(url, content);
  return content;
}

function collapseItem(item: HTMLElement, btn: HTMLButtonElement, scrollBack: boolean): void {
  const excerptEl = item.querySelector<HTMLElement>('.post-excerpt');
  const fullEl = item.querySelector<HTMLElement>('.post-full');
  if (!fullEl) return;

  fullEl.hidden = true;
  if (excerptEl) excerptEl.hidden = false;
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '显示全部';
  item.classList.remove('is-expanded');

  if (scrollBack) {
    const rect = item.getBoundingClientRect();
    if (rect.top < 16) {
      item.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

async function expandItem(item: HTMLElement, btn: HTMLButtonElement): Promise<void> {
  const url = btn.dataset.postUrl;
  const excerptEl = item.querySelector<HTMLElement>('.post-excerpt');
  const fullEl = item.querySelector<HTMLElement>('.post-full');
  if (!url || !fullEl) return;

  if (!fullEl.dataset.loaded) {
    btn.disabled = true;
    btn.textContent = '加载中…';
    try {
      const proseHtml = await loadPostProse(url);
      fullEl.innerHTML = proseHtml;

      const footer = document.createElement('div');
      footer.className = 'post-collapse-bar';
      const bottomCollapse = document.createElement('button');
      bottomCollapse.type = 'button';
      bottomCollapse.className = 'post-toggle';
      bottomCollapse.textContent = '收起全文';
      bottomCollapse.addEventListener('click', () => collapseItem(item, btn, true));

      const permalink = document.createElement('a');
      permalink.className = 'post-permalink';
      permalink.href = url;
      permalink.textContent = '在新页面查看 →';

      footer.append(bottomCollapse, permalink);
      fullEl.appendChild(footer);
      fullEl.dataset.loaded = '1';
    } catch {
      // Graceful fallback: open standalone post URL if fetch fails
      window.location.href = url;
      return;
    } finally {
      btn.disabled = false;
    }
  }

  if (excerptEl) excerptEl.hidden = true;
  fullEl.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  btn.textContent = '收起';
  item.classList.add('is-expanded');
}

document.addEventListener('click', (ev) => {
  const target = ev.target instanceof Element ? ev.target.closest<HTMLButtonElement>('.post-toggle[data-post-url]') : null;
  if (!target) return;
  const item = target.closest<HTMLElement>('.post-item');
  if (!item) return;

  const isExpanded = target.getAttribute('aria-expanded') === 'true';
  if (isExpanded) {
    collapseItem(item, target, false);
  } else {
    void expandItem(item, target);
  }
});
