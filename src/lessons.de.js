import { book, pages, guide, key, compare } from './dictionary.de.js';
import { shuffle } from './game.js';

export const courses = {
  numbers: ['Zahlenraum bis 100', 'Zahlen-Detektiv', '🔎'],
  bridge: ['Zehnerübergang bis 20', 'Erst bis zur 10, dann weiter', '⚡'],
  strategies: ['Rechenstrategien bis 100', 'Schritt für Schritt', '🧩'],
  abc: ['Das ABC', 'Buchstaben und ihre Nachbarn', '🚂'],
  sort: ['Nach dem ABC sortieren', 'Wörter vergleichen und ordnen', '🗂️'],
  dict: ['Wörterbucharbeit', 'Wörterbuch-Detektiv', '📖'],
};
export const units = {
  numbers: [
    'Vorgänger und Nachfolger',
    'Nachbarzehner',
    'Zehner und Einer',
    'Zahlen zerlegen',
    'Vergleichen',
    'Zahlen ordnen',
    'Zahlenfolgen',
    'Zahlenstrahl',
    'Hundertertafel',
    'Zahlwörter',
    'Mengen erkennen',
    'Zahlenrätsel',
  ],
  bridge: [
    'Verliebte Zahlen',
    'Erst bis zur 10',
    'Plus über den Zehner',
    'Minus über den Zehner',
    'Blitzrechnen',
  ],
  strategies: [
    'Ähnliche Aufgaben',
    'Schrittweise addieren',
    'Zehner und Einer',
    'Nachbaraufgaben',
    'Verdoppeln',
    'Halbieren',
    'Schrittweise abziehen',
  ],
  abc: [
    'ABC-Zug',
    'Vorgänger',
    'Nachfolger',
    'Buchstabennachbarn',
    'Reihenfolge',
    'Groß und klein',
    'Was kommt zuerst?',
  ],
  sort: [
    'Erster Buchstabe',
    'Zweiter Buchstabe',
    'Dritter Buchstabe',
    'Bunte Mischung',
    'Fehler finden',
    'Wort einfügen',
    'Was kommt zuerst?',
  ],
  dict: [
    'Anfangsbuchstaben',
    'Wörter finden',
    'Suchrichtung',
    'Leitwörter',
    'Grundform',
    'Einzahl',
    'Artikel',
    'Schreibweise',
  ],
};
export const strategies = [
  'Rechne erst mit den Einern. 7 + 5 = 12, also 37 + 5 = 42.',
  'Gehe zuerst zum nächsten Zehner. 38 + 7 → 40 + 5 = 45.',
  'Addiere Zehner und Einer getrennt. 34 + 23 → 50 + 7 = 57.',
  'Bei + 9 rechne erst + 10, dann − 1. 46 + 9 → 56 − 1 = 55.',
  'Nimm die Zahl zweimal. 24 + 24 → 40 + 8 = 48.',
  'Teile in zwei gleiche Teile. Die Hälfte von 48 ist 24, denn 24 + 24 = 48.',
  'Gehe zuerst zurück zum Zehner. 43 − 7 → 40 − 4 = 36.',
];
const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (list) => list[int(0, list.length - 1)];
const range = (n, start = 0) => Array.from({ length: n }, (_, i) => start + i);
const question = (prompt, answer, hint, extra = {}) => ({ prompt, answer: String(answer), hint, ...extra });
const choice = (prompt, answer, options, hint, extra) =>
  question(prompt, answer, hint, { options: shuffle(options), ...extra });
const order = (prompt, list, hint) => {
  const items = shuffle(list);
  if (items.join(' ') === list.join(' ')) items.reverse();
  return question(prompt, list.join(' '), hint, { items });
};
const ones =
  'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split(
    ' ',
  );
