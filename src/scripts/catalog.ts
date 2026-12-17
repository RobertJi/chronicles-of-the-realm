import { inScope } from './worlds';
import { scopeFrom } from '../lib/settings';

/** 静态名录的渐进增强。关掉脚本后仍然可以按分卷阅读全部条目。 */
const normalize = (name: string) => name.normalize('NFKC').toLowerCase().replace(/[\s·’']/g, '');

export function setupCatalog(root: HTMLElement, unit: string) {
  const controls = root.querySelector<HTMLElement>('[data-catalog-search]')!;
  const input = controls.querySelector('input')!;
  const family = controls.querySelector<HTMLSelectElement>('[name=family]');
  const band = controls.querySelector<HTMLSelectElement>('[name=cr]');
  const message = root.querySelector<HTMLElement>('[role=status]')!;
  const reset = controls.querySelector<HTMLButtonElement>('button');
  const url = new URL(location.href);
  const scope = scopeFrom(url);
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-group]'), section => ({
    section,
    items: Array.from(section.querySelectorAll<HTMLElement>('[data-names]')).filter(el => {
      el.hidden = !inScope(el, scope);
      return !el.hidden;
    }).map(el => ({
      el,
      names: normalize(el.dataset.names ?? ''),
      bands: el.dataset.bands?.split(' '),
    })),
  }));

  const total = groups.reduce((sum, g) => sum + g.items.length, 0);
  groups.forEach(({section, items}) => {
    const jump = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-jump]')).find(a => a.hash === '#' + section.id);
    if (jump) {
      jump.hidden = !items.length;
      jump.querySelector('span')!.textContent = String(items.length);
    }
    const option = family && Array.from(family.options).find(o => o.value === section.dataset.group);
    if (option) {
      option.disabled = option.hidden = !items.length;
      option.textContent = option.value + '（' + items.length + '）';
    }
  });
  const summary = root.querySelector('[data-catalog-total]');
  if (summary) summary.textContent = groups.filter(g => g.items.length).length + ' 个族类，' + total + ' 种生物。';
  const empty = document.querySelector<HTMLElement>('[data-scope-empty]');
  if (empty) empty.hidden = !!total;

  input.value = url.searchParams.get('q') ?? '';
  for (const select of [family, band]) {
    if (!select) continue;
    const selected = url.searchParams.get(select.name);
    select.value = Array.from(select.options).find(o => !o.disabled && o.value === selected)?.value ?? '';
  }

  function filter() {
    const query = normalize(input.value);
    const active = query || family?.value || band?.value;
    let count = 0;
    for (const { section, items } of groups) {
      const before = count;
      if (!family?.value || section.dataset.group === family.value) {
        for (const { el, names, bands } of items) {
          const hidden = !names.includes(query) || Boolean(band?.value && !bands?.includes(band.value));
          if (el.hidden !== hidden) el.hidden = hidden;
          if (!hidden) count++;
        }
      }
      section.hidden = before === count;
    }
    if (reset) reset.disabled = !active && !input.value;
    const current = new URL(location.href);
    for (const [name, value] of [['q', input.value], ['family', family?.value], ['cr', band?.value]] as const) {
      if (value) current.searchParams.set(name, value);
      else current.searchParams.delete(name);
    }
    if (current.href !== location.href) history.replaceState(history.state, '', current);
    message.textContent = !active ? '' : count ? `找到 ${count} ${unit}` : '没有匹配的记录，请更换关键词或清除筛选。';
  }

  function clear() {
    input.value = '';
    if (family) family.value = '';
    if (band) band.value = '';
    filter();
  }
  controls.hidden = !total;
  controls.addEventListener('input', filter);
  reset?.addEventListener('click', () => {
    clear();
    input.focus();
  });
  root.querySelectorAll('[data-jump]').forEach(link => link.addEventListener('click', clear));
  window.addEventListener('pageshow', filter);
  filter();
}
