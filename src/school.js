import { courses, units, strategies } from './lessons.de.js';
import { pages, guide, key } from './dictionary.de.js';
import { round, correct, score, record } from './practice.js';
const root = document.querySelector('#app');
root.className = 'main school';
document.querySelector('.subject-label').textContent = '2. Klasse';
const storage = 'die-schule-2-v1';
let stats = {};
try {
  stats = JSON.parse(localStorage.getItem(storage)) || {};
} catch {}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(stats));
  } catch {}
}
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const names = { math: 'Mathe-Probe', german: 'Deutsch-Probe', daily: 'Heute üben', review: 'Fehlertraining' };
const title = (id) => names[id] || courses[id][0];
const today = () => new Date().toLocaleDateString('de-DE');
let actions = [],
  timer,
  questions,
  answers,
  index,
  id,
  exam,
  deadline,
  checked,
  page,
  repeat,
  started;
function button(label, fn, css = '', disabled = false) {
  return `<button data-id="${actions.push(fn) - 1}" class="${css}" ${disabled ? 'disabled' : ''}>${label}</button>`;
}
root.onclick = (e) => {
  const b = e.target.closest('button');
  if (b && !b.disabled) actions[b.dataset.id]?.();
};
function render(html, focus = true) {
  root.innerHTML = html;
  if (focus) {
    root.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function header(label, back = home) {
  actions = [];
  return `<div class="row">${button('‹ Zurück', back, 'flat')}<b>2. Klasse</b></div><h1 tabindex="-1">${label}</h1>`;
}
function card(icon, label, sub, fn, css = '') {
  return button(
    `<span class="symbol">${icon}</span><span>${label}<small>${sub}</small></span><b>›</b>`,
    fn,
    'lesson ' + css,
  );
}
function home() {
  clearInterval(timer);
  actions = [];
  render(`<h1 tabindex="-1">Was möchtest du üben?</h1>
    ${card('☀️', 'Heute üben', stats.day === today() ? 'Tagesziel geschafft! Noch eine Runde?' : '20 Aufgaben · etwa 15 Minuten', () => start('daily'), 'sun')}
    <div class="tiles">${card('🔢', 'Mathematik', 'Zahlen und Rechnen', () => subject(true), 'mint')}
    ${card('📚', 'Deutsch', 'ABC und Wörter', () => subject(false), 'lilac')}</div>
    <h2>Dein Training</h2>
    ${card('⚡', 'Blitzrechnen', 'Über die 10 · täglich üben', blitz)}
    ${card('⭐', 'Mein Fortschritt', 'Sterne, Abzeichen und Fehlertraining', progress)}
    ${card('✦', 'Wort-Abenteuer', 'Deutsch · 2. bis 4. Klasse', words)}`);
}
function words() {
  location.href = '?words';
}
function subject(math) {
  const list = Object.keys(courses).slice(math ? 0 : 3, math ? 3 : 6);
  const paper = math ? 'math' : 'german';
  render(
    header(math ? 'Mathematik' : 'Deutsch') +
      list.map((c) => card(courses[c][2], title(c), courses[c][1], () => menu(c))).join('') +
      (math ? '' : card('✦', 'Wort-Abenteuer', 'Deine 28 Lernwörter · Klasse 2 bis 4', words)) +
      card(
        '🏆',
        title(paper),
        math ? 'Zahlenraum bis 100' : 'ABC und Wörterbuch',
        () => testMenu(paper),
        'sun',
      ),
  );
}
function menu(c) {
  render(
    header(title(c), () => subject(['numbers', 'bridge', 'strategies'].includes(c))) +
      (c === 'dict' ? button('📖 Im Wörterbuch blättern', () => browse(0), 'mint') : '') +
      button('Gemischte Runde · 8 Aufgaben', () => start(c), 'solid') +
      `<div class="tiles">${units[c]
        .map((label, i) =>
          button(`${i + 1} · ${label}`, () => {
            if (c === 'bridge' && i === 4) return blitz();
            if (c === 'strategies')
              return render(
                header(label, () => menu(c)) +
                  `<div class="sheet"><h2>${strategies[i]}</h2></div>` +
                  button('Mit Hilfe üben', () => start(c, i, 8, 0, true), 'mint') +
                  button('Alleine üben', () => start(c, i), 'solid'),
              );
            start(c, i);
          }),
        )
        .join('')}</div>`,
  );
}
function blitz() {
  render(
    header('Blitzrechnen', () => menu('bridge')) +
      '<p>Rechne in deinem Tempo. Bei der Minute zählt jede richtige Antwort.</p>' +
      [10, 20, 30].map((n) => button(n + ' Aufgaben', () => start('bridge', 4, n))).join('') +
      button('⏱ 60 Sekunden', () => start('bridge', 4, 120, 60), 'solid'),
  );
}
function testMenu(c) {
  render(
    header(title(c), () => subject(c === 'math')) +
      '<p>20 Aufgaben. Du kannst Aufgaben überspringen und später beantworten. Die Lösungen siehst du nach der Abgabe.</p>' +
      button('Ohne Zeitlimit', () => start(c), 'solid') +
      button('Mit 20 Minuten Zeit', () => start(c, null, 20, 1200)),
  );
}
function progress() {
  const badges = [
    [stats.fast, 'Zehner-Profi', '20 richtige Rechnungen über die 10 in Folge'],
    [
      stats.numbers?.types.length === units.numbers.length,
      'Zahlen-Detektiv',
      'Jede Aufgabe im Zahlenraum einmal richtig gelöst',
    ],
    [stats.master, 'ABC-Meister', 'Eine fehlerfreie ABC-Runde'],
    [stats.found >= 10, 'Wörterbuch-Fuchs', '10 Wörter gefunden'],
    [stats.star, 'Mathe-Star', '20 Punkte in der Mathe-Probe'],
  ];
  render(
    header('Mein Fortschritt') +
      button(
        `Fehlertraining (${stats.weak?.length || 0})`,
        () => start('review'),
        'solid',
        !stats.weak?.length,
      ) +
      '<div class="sheet">' +
      Object.keys(courses)
        .map((c) => {
          const s = stats[c];
          return `<p>${title(c)} · ⭐ ${s?.hits || 0} von ${s?.total || 0}</p>`;
        })
        .join('') +
      `<p>Blitzrekord: ${stats.speed || 0} richtig in einer Minute</p></div><h2>Abzeichen</h2>` +
      badges
        .map(([earned, label, info]) => `<p>${earned ? '🏅' : '○'} <b>${label}</b><br>${info}</p>`)
        .join(''),
  );
}
let guided,
  fast,
  minute,
  activeField = 0;
function start(course, unit, size, seconds = 0, help = false, review) {
  id = course;
  if (!review) repeat = () => start(course, unit, size, seconds, help);
  guided = help;
  exam = ['math', 'german'].includes(id);
  fast = id === 'bridge' && unit === 4;
  minute = fast && seconds === 60;
  questions = review || (id === 'review' ? stats.weak.slice() : round(id, unit, size, stats.weak));
  answers = questions.map(() => undefined);
  started = Date.now();
  deadline = seconds ? started + seconds * 1000 : 0;
  go(0);
  if (deadline) timer = setInterval(tick, 250);
}
function tick() {
  const left = Math.ceil((deadline - Date.now()) / 1000);
  if (left <= 0) return finish();
  const clock = root.querySelector('time');
  if (clock) clock.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
}
function go(k) {
  index = k;
  activeField = 0;
  page = 0;
  checked = false;
  play();
}
function bookView(p, turn, choose) {
  return `<section class="book"><b>Seite ${p + 1} · ${guide(p)}</b>
    <select aria-label="Seite wählen">${pages.map((_, j) => `<option value="${j}" ${j === p ? 'selected' : ''}>${j + 1} · ${guide(j)}</option>`).join('')}</select>
    <div class="row">${button('‹ Vorige', () => turn(p - 1), '', !p)}${button('Nächste ›', () => turn(p + 1), '', p === pages.length - 1)}</div>
    ${pages[p]
      .map(({ word, article, plural, form }) => {
        const text = article ? `${article} <b>${word}</b>, die ${plural}` : `<b>${word}</b>, er ${form}`;
        return choose ? button(text, () => choose(word), 'entry') : `<div class="entry">${text}</div>`;
      })
      .join('')}</section>`;
}
function browse(p) {
  render(header('Mein Wörterbuch', () => menu('dict')) + bookView(p, browse));
  root.querySelector('select').onchange = (e) => browse(+e.target.value);
}
function visual(q) {
  if (q.grid)
    return (
      '<div class="hundred">' +
      Array.from({ length: 100 }, (_, j) => `<span>${j + 1 === q.grid ? '❓' : j + 1}</span>`).join('') +
      '</div>'
    );
  if (q.blocks)
    return `<div class="blocks">${'<i></i>'.repeat(q.blocks[0])}${'<em></em>'.repeat(q.blocks[1])}</div>`;
  if (q.dots)
    return (
      '<div class="dots">' +
      Array.from({ length: 20 }, (_, i) => `<i class="${i < q.dots ? 'filled' : ''}"></i>`).join('') +
      '</div>'
    );
  return '';
}
function answerArea(q) {
  const value = answers[index] ?? '';
  const set = (v) => {
    answers[index] = v;
    play(false);
  };
  const turn = (p) => {
    page = p;
    play(false);
  };
  const book = q.lookup || q.browse ? bookView(page, turn, q.lookup ? set : null) : '';
  if (q.items) {
    const picked = value ? value.split(' ') : [];
    return (
      '<p>Tippe der Reihe nach. Zum Entfernen noch einmal tippen.</p><div class="chips">' +
      q.items.map((w) => button(w, () => set([...picked, w].join(' ')), '', picked.includes(w))).join('') +
      '</div><div class="chips tray">' +
      picked.map((w) => button(w, () => set(picked.filter((v) => v !== w).join(' ')), 'mint')).join('') +
      '</div>'
    );
  }
  if (q.lookup) return `<strong>Deine Wahl: ${escape(value) || '…'}</strong>` + book;
  if (q.options)
    return (
      `<div class="chips">${q.options.map((w) => button(escape(w), () => set(w), value === w ? 'selected' : '')).join('')}</div>` +
      book
    );
  if ('line' in q)
    return (
      '<div class="line">' +
      Array.from({ length: 11 }, (_, j) => {
        const n = String(q.line + j);
        return button(j % 5 === 0 ? n : '│', () => set(n), value === n ? 'selected' : '');
      }).join('') +
      '</div>'
    );
  const fields = q.answer.split(' ').length;
  function typeDigit(d) {
    const inputs = [...root.querySelectorAll('input')];
    const f = inputs[activeField];
    if (!f) return;
    if (d === '→') activeField = (activeField + 1) % inputs.length;
    else f.value = d === '⌫' ? f.value.slice(0, -1) : (f.value + d).slice(0, 3);
    f.oninput();
    inputs[activeField].focus({ preventScroll: true });
  }
  const pad = q.letters
    ? ''
    : `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '→'].map((d) => button(d, () => typeDigit(d), '', d === '→' && fields === 1)).join('')}</div>`;
  return `<b>${q.instruction || ''}</b><div class="fields">${Array.from(
    { length: fields },
    (_, j) =>
      `<input aria-label="Antwort ${j + 1}" autocomplete="off" inputmode="${q.letters ? 'text' : 'none'}" maxlength="${q.letters ? 1 : 3}" value="${escape(value.split(' ')[j] || '')}">`,
  ).join('')}</div>${pad}`;
}
function solution(q) {
  if (q.course === 'sort' && q.items) {
    const words = q.answer.split(' ');
    return words
      .map((w, i) => {
        const other = key(words[i ? i - 1 : 1]);
        const j = [...key(w)].findIndex((c, k) => other[k] !== c);
        return j < 0 ? w : w.slice(0, j) + '<mark>' + w[j] + '</mark>' + w.slice(j + 1);
      })
      .join(' → ');
  }
  return escape(q.answer);
}
function feedback(q, v) {
  const ok = correct(q, v);
  return `<div class="note ${ok ? 'mint' : 'sun'}"><strong>${ok ? '⭐ Richtig!' : v ? 'Versuch es noch einmal im Fehlertraining.' : 'Ausgelassen'}</strong>
    <p>Lösung: ${solution(q)}</p>${q.why || q.hint}</div>`;
}
function play(focus = true) {
  actions = [];
  const q = questions[index];
  const next = () => (index + 1 === questions.length ? finish() : go(index + 1));
  function submit() {
    if (deadline && Date.now() >= deadline) return finish();
    if (exam) return index + 1 === questions.length ? overview() : go(index + 1);
    if (checked) return next();
    const value = answers[index];
    if (
      !value?.trim() ||
      (q.items && value.split(' ').length !== q.items.length) ||
      (!q.options && value.trim().split(/\s+/).length !== q.answer.split(' ').length)
    ) {
      root.querySelector('[role=alert]').textContent = 'Fülle zuerst alle Felder aus.';
      return;
    }
    record(stats, q, value);
    save();
    if (fast) return next();
    checked = true;
    play();
  }
  render(
    `<div class="row">${button(
      '‹ Beenden',
      () => {
        if (confirm('Runde beenden?')) home();
      },
      'flat',
    )}
    <b>${minute ? '⚡' : index + 1 + ' / ' + questions.length} ${exam ? '' : '🔥 ' + (stats.streak || 0)}</b><time></time></div>
    <progress max="${questions.length}" value="${index + 1}"></progress>
    <div class="sheet"><b class="eyebrow">${units[q.course][q.unit]}</b>
    <h1 tabindex="-1">${escape(q.prompt)}</h1>
    ${checked ? feedback(q, answers[index]) : visual(q) + answerArea(q)}
    <p role="alert"></p>
    ${button(checked || exam ? 'Weiter →' : 'Prüfen', submit, 'solid')}
    ${exam ? button('Alle Aufgaben · Abgeben', overview) : checked || fast ? '' : `<details ${guided ? 'open' : ''}><summary>💡 Tipp</summary>${q.hint}</details>`}
    </div>`,
    focus,
  );
  if (deadline && Date.now() >= deadline) return finish();
  if (deadline) tick();
  const select = root.querySelector('select');
  if (select)
    select.onchange = (e) => {
      page = +e.target.value;
      play(false);
    };
  const fields = [...root.querySelectorAll('input')];
  fields.forEach((field, i) => {
    field.onfocus = () => {
      activeField = i;
    };
    field.oninput = () => {
      if (!q.letters) field.value = field.value.replace(/\D/g, '');
      answers[index] = fields.map((f) => f.value).join(' ');
    };
    field.onkeydown = (e) => {
      if (e.key === 'Enter') fields[i + 1] ? fields[i + 1].focus() : submit();
    };
  });
  if (!q.letters) fields[0]?.focus({ preventScroll: true });
  if (q.items && !checked) {
    root.querySelectorAll('.chips button:not(:disabled)').forEach((b) => {
      b.draggable = true;
      b.ondragstart = (e) => e.dataTransfer.setData('text/plain', b.dataset.id);
    });
    const tray = root.querySelector('.tray');
    tray.ondragover = (e) => e.preventDefault();
    tray.ondrop = (e) => {
      e.preventDefault();
      const b = [...root.querySelectorAll('.chips:not(.tray) button')].find(
        (v) => v.dataset.id === e.dataTransfer.getData('text/plain'),
      );
      b?.click();
    };
  }
}
function overview() {
  render(
    header('Deine Aufgaben', () => play()) +
      '<p>Wähle eine Nummer zum Bearbeiten. Ein Punkt zeigt deine Eingabe an.</p><div class="chips">' +
      questions
        .map((_, j) =>
          button(j + 1 + (answers[j]?.trim() ? ' •' : ''), () => go(j), answers[j]?.trim() ? 'lilac' : ''),
        )
        .join('') +
      '</div>' +
      button('Probe abgeben', finish, 'solid'),
  );
  if (deadline) root.insertAdjacentHTML('afterbegin', '<time></time>');
}
function finish() {
  clearInterval(timer);
  if (minute)
    questions = questions.slice(0, index + (index === questions.length - 1 && answers[index] ? 1 : 0));
  const hits = score(questions, answers),
    total = questions.length;
  if (exam) questions.forEach((q, i) => record(stats, q, answers[i]));
  const misses = questions.filter((q, i) => !correct(q, answers[i]));
  if (id === 'daily') stats.day = today();
  if (id === 'abc' && !misses.length) stats.master = true;
  if (id === 'math' && !misses.length) stats.star = true;
  if (minute) stats.speed = Math.max(stats.speed || 0, hits);
  const bestKey =
    id +
    '-' +
    (fast ? 'fast' : new Set(questions.map((q) => q.unit)).size === 1 ? questions[0]?.unit : 'mix') +
    '-' +
    total;
  stats.best ??= {};
  if (!minute) stats.best[bestKey] = Math.max(hits, stats.best[bestKey] || 0);
  save();
  const areas = [...new Set(misses.map((q) => units[q.course][q.unit]))];
  render(
    header('Geschafft!') +
      `<div class="sheet"><h2>⭐ ${hits} von ${total} richtig ${total ? '· ' + Math.round((100 * hits) / total) + ' %' : ''}</h2>
    <p>${minute ? 'Minutenrekord: ' + stats.speed : 'Bestleistung: ' + stats.best[bestKey] + ' von ' + total}
    ${fast ? ' · ' + Math.round((Date.now() - started) / 1000) + ' Sekunden' : ''}</p>
    <p>${!total ? 'Versuche eine Runde ohne Zeitlimit.' : areas.length ? 'Übe noch: ' + areas.join(', ') : 'Alles richtig! Weiter so!'}</p></div>` +
      (misses.length
        ? button('Fehler üben', () => start('review', null, null, 0, false, misses), 'solid')
        : '') +
      (id === 'review' ? '' : button('Neue Runde', repeat, 'mint')) +
      button('Zur Startseite', home) +
      questions
        .map(
          (q, j) =>
            `<details><summary>${correct(q, answers[j]) ? '⭐' : '💡'} ${j + 1}. ${escape(q.prompt)}</summary>${visual(q)}
      Deine Antwort: ${escape(answers[j] || '–')}${feedback(q, answers[j])}</details>`,
        )
        .join(''),
  );
}
home();
