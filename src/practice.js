import { shuffle } from './game.js';
import { generate, papers, units } from './lessons.de.js';

export function round(id, unit, size = 8, weak = []) {
  const plan = papers[id];
  const slots = plan
    ? Object.entries(plan).flatMap(([course, indices]) => indices.map((i) => [course, i]))
    : [];
  if (!plan) {
    while (slots.length < size) {
      for (const index of unit == null ? shuffle(units[id].map((_, i) => i)) : [unit]) {
        if (slots.length < size) slots.push([id, index]);
      }
    }
  }
  const seen = new Set();
  return slots.map(([course, index], k) => {
    const matches = weak.filter(
      (q) => q.course === course && !seen.has(q.prompt) && (plan === papers.daily || q.unit === index),
    );
    let q;
    if ((id === 'daily' || !plan) && k % 3 === 0 && matches.length) q = matches.at(-1);
    else
      for (let j = 0; j < 40; j++) {
        q = generate(course, index);
        if (!seen.has(q.prompt + q.answer)) break;
      }
    seen.add(q.prompt + q.answer);
    seen.add(q.prompt);
    return q;
  });
}
export function correct(q, value) {
  const input = String(value ?? '')
    .trim()
    .normalize()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!input) return false;
  if (!q.items && !q.options && !q.letters && !q.lookup && !('line' in q)) {
    if (!/^\d+( \d+)*$/.test(input)) return false;
    return input.split(' ').map(Number).join(' ') === q.answer;
  }
  return input === q.answer.toLowerCase();
}
export const score = (questions, answers) => questions.filter((q, i) => correct(q, answers[i])).length;

export function record(stats, q, answer) {
  const ok = correct(q, answer);
  const topic = (stats[q.course] ??= { total: 0, hits: 0, types: [] });
  topic.total++;
  stats.streak = ok ? (stats.streak || 0) + 1 : 0;
  if (q.course === 'bridge' && q.unit >= 2) stats.chain = ok ? (stats.chain || 0) + 1 : 0;
  if (stats.chain >= 20) stats.fast = true;
  if (ok) {
    topic.hits++;
    if (!topic.types.includes(q.unit)) topic.types.push(q.unit);
    if (q.lookup) stats.found = (stats.found || 0) + 1;
  }
  stats.weak = (stats.weak || []).filter((v) => v.prompt !== q.prompt || v.answer !== q.answer);
  if (!ok) stats.weak = [...stats.weak.slice(-39), q];
}