const tens = 'null zehn zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig einhundert'.split(
  ' ',
);
export function numberWord(n) {
  if (n < 20) return ones[n];
  const digit = n % 10;
  return (digit ? (digit === 1 ? 'ein' : ones[digit]) + 'und' : '') + tens[Math.floor(n / 10)];
}
function numbers(i) {
  const n = i === 1 ? 10 * int(0, 9) + int(1, 9) : int(1, 99),
    t = Math.floor(n / 10),
    u = n % 10;
  const place = `${t} Zehner und ${u} Einer`;
  const step = pick([2, 5, 10, -2, -5, -10]),
    start = int(0, 100 - 4 * Math.abs(step)) + Math.max(0, -4 * step);
  const a = int(0, 100),
    b = pick([a, int(0, 100), int(0, 100)]);
  const line = int(0, 9) * 10,
    target = line + int(1, 9);
  switch (i) {
    case 0:
      return question(
        `Welche Zahlen fehlen? □  ${n}  □`,
        [n - 1, n + 1].join(' '),
        'Gehe einen Schritt zurück und einen vor.',
      );
    case 1:
      return question(
        `Zwischen welchen Zehnern liegt ${n}?`,
        [10 * t, 10 * t + 10].join(' '),
        'Beginne mit dem kleineren Zehner.',
      );
    case 2:
      return question(place, n, 'Ein Zehner hat zehn Einer.');
    case 3:
      return question(`${n} = □ + □`, `${10 * t} ${u}`, 'Schreibe zuerst den Zehnerwert, dann die Einer.', {
        instruction: 'Zehnerwert + Einer',
      });
    case 4:
      return choice(
        `${a} □ ${b}`,
        a === b ? '=' : a > b ? '>' : '<',
        ['<', '=', '>'],
        'Die offene Seite zeigt zur größeren Zahl.',
      );
    case 5:
      return order(
        'Beginne mit der kleinsten Zahl.',
        shuffle(range(101))
          .slice(0, 4)
          .sort((a, b) => a - b),
        'Vergleiche erst die Zehner, dann die Einer.',
      );
    case 6:
      return question(
        range(4)
          .map((k) => start + k * step)
          .join(' · ') + ' · □',
        start + 4 * step,
        'Wie groß ist der Schritt zwischen zwei Zahlen?',
        { why: `Immer ${step > 0 ? '+' : '−'} ${Math.abs(step)}.` },
      );
    case 7:
      return question(`Markiere die ${target} auf dem Zahlenstrahl.`, target, 'Jeder Strich zählt eins.', {
        line,
      });
    case 8:
      return question(
        'Welche Zahl fehlt in der Hundertertafel?',
        n,
        'Nach rechts geht es um 1 weiter, nach unten um 10.',
        { grid: n },
      );
    case 9:
      return question('Schreibe als Zahl: ' + numberWord(a), a, 'Bei „und“ hörst du zuerst die Einer.');
    case 10:
      return question('Wie viele sind es?', n, 'Eine lange Stange zählt zehn.', {
        blocks: [t, u],
        why: place,
      });
    case 11:
      return question(`Ich habe ${u} Einer und ${t} Zehner. Wer bin ich?`, n, 'Die Zehner stehen links.', {
        why: `${10 * t} + ${u} = ${n}`,
      });
  }
}
function bridge(i, offset = 0) {
  const minus = i === 3 || ([1, 4].includes(i) && int(0, 1));
  const x = int(2, 9),
    y = int(11 - x, 9);
  const a = (minus ? x + y : x) + offset,
    sign = minus ? '−' : '+';
  const mid = offset + 10,
    first = Math.abs(mid - a),
    rest = y - first;
  const result = minus ? a - y : a + y;
  const prompt = `${a} ${sign} ${y}`;
  const why = `${a} ${sign} ${first} = ${mid}, dann ${mid} ${sign} ${rest} = ${result}.`;
  if (i === 0) {
    const v = int(1, 9);
    return question(
      pick([`${v} + □ = 10`, `□ + ${v} = 10`, `10 − ${v} = □`]),
      10 - v,
      'Wie viele fehlen bis 10?',
      { dots: v },
    );
  }
  if (i === 1)
    return question(
      prompt + ` → ${a} ${sign} □ = 10, dann 10 ${sign} □ = □`,
      `${first} ${rest} ${result}`,
      `Zerlege die ${y}. Gehe zuerst bis zur 10.`,
      { dots: a, why },
    );
  return question(prompt + ' = □', result, `Gehe zuerst bis ${mid}. Zerlege dafür die ${y}.`, { why });
}
function strategy(i) {
  const n = int(11, 50),
    a = int(11, 69),
    b = int(11, 100 - a);
  if ([0, 1, 6].includes(i)) {
    const q = bridge(i === 6 ? 3 : 2, 10 * int(1, 8));
    if (i === 0) q.hint = 'Rechne zuerst ' + q.prompt.replace(/^\d/, '');
    return q;
  }
  if (i === 2)
    return question(`${a} + ${b} = □`, a + b, strategies[i], {
      why: `${a - (a % 10) + b - (b % 10)} + ${(a % 10) + (b % 10)} = ${a + b}`,
    });
  if (i === 3) return question(`${a} + 9 = □`, a + 9, strategies[i], { why: `${a + 10} − 1 = ${a + 9}` });
  return question(i === 4 ? `Verdopple ${n}.` : `Halbiere ${2 * n}.`, i === 4 ? 2 * n : n, strategies[i], {
    why: `${n} + ${n} = ${2 * n}`,
  });
}
const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
function letters(i) {
  const k = int(2, 23),
    segment = alphabet.slice(k - 2, k + 3),
    c = alphabet[k];
  const hint = 'Sprich das ABC ab dem Buchstaben ' + alphabet[k - 2] + '.';
  switch (i) {
    case 0:
      return question('🚂 ' + segment.join('  ').replace(c, '□'), c, hint, {
        options: shuffle([c, alphabet[k + 1], alphabet[k - 2]]),
        why: segment.join(' '),
      });
    case 1:
    case 2:
      return choice(
        `Was kommt ${i === 1 ? 'vor' : 'nach'} ${c}?`,
        alphabet[k + (i === 1 ? -1 : 1)],
        segment.filter((v) => v !== c),
        hint,
        { why: segment.join(' ') },
      );
    case 3:
      return question(`□  ${c}  □`, alphabet[k - 1] + ' ' + alphabet[k + 1], hint, {
        letters: true,
        why: segment.join(' '),
      });
    case 4:
      return order('Ordne die Buchstaben.', segment, hint);
    case 5: {
      const group = shuffle(alphabet).slice(0, 4);
      return choice(
        'Wie schreibt man ' + group[0] + ' klein?',
        group[0].toLowerCase(),
        group.map((s) => s.toLowerCase()),
        'Suche den passenden Kleinbuchstaben.',
      );
    }
    case 6: {
      const pair = shuffle(alphabet).slice(0, 2).sort();
      return choice('Was kommt im ABC zuerst?', pair[0], pair, 'Sprich das ABC langsam auf.', {
        why: pair.join(' → '),
      });
    }
  }
}
const words = book.filter((e) => e.article).map((e) => e.word);
function sorting(i) {
  const pool = shuffle(words);
  let list = [];
  if (i === 2)
    list = pick(
      [
        'Hahn Hand Hase Haus',
        'Ball Banane Bank Bauch',
        'Becher Bein Berg Besuch',
        'Kamm Kamel Karte Kater',
        'Fahrrad Faden Farbe Familie',
      ].map((s) => s.split(' ')),
    );
  else if (i === 1) {
    const first = pick(['b', 'h', 'k', 's', 't', 'f']);
    for (const w of pool) if (key(w)[0] === first && !list.some((v) => key(w)[1] === key(v)[1])) list.push(w);
    list = list.slice(0, 4);
  } else if (i === 0) {
    for (const w of pool) if (!list.some((v) => key(w)[0] === key(v)[0])) list.push(w);
    list = list.slice(0, 4);
  } else list = pool.slice(0, i === 6 ? 2 : int(5, 8));
  if (i === 6 && int(1, 5) === 1) list = ['Haus', 'Haustür'];
  list.sort(compare);
  const hint =
    'Vergleiche von links. Ä zählt wie A, Ö wie O, Ü wie U, ß wie ss. Ein kürzeres Wort steht vor seiner Verlängerung.';
  const why = list.join(' → ');
  if (i === 4) {
    const wrong = list.shift();
    list.splice(3, 0, wrong);
    return question('Welches Wort muss ganz nach vorne?', wrong, hint, { options: list, why });
  }
  if (i === 5) {
    const index = int(0, list.length - 1),
      [missing] = list.splice(index, 1);
    const options = list.map((w) => 'vor ' + w).concat('ganz am Ende');
    return question(`Wo steht „${missing}“? ${list.join(' · ')}`, options[index], hint, { options, why });
  }
  if (i === 6) return choice('Was kommt zuerst?', list[0], list, hint, { why });
  return order(
    'Ordne die Wörter nach dem ABC.',
    list,
    i < 3 ? `Vergleiche den ${i + 1}. Buchstaben. ` + hint : hint,
  );
}
function dictionary(i) {
  const entry = pick(
    book.filter((e) =>
      i === 4 ? e.form : i === 5 ? e.article && e.word !== e.plural : i === 6 ? e.article : true,
    ),
  );
  const { word, article, form, plural } = entry;
  const page = Math.floor(book.indexOf(entry) / 8);
  const why = `Seite ${page + 1} · ${guide(page)}`;
  const hint = 'Die Leitwörter zeigen das erste und das letzte Wort der Seite.';
  const lookup = { lookup: true, why };
  switch (i) {
    case 0:
      return question(
        `Unter welchem Buchstaben findest du „${word}“?`,
        word[0].toUpperCase(),
        'Sieh dir den Anfang an.',
        { letters: true, why },
      );
    case 1:
      return question(`Finde „${word}“ im Wörterbuch.`, word, hint, lookup);
    case 2: {
      const other = pick(words.filter((w) => w !== word));
      const options = ['Weiter vorne', 'Weiter hinten'];
      return choice(
        `Du bist bei „${other}“. Wo steht „${word}“?`,
        options[Number(compare(word, other) > 0)],
        options,
        'Vergleiche die ersten unterschiedlichen Buchstaben.',
        { why: [word, other].sort(compare).join(' → ') },
      );
    }
    case 3: {
      const options = shuffle(pages.map((_, j) => j).filter((j) => j !== page))
        .slice(0, 2)
        .concat(page)
        .map(guide);
      return choice(`Welche Leitwörter passen zu „${word}“?`, guide(page), options, hint, { why });
    }
    case 4:
      return question(`Suche die Grundform von „${form}“.`, word, 'Was kann ich tun? Ich kann …', lookup);
    case 5:
      return question(`Suche die Einzahl von „${plural}“.`, word, 'Wie heißt ein einzelnes Ding?', lookup);
    case 6:
      return choice(
        `Welcher Artikel gehört zu „${word}“?`,
        article,
        ['der', 'die', 'das'],
        'Schlage das Wort nach.',
        { browse: true, why: why + ' · ' + article + ' ' + word },
      );
    case 7: {
      const [correct, wrong] = pick(
        [
          'Fahrrad Farad',
          'Schlüssel Schlüsel',
          'Sonne Sone',
          'Katze Kaze',
          'Mädchen Medchen',
          'Wörterbuch Wöhrterbuch',
          'Biene Bine',
          'Stuhl Stul',
          'Zahn Zan',
          'Blatt Blat',
          'laufen lauffen',
          'Schule Schuhle',
        ].map((s) => s.split(' ')),
      );
      return choice(
        'Welche Schreibweise steht im Wörterbuch?',
        correct,
        [correct, wrong],
        'Suche beide Schreibweisen.',
        { browse: true, why: 'Seite ' + (1 + pages.findIndex((p) => p.some((e) => e.word === correct))) },
      );
    }
  }
}
const generators = { numbers, bridge, strategies: strategy, abc: letters, sort: sorting, dict: dictionary };
export function generate(course, unit) {
  return { ...generators[course](unit), course, unit };
}
export const papers = {
  math: { numbers: [0, 0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 6, 6, 6, 7, 7, 8, 8, 9, 10] },
  german: { abc: [0, 0, 0, 1, 2, 3], sort: [0, 1, 2, 3, 3, 4, 5, 6], dict: [1, 2, 3, 4, 5, 6] },
  daily: {
    bridge: [0, 1, 2, 2, 2, 3, 3, 3],
    numbers: [0, 1, 2, 4, 6, 7],
    abc: [0, 3],
    sort: [1, 3],
    dict: [1, 3],
  },
};
