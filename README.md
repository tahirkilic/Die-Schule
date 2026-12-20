# die schule

An offline-capable, German-language school practice web app. The first page is
**Wort-Abenteuer**, a grammar and vocabulary game for grades 2–4.

## Run locally

There are no runtime dependencies or build steps. Use Python 3 to serve the
files over HTTP (localhost supports service workers):

```sh
npm start
```

Open http://localhost:8000. In production, serve the repository root over HTTPS
(e.g. GitHub Pages). Wait for the offline-ready message before disconnecting.
On iPhone, the page can be added to the Home Screen from Safari's Share menu.
Only the chosen grade and completed-round best scores are stored locally;
there is no account, tracking, or network API.

## Test

```sh
npm test
```

The tests cover question generation for each grade and topic, mixed rounds,
content consistency, equivalent answers, scoring, streaks and review.

## Structure

- `src/content.de.js`: curated German word data, topic definitions and UI text
- `src/game.js`: pure round selection, answer validation, and game state
- `src/app.js`: DOM rendering, local preferences and best scores
- `src/styles.css`: responsive, touch-friendly layouts
- `sw.js`: versioned offline cache of the entire learning experience

To add exercises, extend the appropriate curated pool with a minimum grade.
For new topics, add the content definition, a pool and a question builder.
The shared round and scoring logic does not need to change. Increase the service
worker cache version whenever app files change, so installed copies receive the
updated content together.
