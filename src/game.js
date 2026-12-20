import { topics, wordClasses, nouns, syllableWords, adjectives, labels } from './content.de.js';

export const grades = [2, 3, 4];
export const roundSizes = { single: 8, mixed: 10 };

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const normalize = value => String(value ?? '').normalize('NFC').trim()
  .toLocaleLowerCase('de-DE').replace(/\s+/g, ' ');

export function isCorrect(question, answer) {
  let value = normalize(answer);
  if (question.allowPluralArticle) value = value.replace(/^die\s+/, '');
  if (question.allowAm) value = value.replace(/^am\s+/, '');
  return value !== '' && question.answers.some(answer => {
    let expected = normalize(answer);
    if (question.allowAm) expected = expected.replace(/^am\s+/, '');
    return expected === value;
  });
}

function choices(answer, distractors, random) {
  return shuffle([...new Set([answer, ...distractors])], random);
}

function buildQuestion(topic, entry, grade, index, random) {
  const common = { topic, id: `${topic}:${entry[0]}`, mode: 'choice' };
  switch (topic) {
    case 'word-class': {
      const [word, before, after, answer, , explanation] = entry;
      const all = labels.wordClassOptions.slice(0, grade === 2 ? 3 : grade === 3 ? 5 : 7);
      const distractors = shuffle(all.filter(value => value !== answer), random).slice(0, grade === 2 ? 2 : 3);
      return { ...common, prompt: labels.wordClass, word, context: [before, after], answers: [answer],
        options: choices(answer, distractors, random), explanation };
    }
    case 'article': {
      const [word, answer] = entry;
      return { ...common, prompt: labels.article, word, answers: [answer], options: ['der', 'die', 'das'],
        explanation: labels.articleExplanation(word, answer) };
    }
    case 'plural': {
      const [word, article, answer, distractors, , alternatives = []] = entry;
      const typed = grade >= 3 && index % 2 === 1;
      return { ...common, prompt: typed ? labels.pluralInput : labels.plural, word: `${article} ${word}`,
        answers: [answer, ...alternatives], allowPluralArticle: true, mode: typed ? 'input' : 'choice',
        options: choices(answer, distractors, random),
        explanation: labels.pluralExplanation(article, word, answer, alternatives) };
    }
    case 'syllables': {
      const [word, syllables, distractors] = entry;
      const count = index % 2 === 0;
      const answer = count ? String(syllables.length) : syllables.join('-');
      const options = count
        ? [Math.max(1, syllables.length - 1), Math.max(2, syllables.length), Math.max(3, syllables.length + 1)].map(String)
        : choices(answer, distractors, random);
      return { ...common, prompt: count ? labels.syllables : labels.split, word, answers: [answer], options,
        explanation: labels.syllableExplanation(syllables) };
    }
    case 'comparison': {
      const [word, comparative, superlative, , badComparative, badSuperlative] = entry;
      const highest = index % 2 === 1;
      const answer = highest ? superlative : comparative;
      const typed = grade >= 3 && index % 3 === 2;
      return { ...common, prompt: typed ? labels.comparisonInput : highest ? labels.superlative : labels.comparative,
        word, steps: [word, highest ? comparative : null, highest ? null : superlative], answers: [answer],
        mode: typed ? 'input' : 'choice', allowAm: highest,
        options: choices(answer, highest ? [badSuperlative, comparative] : [badComparative, superlative], random),
        explanation: labels.comparisonExplanation(word, comparative, superlative) };
    }
    default: throw new Error('Unknown topic');
  }
}

const pools = {
  'word-class': [wordClasses, 4], article: [nouns, 4], plural: [nouns, 4],
  syllables: [syllableWords, 3], comparison: [adjectives, 3],
};

function questionsFor(topic, grade, size, random) {
  const [pool, gradeIndex] = pools[topic];
  const current = shuffle(pool.filter(entry => entry[gradeIndex] === grade), random);
  const easier = shuffle(pool.filter(entry => entry[gradeIndex] < grade), random);
  // Include new material while revisiting familiar words, without duplicate questions.
  const prioritized = current.slice(0, Math.ceil(size / 2));
  const remaining = shuffle([...current.slice(prioritized.length), ...easier], random);
  return shuffle([...prioritized, ...remaining.slice(0, size - prioritized.length)], random)
    .map((entry, index) => buildQuestion(topic, entry, grade, index, random));
}

export function createRound(topic, grade, random = Math.random) {
  if (!grades.includes(grade)) throw new Error('Unknown grade');
  if (topic === 'mixed') {
    return shuffle(topics.flatMap(({ id }) => questionsFor(id, grade, roundSizes.mixed / topics.length, random)), random);
  }
  if (!Object.hasOwn(pools, topic)) throw new Error('Unknown topic');
  return questionsFor(topic, grade, roundSizes.single, random);
}

export function startGame(questions) {
  if (!questions.length) throw new Error('Empty round');
  return { questions, index: 0, results: [], score: 0, streak: 0, complete: false };
}

export function submitAnswer(state, answer) {
  if (state.complete || state.results.length > state.index || !normalize(answer)) return state;
  const question = state.questions[state.index];
  const correct = isCorrect(question, answer);
  return { ...state, results: [...state.results, { question, answer: String(answer).trim(), correct }],
    score: state.score + Number(correct), streak: correct ? state.streak + 1 : 0 };
}

export function advance(state) {
  if (state.complete || state.results.length <= state.index) return state;
  if (state.index === state.questions.length - 1) return { ...state, complete: true };
  return { ...state, index: state.index + 1 };
}

export function missedQuestions(state) {
  return state.results.filter(result => !result.correct).map(result => result.question);
}
