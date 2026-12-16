import test from 'node:test';
import assert from 'node:assert/strict';
import { bandsForCreature } from '../src/lib/cr.ts';

test('名录筛选包含边界、零和分数等级', () => {
  for (const [cr, band] of [[0, 'low'], [0.5, 'low'], [1, 'low'], [2, '2'], [5, '2'],
    [6, '6'], [10, '6'], [11, '11'], [15, '11'], [16, '16'], [20, '16'], [21, '21']]) {
    assert.deepEqual(bandsForCreature(cr), [band]);
  }
});

test('连续等级范围与离散等级分开处理', () => {
  assert.deepEqual(bandsForCreature(2, '2 到 21，随年龄'), ['2', '6', '11', '16', '21']);
  assert.deepEqual(bandsForCreature(null, '1/2 到 10'), ['low', '2', '6']);
  assert.deepEqual(bandsForCreature(2, '2、17'), ['2', '16']);
  assert.deepEqual(bandsForCreature(null, '3 或 15'), ['2', '11']);
  assert.deepEqual(bandsForCreature(null, '1/4、4、6'), ['low', '2', '6']);
});

test('不把模板调整值当成固定挑战等级', () => {
  assert.deepEqual(bandsForCreature(7, '原生物 +2'), ['variable']);
  assert.deepEqual(bandsForCreature(null, '随年龄'), ['variable']);
  assert.deepEqual(bandsForCreature(null), ['variable']);
  assert.deepEqual(bandsForCreature(null, '1/2，等级调整 +1'), ['low']);
});
