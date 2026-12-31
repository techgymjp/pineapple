// ストアの掲載文と画像が、Google Play の決まりに合っているか
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync, existsSync } from 'node:fs';
const read = p => readFileSync(new URL('../docs/store/' + p, import.meta.url)), json = p => JSON.parse(read(p)), L = json('listings/listings.json'), N = json('release-notes.json');
test('掲載文は20言語、文字数の決まりの中', () => {
  assert.equal(Object.keys(L).length, 20);
  for (const [c, t] of Object.entries(L)) {
    const n = s => [...s].length;
    assert.ok(n(t.title) <= 30 && n(t.short) <= 80 && n(t.full) >= 3300 && n(t.full) <= 4000, `${c} ${n(t.title)} ${n(t.short)} ${n(t.full)}`);
    assert.ok(N[c] && n(N[c]) <= 500, c); assert.equal(read(`listings/${c}.txt`).toString(), `${t.title}\n\n${t.short}\n\n${t.full}\n`, c);
    assert.doesNotMatch(t.title + t.short + t.full, /No\.? ?1\b|無料|\p{Emoji_Presentation}/u, c);
  }
});
test('画像は20言語、6枚ずつ、大きさも合っている', () => {
  for (const c of Object.keys(L)) {
    const d = `play/${c}/`, g = read(d + 'feature-graphic.png'); assert.deepEqual([g.readUInt32BE(16), g.readUInt32BE(20)], [1024, 500], c); assert.equal(g[25], 2, c + ' 透過なし');
    assert.equal(readdirSync(new URL('../docs/store/' + d + 'screenshots', import.meta.url)).length, 6, c);
  }
});
