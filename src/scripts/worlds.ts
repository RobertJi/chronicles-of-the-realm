import { isWorld, matchesWorld, overview, scoped, scopeFrom, SETTINGS } from '../lib/settings';

export function inScope(el: HTMLElement, scope: ReturnType<typeof scopeFrom>) {
  const ids = el.dataset.worlds?.split(' ').filter(Boolean) ?? [];
  return matchesWorld(ids, scope.world, scope.shared, el.hasAttribute('data-common'));
}

export function setupWorlds() {
  const header = document.querySelector<HTMLElement>('[data-category]')!;
  const selector = header.querySelector('select')!;
  const toggle = document.querySelector<HTMLInputElement>('[data-shared]');
  const url = new URL(location.href);
  const scope = scopeFrom(url);
  const { world, shared } = scope;
  const category = header.dataset.category!;
  const directory = !!header.dataset.directory;
  const onIndex = category === '/worlds/';
  const target = (path: string) => scoped(path, world, shared);
  const all = (selector: string) => document.querySelectorAll<HTMLElement>(selector);

  if (world && ['/', '/worlds', '/worlds/'].includes(url.pathname)) {
    location.replace(target('/worlds/'));
    return;
  }
  function sync() {
    selector.value = world ?? '';
    if (toggle) toggle.checked = shared;
  }
  sync();
  window.addEventListener('pageshow', sync);
  selector.closest('label')!.hidden = false;
  selector.addEventListener('change', () => {
    const next = isWorld(selector.value) ? selector.value : null;
    const dest = onIndex && next ? overview(next) : category;
    const search = url.pathname === dest ? location.search : '';
    location.assign(scoped(dest + search, next, shared));
  });
  toggle?.addEventListener('change', () => {
    location.assign(scoped(url.pathname + location.search, world, toggle.checked));
  });

  if (world) {
    all('[data-scope-bar]').forEach(el => el.hidden = false);
    document.querySelectorAll<HTMLAnchorElement>('[data-scope-back]').forEach(link => {
      link.href = overview(world);
      link.textContent = '← ' + SETTINGS[world].name + '总览';
      link.hidden = false;
    });
    // 保留页内锚点、其他参数和正文中的外部链接。不同设定的专属地理页自成一卷。
    // 诸界总图与罗盘用 SVG 的 <a>，它没有 HTMLAnchorElement.pathname。
    document.querySelectorAll('a[href^="/"]:not([data-unscoped])').forEach(link => {
      const path = link.getAttribute('href')!;
      const dest = target(path);
      if (dest !== path) link.setAttribute('href', dest);
    });
  }
  // 名录检索还会组合关键词、族类、挑战等级，由 catalog.ts 一起处理。
  all('[data-worlds]:not([data-names])').forEach(el => el.hidden = !inScope(el, scope));
  all('[data-scope-only]').forEach(el => el.hidden = el.dataset.scopeOnly !== world);
  all('[data-all-worlds]').forEach(el => el.hidden = !!world);
  all('[data-show-shared]').forEach(el => el.hidden = !!world && !shared);
  if (!directory || onIndex) return;
  if (toggle && !document.querySelector('[data-worlds=""], [data-show-shared], [data-common]')) {
    toggle.closest('label')!.hidden = true;
  }

  let gods = 0;
  let groups = 0;
  all('[data-pantheon]').forEach(el => {
    const names = Array.from(el.querySelectorAll<HTMLElement>('[data-worlds]:not([hidden])'));
    el.hidden = names.length === 0;
    gods += names.length;
    if (names.length) groups++;
    el.querySelector('[data-total]')!.textContent = String(names.length);
    names.slice(5).forEach(item => item.hidden = true);
    el.querySelector<HTMLElement>('[data-more]')!.hidden = names.length <= 5;
  });
  const summary = document.querySelector<HTMLElement>('[data-god-summary]');
  if (summary) summary.textContent = gods ? `${groups} 个神系，${gods} 位神。` : '';
  all('[data-scope-group]').forEach(el => {
    const items = el.querySelectorAll(el.hasAttribute('data-pantheon-group')
      ? '[data-pantheon]:not([hidden])' : '[data-worlds]:not([hidden])');
    el.hidden = items.length === 0;
    const count = el.querySelector('[data-group-count]');
    if (count) count.textContent = String(items.length);
  });
  const empty = document.querySelector<HTMLElement>('[data-scope-empty]');
  if (empty && document.querySelector('[data-scope-group]')) {
    empty.hidden = !!document.querySelector('[data-scope-group]:not([hidden])');
  }
}
