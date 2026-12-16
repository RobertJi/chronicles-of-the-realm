/** 静态名录的渐进增强。关掉脚本后仍然可以按分卷阅读全部条目。 */
const normalize = (name: string) => name.normalize('NFKC').toLowerCase().replace(/[\s·’']/g, '');

export function setupCatalog(root: HTMLElement, unit: string) {
  const controls = root.querySelector<HTMLElement>('[data-catalog-search]')!;
  const input = controls.querySelector('input')!;
  const family = controls.querySelector<HTMLSelectElement>('[name=family]');
  const band = controls.querySelector<HTMLSelectElement>('[name=cr]');
  const message = root.querySelector<HTMLElement>('[role=status]')!;
  const reset = controls.querySelector<HTMLButtonElement>('button');
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-group]'), section => ({
    section,
    items: Array.from(section.querySelectorAll<HTMLElement>('[data-names]'), el => ({
      el,
      names: normalize(el.dataset.names ?? ''),
      bands: el.dataset.bands?.split(' '),
    })),
  }));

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
    message.textContent = !active ? '' : count ? `找到 ${count} ${unit}` : '没有匹配的记录，请更换关键词或清除筛选。';
  }

  function clear() {
    input.value = '';
    if (family) family.value = '';
    if (band) band.value = '';
    filter();
  }
  controls.hidden = false;
  controls.addEventListener('input', filter);
  reset?.addEventListener('click', () => {
    clear();
    input.focus();
  });
  root.querySelectorAll('[data-jump]').forEach(link => link.addEventListener('click', clear));
  window.addEventListener('pageshow', filter);
  filter();
}
