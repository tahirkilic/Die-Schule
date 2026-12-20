// German learning content and localized user-facing text.
export const topics = [
  { id: 'word-class', title: 'Wortarten', subtitle: 'Nomen oder Adjektiv?', icon: '🔤', color: 'violet' },
  { id: 'plural', title: 'Einzahl & Mehrzahl', subtitle: 'Aus eins wird viel', icon: '🍎', color: 'coral' },
  { id: 'article', title: 'Artikel', subtitle: 'der, die oder das?', icon: '🧩', color: 'blue' },
  { id: 'syllables', title: 'Silben', subtitle: 'Wörter in Teile zerlegen', icon: '👏', color: 'mint' },
  { id: 'comparison', title: 'Steigerung', subtitle: 'wild, wilder, am wildesten', icon: '🏔️', color: 'amber' },
];

// The exact 28 learning words from the Auslautverhärtung worksheet, in its original order.
// Every class uses this same vocabulary; difficulty changes the exercise format, not the word list.
const noun = (word, syllables, article, plural, distractors, alternatives = [], note = '') =>
  ({ word, syllables, type: 'Nomen', article, plural, distractors, alternatives, note });
const adjective = (word, syllables, comparative, superlative, comparativeAlternatives = [], superlativeAlternatives = []) =>
  ({ word, syllables, type: 'Adjektiv', comparative, superlative, comparativeAlternatives, superlativeAlternatives });

export const learningWords = [
  adjective('wild', ['wild'], 'wilder', 'am wildesten'),
  adjective('gesund', ['ge', 'sund'], 'gesünder', 'am gesündesten', ['gesunder'], ['am gesundesten']),
  adjective('geduldig', ['ge', 'dul', 'dig'], 'geduldiger', 'am geduldigsten'),
  noun('Sieb', ['Sieb'], 'das', 'Siebe', ['Siebs', 'Sieber']),
  adjective('lustig', ['lus', 'tig'], 'lustiger', 'am lustigsten'),
  noun('Hand', ['Hand'], 'die', 'Hände', ['Hande', 'Handen']),
  noun('Kleid', ['Kleid'], 'das', 'Kleider', ['Kleide', 'Kleids']),
  adjective('gewaltig', ['ge', 'wal', 'tig'], 'gewaltiger', 'am gewaltigsten'),
  noun('Kind', ['Kind'], 'das', 'Kinder', ['Kinde', 'Kindes']),
  noun('Schrank', ['Schrank'], 'der', 'Schränke', ['Schranke', 'Schranks']),
  noun('Rad', ['Rad'], 'das', 'Räder', ['Rade', 'Rads']),
  noun('Dieb', ['Dieb'], 'der', 'Diebe', ['Diebs', 'Dieber']),
  adjective('durstig', ['durs', 'tig'], 'durstiger', 'am durstigsten'),
  noun('Wand', ['Wand'], 'die', 'Wände', ['Wande', 'Wands']),
  noun('Wald', ['Wald'], 'der', 'Wälder', ['Walde', 'Walds']),
  noun('Zwerg', ['Zwerg'], 'der', 'Zwerge', ['Zwergs', 'Zwergen']),
  adjective('hungrig', ['hung', 'rig'], 'hungriger', 'am hungrigsten'),
  noun('Berg', ['Berg'], 'der', 'Berge', ['Bergs', 'Bergen']),
  adjective('fremd', ['fremd'], 'fremder', 'am fremdesten'),
  noun('Magnet', ['Ma', 'gnet'], 'der', 'Magnete', ['Magnets', 'Magnetes'], ['Magneten']),
  noun('Land', ['Land'], 'das', 'Länder', ['Lands', 'Landen'], ['Lande'], '„Lande“ ist eine seltene, dichterische Mehrzahl.'),
  noun('Ding', ['Ding'], 'das', 'Dinge', ['Dings', 'Dingen'], ['Dinger'], '„Dinger“ ist umgangssprachlich.'),
  noun('Korb', ['Korb'], 'der', 'Körbe', ['Korbe', 'Korbs']),
  adjective('rund', ['rund'], 'runder', 'am rundesten'),
  noun('Käfig', ['Kä', 'fig'], 'der', 'Käfige', ['Käfigs', 'Käfiger']),
  adjective('traurig', ['trau', 'rig'], 'trauriger', 'am traurigsten'),
  noun('Wind', ['Wind'], 'der', 'Winde', ['Winds', 'Winder']),
  adjective('krank', ['krank'], 'kränker', 'am kränksten'),
];

// Generate only incorrect divisions of the same word (never introduce another learning word).
function divisionDistractors(word, parts) {
  const correct = parts.join('-');
  const possible = [word, ...Array.from({ length: word.length - 1 }, (_, index) =>
    word.slice(0, index + 1) + '-' + word.slice(index + 1))];
  return possible.filter(value => value !== correct).slice(0, 2);
}

export const wordClasses = learningWords.map(({ word, type }) => [word, type, 2]);
export const nouns = learningWords.filter(entry => entry.type === 'Nomen')
  .map(({ word, article, plural, distractors, alternatives, note }) =>
    [word, article, plural, distractors, 2, alternatives, note]);
export const syllableWords = learningWords.map(({ word, syllables }) =>
  [word, syllables, divisionDistractors(word, syllables), 2]);
