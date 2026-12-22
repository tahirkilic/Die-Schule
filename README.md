# die schule

An offline-capable, German-language school practice web app. Grade 2 includes number sense to 100, crossing ten, seven calculation strategies, alphabet practice, word sorting, a 266-entry dictionary, two practice papers and daily review. The original game is
**Wort-Abenteuer**, a grammar and vocabulary game for grades 2–4 using exclusively the 28 learning words from the Auslautverhärtung worksheet. Its word-class questions cover nouns and adjectives because the worksheet contains no verbs.

## Run locally

There are no runtime dependencies. Use Python 3 to serve the source files over HTTP (localhost supports service workers):

```sh
npm start
```

Open http://localhost:8000. Wait for the offline-ready message before disconnecting.
On iPhone, the page can be added to the Home Screen from Safari's Share menu.
The device stores grade, best scores, topic totals, achievements, last daily completion and up to 40 missed prompts for review. No typed answers are saved;
there is no account, tracking, or network API.

## Test

```sh
npm test
```

The tests cover question generation for each grade and topic, mixed rounds,
content consistency, equivalent answers, scoring, streaks, review, offline caching, and the production build.

The mobile smoke test runs when Google Chrome is installed at /usr/bin/google-chrome (including the Ubuntu CI runner).

## Continuous deployment

GitHub Actions runs tests and builds the app on pushes and pull requests. A
successful push to `main` automatically deploys the static artifact to GitHub
Pages. Pull requests and other branches are tested but never published. The
workflow can also be started manually from the Actions tab.

One-time setup: in the repository's **Settings → Pages**, choose **GitHub
Actions** as the publishing source. No deployment secrets or personal access
tokens are necessary. Check the [Actions runs](https://github.com/tahirkilic/Die-Schule/actions)
for build/deployment status. After the first successful deployment, the default
project site is [https://tahirkilic.github.io/Die-Schule/](https://tahirkilic.github.io/Die-Schule/).

To build and test the exact files deployed to Pages locally:

```sh
npm run build
python3 -m http.server 8000 --directory dist
```

The build produces a clean `dist/` containing only public application files and
automatically generates a content-hashed service worker cache and precache list.
This ensures changes to the application or learning content produce a fresh
offline version without editing the cache name for every commit.

The installed app checks for updates on launch, reconnection, foreground return
and every five minutes while visible and online. Each open app window reloads
automatically when the new worker takes control after a successful download.
Saved progress stays on the device. An unfinished round can restart. While
offline the last installed release remains available. Pages opened before this
feature shipped may need to be reopened once after the new worker installs.

## Structure

- `src/lessons.de.js` and `src/dictionary.de.js`: German exercise templates, test plans and dictionary entries
- `src/practice.js`: practice selection, scoring and local review logic
- `src/school.js` and `src/school.css`: grade 2 navigation and views
- `src/content.de.js`: curated German word data, topic definitions and UI text
- `src/game.js`: pure round selection, answer validation, and game state
- `src/app.js`: DOM rendering, local preferences and best scores
- `src/styles.css`: responsive, touch-friendly layouts
- `src/updates.js`: update checks and automatic reload
- `sw.js`: offline service worker and development cache
- `scripts/build.mjs`: dependency-free production build
- `.github/workflows/deploy.yml`: tests, build, and GitHub Pages deployment

For Wort-Abenteuer only, the active worksheet vocabulary is defined in one list in `src/content.de.js`. All topic pools are derived from that list. Grade levels change question formats rather than introducing additional vocabulary. For new topics, add the content definition, a pool and a question builder.
The shared round and scoring logic does not need to change. The production build versions the offline cache automatically.
