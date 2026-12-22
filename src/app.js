import { startUpdates } from './updates.js';
import { topics, labels, ui } from './content.de.js';
import { grades, roundSizes, createRound, startGame, submitAnswer, advance, missedQuestions } from './game.js';

const root = document.querySelector('#app');
const keys = { grade: 'die-schule-grade', best: 'die-schule-best-lernwoerter-auslautverhaertung' };
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Play remains available. */ }
}

let grade = read(keys.grade, 2);
if (!grades.includes(grade)) grade = 2;
let best = read(keys.best, {});
if (!best || typeof best !== 'object' || Array.isArray(best)) best = {};
let topic = null;
let game = null;
let reviewing = false;
let newRecord = false;
const lookupTopic = id => topics.find(item => item.id === id);
const recordKey = id => `${grade}:${id}`;
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function focusHeading() {
  root.querySelector('h1')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function topicCard(item) {
  const count = roundSizes.single;
  const record = best[recordKey(item.id)];
  return `<button class="topic-card tone-${item.color}" data-topic="${item.id}">
    <span class="topic-icon" aria-hidden="true">${item.icon}</span>
    <span class="topic-content"><strong>${item.title}</strong><span>${item.subtitle}</span>
      <span class="topic-meta">${labels.roundLength(count)}${Number.isInteger(record) ? ` · ⭐ ${ui.scoreRecord(record, count)}` : ''}</span>
    </span><span class="topic-arrow" aria-hidden="true">›</span>
  </button>`;
}

function showHome({ focus = false } = {}) {
  topic = null; game = null; reviewing = false;
  const mixRecord = best[recordKey('mixed')];
  root.className = 'main home';
  root.innerHTML = `
    <section class="intro"><div class="intro-copy">
      <span class="eyebrow">${ui.subject}</span><h1 tabindex="-1">${labels.title}<span class="headline-dot">.</span></h1>
      <p>${labels.intro}</p>
    </div><div class="intro-art" aria-hidden="true"><span class="letter-tile tile-a">A</span><span class="letter-tile tile-b">b</span><span class="art-sparkle">✦</span></div></section>
    <fieldset class="grade-panel"><legend>${labels.chooseGrade}</legend><div class="grade-options">
      ${grades.map(value => `<label class="grade-choice"><input type="radio" name="grade" value="${value}" ${value === grade ? 'checked' : ''}><span>${labels.grade(value)}</span></label>`).join('')}
    </div></fieldset>
    <section class="topic-section" aria-labelledby="topics-heading"><h2 id="topics-heading">${labels.chooseTopic}</h2>
      <button class="mix-card" data-topic="mixed">
        <span class="mix-icon" aria-hidden="true">⭐</span>
        <span class="mix-content"><strong>${labels.mixed}</strong><span>${labels.mixedSubtitle}</span><span class="mix-meta">${labels.roundLength(roundSizes.mixed)}${Number.isInteger(mixRecord) ? ` · ⭐ ${ui.scoreRecord(mixRecord, roundSizes.mixed)}` : ''}</span></span>
        <span class="mix-action"><span>${ui.start}</span> <span aria-hidden="true">›</span></span>
      </button>
      <div class="topics">${topics.map(topicCard).join('')}</div>
    </section>`;
  root.querySelectorAll('[data-topic]').forEach(button => button.addEventListener('click', () => begin(button.dataset.topic)));
  root.querySelectorAll('input[name="grade"]').forEach(input => input.addEventListener('change', () => {
    grade = Number(input.value); write(keys.grade, grade); showHome();
    root.querySelector(`input[value="${grade}"]`)?.focus({ preventScroll: true });
  }));
  if (focus) focusHeading();
}

function begin(id, questions = null) {
  topic = id; reviewing = Boolean(questions); newRecord = false;
  game = startGame(questions || createRound(id, grade));
  showQuestion();
}

function saveRecord() {
  if (reviewing) return;
  const key = recordKey(topic);
  if (!Number.isInteger(best[key]) || game.score > best[key]) {
    newRecord = true; best[key] = game.score; write(keys.best, best);
  }
}

function endRound() {
  if (!game.complete && game.results.length && !window.confirm(labels.confirmExit)) return;
  showHome({ focus: true });
}

function wordDisplay(question) {
  if (question.steps) {
    return `<div class="steps">${question.steps.map((step, index) => `<div class="step ${step === null ? 'step-missing' : ''}" style="--step:${index}">
      <span>${ui.stepLabels[index]}</span><strong>${step === null ? '?' : escape(step)}</strong>${step === null ? `<span class="visually-hidden">${ui.blank}</span>` : ''}
    </div>`).join('')}</div>`;
  }
  if (question.context) {
    const [before, after] = question.context;
    return `<div class="sentence">${escape(before)} <mark>${escape(question.word)}</mark>${after === '.' ? '' : ' '}${escape(after)}</div>`;
  }
  return `<div class="word-display">${escape(question.word)}</div>`;
}

function showQuestion({ answerFocus = false } = {}) {
  const question = game.questions[game.index];
  const result = game.results[game.index];
  const item = lookupTopic(question.topic);
  const completed = game.results.length;
  const title = reviewing ? ui.replayMistakes : topic === 'mixed' ? labels.mixed : item.title;
  root.className = 'main play';
  root.innerHTML = `
    <div class="round-nav"><button class="back-button" id="exit"><span aria-hidden="true">‹</span> ${labels.closeRound}</button><span class="round-label">${labels.grade(grade)}</span></div>
    <div class="round-heading"><h1 tabindex="-1">${title}</h1><span class="topic-pill tone-${item.color}"><span aria-hidden="true">${item.icon}</span> ${item.title}</span></div>
    <section class="round-hud" aria-label="${ui.round}">
      <div class="progress-label"><strong>${labels.progress(game.index + 1, game.questions.length)}</strong><span><span aria-hidden="true">⭐</span> ${game.score} ${labels.score} <span class="hud-separator">·</span> <span aria-hidden="true">🔥</span> ${game.streak} ${labels.streak}</span></div>
      <div class="progress-track" role="progressbar" aria-label="${labels.progress(game.index + 1, game.questions.length)}" aria-valuemin="0" aria-valuemax="${game.questions.length}" aria-valuenow="${completed}">${game.questions.map((_, index) => `<span class="progress-part ${index < completed ? game.results[index].correct ? 'done' : 'practiced' : index === game.index ? 'current' : ''}"></span>`).join('')}</div>
    </section>
    <section class="question-card tone-${item.color}" aria-labelledby="question-prompt">
      <div class="question-icon" aria-hidden="true">${item.icon}</div>
      <h2 id="question-prompt">${escape(question.prompt)}</h2>
      ${wordDisplay(question)}
      ${question.mode === 'choice' ? `<div class="answers ${question.options.length === 4 ? 'answers-grid' : ''}" role="group" aria-labelledby="question-prompt">
        ${question.options.map((option, index) => {
          const selected = result && result.answer === option;
          const correct = result && question.answers.includes(option);
          const css = correct ? 'answer-correct' : selected ? 'answer-wrong' : '';
          const label = question.topic === 'syllables' && /^\d+$/.test(option) ? ui.silbenCount(option) : option;
          return `<button class="answer-button ${css}" data-answer-index="${index}" ${result ? 'disabled' : ''}><span>${escape(label)}${question.topic === 'word-class' && grade === 2 ? `<small>${labels.classHint[option]}</small>` : ''}</span>${correct ? '<span aria-hidden="true">✓</span>' : selected ? '<span aria-hidden="true">×</span>' : '<span aria-hidden="true">›</span>'}</button>`;
        }).join('')}
      </div>` : `<form id="answer-form" class="answer-form" novalidate><label class="visually-hidden" for="answer-input">${labels.inputPlaceholder}</label><input id="answer-input" type="text" placeholder="${labels.inputPlaceholder}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" value="${result ? escape(result.answer) : ''}" ${result ? 'disabled' : 'required'}><button class="primary-button" ${result ? 'disabled' : ''} type="submit">${labels.check}</button></form>`}
    </section>
    ${result ? `<section class="feedback ${result.correct ? 'feedback-correct' : 'feedback-wrong'}" aria-live="polite">
      <div class="feedback-top"><span class="feedback-icon" aria-hidden="true">${result.correct ? '✓' : '💡'}</span><h2 tabindex="-1" id="feedback-heading">${result.correct ? labels.correct : labels.incorrect}</h2></div>
      ${result.correct ? '' : `<strong>${escape(labels.answer(question.answers[0]))}</strong>`}
      <p>${escape(question.explanation)}</p><button class="primary-button" id="next">${game.index === game.questions.length - 1 ? labels.finish : labels.next} <span aria-hidden="true">→</span></button>
    </section>` : ''}`;
  root.querySelector('#exit').addEventListener('click', endRound);
  root.querySelectorAll('[data-answer-index]').forEach(button => button.addEventListener('click', () => answer(question.options[Number(button.dataset.answerIndex)])));
  const form = root.querySelector('#answer-form');
  form?.addEventListener('submit', event => {
    event.preventDefault(); const input = form.querySelector('input');
    if (!input.value.trim()) { input.setCustomValidity(labels.missingAnswer); input.reportValidity(); return; }
    answer(input.value);
  });
  form?.querySelector('input')?.addEventListener('input', event => event.currentTarget.setCustomValidity(''));
  root.querySelector('#next')?.addEventListener('click', () => {
    game = advance(game);
    if (game.complete) { saveRecord(); showSummary(); }
    else showQuestion();
  });
  if (answerFocus) {
    const feedback = root.querySelector('#feedback-heading');
    feedback?.focus({ preventScroll: true });
    feedback?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  } else focusHeading();
}

function answer(value) {
  const next = submitAnswer(game, value);
  if (next === game) return;
  game = next;
  showQuestion({ answerFocus: true });
}

function showSummary() {
  const total = game.questions.length;
  const misses = missedQuestions(game);
  root.className = 'main summary';
  root.innerHTML = `<div class="summary-card">
    <div class="summary-art" aria-hidden="true"><span>✦</span><span>🏆</span><span>✦</span></div>
    <h1 tabindex="-1">${labels.summary}</h1>
    <p>${game.score === total ? labels.summaryPerfect : labels.summaryPractice}</p>
    <div class="result-score"><span aria-hidden="true">⭐</span><strong>${game.score}</strong><span> / ${total}</span></div>
    <p class="result-caption">${labels.result(game.score, total)}</p>
    ${newRecord ? `<div class="record-badge">✦ ${ui.newRecord}</div>` : ''}
    <div class="result-stars" aria-hidden="true">${game.questions.map((_, index) => `<span class="${index < game.score ? 'earned' : ''}">★</span>`).join('')}</div>
    <div class="summary-actions">
      ${misses.length ? `<button class="primary-button" id="review">${labels.mistakes} <span aria-hidden="true">→</span></button>` : ''}
      <button class="${misses.length ? 'secondary-button' : 'primary-button'}" id="repeat">${labels.repeat}</button>
      <button class="secondary-button" id="home">${labels.home}</button>
    </div></div>`;
  root.querySelector('#review')?.addEventListener('click', () => begin(topic, misses));
  root.querySelector('#repeat').addEventListener('click', () => begin(topic));
  root.querySelector('#home').addEventListener('click', () => showHome({ focus: true }));
  focusHeading();
}

if(location.search === '?words'){
document.querySelector('.brand').addEventListener('click', event => {
  event.preventDefault();
  if (game) endRound(); else location.href = './' ;
});
}

if(location.search === '?words') showHome(); else import('./school.js');

const offlineStatus = document.querySelector('#offline-status');
const footer = document.querySelector('.footer');
if ('serviceWorker' in navigator) {
  startUpdates();
  navigator.serviceWorker.ready.then(() => {
    offlineStatus.textContent = labels.onlineReady; footer.classList.add('offline-ready');
  }).catch(() => { offlineStatus.textContent = labels.offlineUnavailable; });
} else offlineStatus.textContent = labels.offlineUnavailable;
