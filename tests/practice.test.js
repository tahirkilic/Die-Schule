import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, units, numberWord } from '../src/lessons.de.js';
import { round, correct, record, score } from '../src/practice.js';
import { book, compare, pages, key } from '../src/dictionary.de.js';

test('dictionary has unique sorted entries and matching guide words', () => {
  assert.ok(book.length >= 250 && book.length <= 300);
  assert.deepEqual(pages.flat(), book);
  assert.equal(new Set(book.map((e) => key(e.word))).size, book.length);
  book.forEach((e, i) => {
    if (i) assert.ok(compare(book[i - 1].word, e.word) < 0);
    assert.ok(e.form || (e.article && e.plural));
  });
  assert.equal(key('ÄÖÜß'), 'aouss');
  assert.ok(compare('Haus', 'Haustür') < 0);
});

test('each exercise has a usable answer and explanation', () => {
  for (const [course, list] of Object.entries(units))
    list.forEach((_, unit) => {
      for (let i = 0; i < 100; i++) {
        const q = generate(course, unit);
        assert.ok(q.prompt && q.hint && correct(q, q.answer));
        assert.ok(!correct(q, ''));
        if (q.options) assert.equal(q.options.filter((s) => correct(q, s)).length, 1);
        if (q.lookup) assert.ok(book.some((e) => e.word === q.answer));
        if (q.items) {
          assert.notEqual(q.items.join(' '), q.answer);
          const sorted = q.items.slice().sort(course === 'numbers' ? (a, b) => a - b : compare);
          assert.equal(sorted.join(' '), q.answer);
        }
      }
    });
});
test('neighbor tens strictly bracket the number', () => {
  for (let i = 0; i < 200; i++) {
    const q = generate('numbers', 1);
    const n = Number(q.prompt.match(/[0-9]+/)[0]);
    const [low, high] = q.answer.split(' ').map(Number);
    assert.ok(low < n && n < high && high - low === 10);
  }
});
test('crossing ten always crosses, stays in range and splits correctly', () => {
  for (let i = 0; i < 1000; i++) {
    const q = generate('bridge', 1 + (i % 4));
    const [a, op, b] = q.prompt.split(' ');
    const result = op === '+' ? Number(a) + Number(b) : a - b;
    assert.ok(result >= 0 && result <= 20 && (a - 10) * (result - 10) < 0);
    const parts = q.answer.split(' ').map(Number);
    assert.equal(parts.at(-1), result);
    if (q.unit === 1) {
      assert.equal(parts[0], Math.abs(a - 10));
      assert.equal(parts[0] + parts[1], Number(b));
    }
    const s = generate('strategies', i % 7);
    const [left, sign, right] = s.prompt.split(' ');
    assert.equal(
      +s.answer,
      s.unit === 4
        ? parseInt(sign) * 2
        : s.unit === 5
          ? parseInt(sign) / 2
          : sign === '+'
            ? Number(left) + Number(right)
            : left - right,
    );
    assert.ok(+s.answer <= 100);
  }
  assert.equal(numberWord(31), 'einunddreißig');
  assert.equal(numberWord(100), 'einhundert');
});
test('papers, review, equivalent inputs, progress and daily practice', () => {
  for (const id of ['math', 'german', 'daily']) {
    const set = round(id);
    assert.equal(set.length, 20);
    assert.equal(
      score(
        set,
        set.map((q) => q.answer),
      ),
      20,
    );
    assert.equal(score(set, []), 0);
  }
  const stats = {},
    q = generate('bridge', 2);
  record(stats, q, '');
  assert.equal(round('daily', null, 20, stats.weak)[0], q);
  for (let i = 0; i < 20; i++) record(stats, q, '0' + q.answer);
  assert.equal(stats.weak.length, 0);
  assert.ok(stats.fast);
  assert.equal(stats.bridge.hits, 20);
  assert.equal(stats.bridge.total, 21);
});