export const adjectives = learningWords.filter(entry => entry.type === 'Adjektiv')
  .map(({ word, comparative, superlative, comparativeAlternatives, superlativeAlternatives }) =>
    [word, comparative, superlative, 2, comparativeAlternatives, superlativeAlternatives]);

export const labels = {
  title: 'Wort-Abenteuer',
  intro: 'Trainiere deine 28 Lernwörter zur Auslautverhärtung und sammle Sterne!',
  chooseGrade: 'Deine Klasse',
  grade: grade => `${grade}. Klasse`,
  chooseTopic: 'Wähle dein Spiel',
  mixed: 'Abenteuer-Mix',
  mixedSubtitle: 'Alle fünf Themen in einem Spiel',
  best: 'Bestleistung',
  home: 'Zur Spielauswahl',
  score: 'Sterne',
  streak: 'In Folge',
  progress: (current, total) => `Aufgabe ${current} von ${total}`,
  wordClass: 'Welche Wortart hat dieses Lernwort?',
  article: 'Welcher bestimmte Artikel passt?',
  plural: 'Wie heißt die Mehrzahl?',
  pluralInput: 'Schreibe die Mehrzahl (mit oder ohne „die“).',
  syllables: 'Wie viele Sprechsilben hat dieses Wort?',
  split: 'Welche Sprechsilben passen?',
  comparative: 'Welche Höherform fehlt?',
  superlative: 'Welche Höchstform fehlt?',
  comparisonInput: 'Schreibe die fehlende Steigerungsform.',
  inputPlaceholder: 'Deine Antwort',
  correct: 'Richtig! ⭐',
  incorrect: 'Fast! Du lernst dazu.',
  answer: answer => `Richtig ist: ${answer}`,
  check: 'Prüfen',
  next: 'Weiter',
  finish: 'Ergebnis ansehen',
  summary: 'Runde geschafft!',
  summaryPerfect: 'Fantastisch! Du hast alles richtig gelöst.',
  summaryPractice: 'Gut gemacht! Mit jeder Runde wirst du sicherer.',
  result: (score, total) => `${score} von ${total} Sternen`,
  repeat: 'Noch eine Runde',
  mistakes: 'Fehler nochmal üben',
  roundLength: count => `${count} Aufgaben`,
  closeRound: 'Spiel beenden',
  confirmExit: 'Möchtest du die aktuelle Runde beenden? Dein Rundenergebnis geht dabei verloren.',
  offline: 'Ohne Internet spielbar, sobald die Seite geladen und gespeichert wurde.',
  onlineReady: 'Jetzt auch offline bereit.',
  offlineUnavailable: 'Offline-Speicherung ist in diesem Browser nicht verfügbar.',
  missingAnswer: 'Gib zuerst eine Antwort ein.',
  articleExplanation: (word, answer) => `Der bestimmte Artikel von „${word}“ ist „${answer}“: ${answer} ${word}.`,
  pluralExplanation: (article, word, answer, alternatives, note) => `Einzahl: ${article} ${word}. Mehrzahl: die ${answer}.${alternatives.length ? ` Auch „die ${alternatives.join('“, „die ')}“ ist richtig.` : ''}${note ? ` ${note}` : ''}`,
  syllableExplanation: syllables => `${syllables.join(' – ')} hat ${syllables.length} ${syllables.length === 1 ? 'Sprechsilbe' : 'Sprechsilben'}. Sprich das Wort langsam und klatsche mit!`,
  comparisonExplanation: (word, comparative, superlative, comparativeAlternatives, superlativeAlternatives) => `Grundform: ${word}. Höherform: ${comparative}. Höchstform: ${superlative}.${comparativeAlternatives.length || superlativeAlternatives.length ? ` Seltener sind auch „${[...comparativeAlternatives, ...superlativeAlternatives].join('“, „')}“ richtig.` : ''}`,
  wordClassOptions: ['Nomen', 'Adjektiv'],
  wordClassExplanation: (word, type) => type === 'Nomen'
    ? `„${word}“ ist ein Nomen (Namenwort). Du kannst einen Artikel davor setzen. Nomen schreibt man groß.`
    : `„${word}“ ist ein Adjektiv (Wiewort). Es beschreibt eine Eigenschaft. Adjektive schreibt man normalerweise klein.`,
  classHint: { Nomen: 'Namenwort', Adjektiv: 'Wiewort' },
};

export const ui = {
  brand: 'die schule',
  subject: 'Deutsch',
  choose: 'Spielen',
  mixedButton: 'Mix starten',
  start: 'Losspielen',
  replayMistakes: 'Wiederholung',
  round: 'Deine Runde',
  noScript: 'Bitte aktiviere JavaScript, um zu spielen.',
  missing: 'Bitte wähle eine Antwort.',
  noRecord: 'Noch nicht gespielt',
  scoreRecord: (score, total) => `${score}/${total} Sterne`,
  newRecord: 'Neue Bestleistung!',
  stepLabels: ['Grundform', 'Höherform', 'Höchstform'],
  blank: 'Gesucht',
  silbenCount: count => `${count} ${Number(count) === 1 ? 'Silbe' : 'Silben'}`,
  offlineLoading: 'Offline-Spiel wird vorbereitet …',
  lesson: 'Deutsch · Wort-Abenteuer',
};
