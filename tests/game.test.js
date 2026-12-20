import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, nouns, syllableWords, adjectives, wordClasses } from '../src/content.de.js';
import { createRound, grades, isCorrect, startGame, submitAnswer, advance, missedQuestions, roundSizes } from '../src/game.js';

const rng = seed => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

test('all topics and grade levels generate full, unique, valid rounds', () => {
  for (const grade of grades) for (const topic of [...topics.map(item => item.id), 'mixed']) {
    for (let seed = 0; seed < 100; seed++) {
      const round = createRound(topic, grade, rng(seed));
      assert.equal(round.length, topic === 'mixed' ? roundSizes.mixed : roundSizes.single);
      assert.equal(new Set(round.map(q => q.id)).size, round.length);
      if (topic === 'mixed') for (const item of topics) assert.equal(round.filter(q => q.topic === item.id).length, 2);
      for (const q of round) {
        assert.ok(q.explanation && q.prompt && q.word);
        assert.equal(q.options.filter(value => isCorrect(q, value)).length, 1, JSON.stringify(q));
        assert.equal(new Set(q.options).size, q.options.length);
        assert.ok(q.answers.every(answer => isCorrect(q, answer)));
        assert.equal(isCorrect(q, ''), false);
        if (grade === 2) assert.equal(q.mode, 'choice');
      }
    }
  }
});

test('curated content is internally consistent', () => {
  assert.ok(nouns.every(([word, article, plural, distractors, grade, alternatives = []]) =>
    word && ['der','die','das'].includes(article) && plural && grades.includes(grade)
    && distractors.length === 2 && distractors.every(d => d !== plural && !alternatives.includes(d))));
  for (const [word, parts, distractors] of syllableWords) {
    assert.equal(parts.join(''), word);
    assert.ok(parts.every(part => part.length));
    assert.ok(distractors.every(option => option.replaceAll('-', '') === word && option !== parts.join('-')));
  }
  assert.ok(adjectives.every(([positive, comparative, superlative, grade]) =>
    positive && comparative && superlative.startsWith('am ') && grades.includes(grade)));
  assert.ok(wordClasses.every(([word, before, after, type, grade, explanation]) =>
    word && before && after && type && grades.includes(grade) && explanation));
});

test('answers accept equivalent optional article, am, case, and Unicode normalization', () => {
  const plural = { answers: ['Häuser'], allowPluralArticle: true };
  assert.ok(isCorrect(plural, '  die HÄUSER  '));
  assert.ok(isCorrect(plural, 'Häuser'));
  assert.ok(!isCorrect(plural, 'der Häuser'));
  const highest = { answers: ['am größten'], allowAm: true };
  assert.ok(isCorrect(highest, 'AM   GRÖßTEN'));
  assert.ok(isCorrect(highest, 'größten'));
  assert.ok(!isCorrect(highest, 'größer'));
  assert.ok(isCorrect({ answers: ['Atlanten','Atlasse'], allowPluralArticle: true }, 'die Atlasse'));
});

test('score, streak, progress, completion, and mistakes are reliable', () => {
  const questions = createRound('article', 2, rng(42));
  let state = startGame(questions);
  assert.equal(advance(state), state);
  assert.equal(submitAnswer(state, '   '), state);
  state = submitAnswer(state, questions[0].answers[0]);
  assert.equal(state.score, 1);
  assert.equal(state.streak, 1);
  assert.equal(submitAnswer(state, questions[0].answers[0]), state);
  state = advance(state);
  state = submitAnswer(state, 'incorrect');
  assert.equal(state.score, 1);
  assert.equal(state.streak, 0);
  assert.deepEqual(missedQuestions(state), [questions[1]]);
  state = advance(state);
  while (!state.complete) {
    state = submitAnswer(state, questions[state.index].answers[0]);
    state = advance(state);
  }
  assert.equal(state.score, questions.length - 1);
  assert.equal(state.results.length, questions.length);
  assert.equal(advance(state), state);
  assert.equal(submitAnswer(state, questions[0].answers[0]), state);
  assert.equal(startGame(missedQuestions(state)).score, 0);
});

test('reject invalid rounds', () => {
  assert.throws(() => createRound('unknown', 2));
  assert.throws(() => createRound('mixed', 99));
  assert.throws(() => startGame([]));
});
