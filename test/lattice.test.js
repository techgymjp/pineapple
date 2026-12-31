import test from 'node:test';
import assert from 'node:assert/strict';
import { eyes, families, lineOf, HALF, surfaceDist } from '../src/lattice.js';
import { Groove } from '../src/groove.js';

test('道の傾きは約21度、45度、69度で、13だけ逆向き', () => {
  const deg = families.map(f => Math.atan2(f.dy, Math.abs(f.dTheta)) * 180 / Math.PI);
  [21, 45, 69].forEach((d, i) => assert.ok(Math.abs(deg[i] - d) < 1, `${deg[i]}`));
  assert.deepEqual(families.map(f => Math.sign(f.dTheta)), [1, -1, 1]);
});
test('どの種類の道でも、全部の目をちょうど1回ずつ通る', () => {
  for (const { k } of families) {
    const all = Array.from({ length: k }, (_, r) => lineOf(r, k)).flat();
    assert.equal(all.length, 150); assert.equal(new Set(all).size, 150);
  }
});
test('一番近い目は、番号が8、13、21違い', () => {
  const e = eyes[75];
  const near = eyes.filter(o => o !== e).sort((a, b) =>
    surfaceDist(e.theta, e.y, a.theta, a.y) - surfaceDist(e.theta, e.y, b.theta, b.y)).slice(0, 6);
  assert.deepEqual(near.map(o => Math.abs(o.n - 75)).sort((a, b) => a - b), [8, 8, 13, 13, 21, 21]);
});
test('同じ所を二度彫っても、実は減らない', () => {
  const g = new Groove(); g.stamp(3.1, 0, .1, .1); const r = g.remaining;
  assert.ok(r < 1); g.stamp(3.1, 0, .1, .1); assert.ok(Math.abs(g.remaining - r) < 1e-9);
  g.stamp(0, HALF, .1, .1); assert.ok(g.remaining < r);
});
