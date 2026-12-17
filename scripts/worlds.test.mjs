import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { godWorlds, isWorld, matchesWorld, scoped, scopeFrom, SETTINGS, wheelWorlds, WORLD_IDS } from '../src/lib/settings.ts';

const read = name => readFileSync(new URL('../src/content/' + name, import.meta.url), 'utf8');
const ids = file => read(file).match(/^worlds: \[([^\]]*)\]/m)?.[1].split(',').map(s => s.trim()).filter(Boolean);

test('世界标识同时覆盖导航与地理卷', () => {
  assert.deepEqual(Object.keys(SETTINGS).sort(), [...WORLD_IDS].sort());
  for (const world of readdirSync(new URL('../src/content/worlds', import.meta.url))) {
    assert.equal(isWorld(world), true, world);
  }
  assert.equal(isWorld('constructor'), false);
  assert.equal(isWorld('toString'), false);
});

test('各卷使用专属横幅和目录小图，交付比例相同', () => {
  const { tasks } = JSON.parse(readFileSync(new URL('../art/tasks.json', import.meta.url), 'utf8'));
  const art = new Map(tasks.map(t => [t.key, t]));
  const used = new Set();
  for (const { cover, card, coverAlt } of Object.values(SETTINGS)) {
    assert.ok(coverAlt.trim());
    for (const key of [cover, card]) {
      const task = art.get(key);
      assert.equal(task?.kind, 'world-cover', key);
      assert.equal(task.status, 'done', key);
      assert.equal(task.size[0] * 2, task.size[1] * 5, key);
      assert.ok(!used.has(key), key);
      used.add(key);
    }
    assert.ok(art.get(cover).size[0] > art.get(card).size[0]);
  }
});

test('保留锚点和既有查询，切换世界不会污染另一卷或外站', () => {
  assert.equal(scoped('/characters/#figures', 'faerun'), '/characters/?world=faerun#figures');
  assert.equal(scoped('/bestiary/?cr=6&world=faerun', 'dragonlance', true), '/bestiary/?cr=6&world=dragonlance&shared=1');
  assert.equal(scoped('/worlds/', 'eberron'), '/worlds/eberron/');
  assert.equal(scoped('/worlds/greyhawk/', 'eberron'), '/worlds/greyhawk/');
  assert.equal(scoped('/gazetteer/faerun/lands/', 'dragonlance'), '/gazetteer/faerun/lands/');
  assert.equal(scoped('/bestiary/?world=athas&shared=1', null), '/bestiary/');
  for (const path of ['#note','/','//example.org/','https://example.org/']) assert.equal(scoped(path, 'faerun'), path);
});

test('卷首路径优先，非法参数回到全部世界', () => {
  const from = path => scopeFrom(new URL(path, 'https://example.org'));
  assert.deepEqual(from('/worlds/dragonlance/?world=faerun'), { world: 'dragonlance', shared: false });
  assert.deepEqual(from('/characters/?world=faerun&shared=1'), { world: 'faerun', shared: true });
  assert.deepEqual(from('/characters/?world=no-such-world&shared=1'), { world: null, shared: false });
});

test('通用资料、跨世界条目和专属资料分别筛选', () => {
  assert.ok(matchesWorld([], null, false));
  assert.ok(!matchesWorld([], 'eberron', false));
  assert.ok(matchesWorld([], 'eberron', true));
  assert.ok(matchesWorld(['faerun', 'dragonlance'], 'dragonlance', false));
  assert.ok(matchesWorld(['faerun'], 'eberron', true, true));
  assert.ok(!matchesWorld(['faerun'], 'eberron', true));
});

test('按神系与本卷记载的神祇住所归类', () => {
  assert.deepEqual(godWorlds({ pantheon: 'krynn', homes: [] }), ['dragonlance']);
  assert.deepEqual(godWorlds({ pantheon: 'drow', homes: [{frame: '费伦'}] }), ['faerun']);
  assert.deepEqual(godWorlds({ pantheon: 'greek', homes: [] }), []);
});

test('大轮通用于核心规则和灰鹰，同时保留各位面记载的其他世界', () => {
  assert.deepEqual(wheelWorlds([]), ['greyhawk']);
  assert.deepEqual(wheelWorlds(ids('abyss/hub.yaml')), ['greyhawk', 'faerun']);
  assert.deepEqual(wheelWorlds(['greyhawk', 'faerun']), ['greyhawk', 'faerun']);
});

test('人物、器物、杂记、故事均有明确编目，未确定世界的条目显式标为通用', () => {
  for (const dir of ['characters','chronicles','legends/figures','legends/relics','legends/notes']) {
    for (const file of readdirSync(new URL('../src/content/' + dir, import.meta.url),{recursive:true})) {
      if (!/\.mdx?$/.test(file)) continue;
      const key = dir + '/' + file.replaceAll('\\','/');
      assert.ok(ids(key)?.every(isWorld), key);
    }
  }
  assert.deepEqual(ids('legends/figures/lord-of-blades.md'), ['eberron']);
  assert.deepEqual(ids('legends/figures/huersefful.md'), ['faerun']);
  assert.deepEqual(ids('legends/figures/dalamar.md'), ['dragonlance']);
  assert.deepEqual(ids('creatures/drow.md'), ['faerun','eberron']);
});
