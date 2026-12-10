<div align="center">
  <a href="https://github.com/Arekahh/chess-coach-AI">
    <img width="120" height="120" src="https://github.com/Arekahh/chess-coach-AI/blob/main/public/android-chrome-192x192.png" alt="Logo">
  </a>

<h3 align="center">Oracle Chess</h3>
  <p align="center">
    AI Chess Coach
    <br />
    <a href="https://github.com/Arekahh/chess-coach-AI" target="_blank" rel="noopener noreferrer"><strong>chess-coach-AI</strong></a>
  </p>
</div>
<br />

**Oracle Chess** is an open-source chess website to play, view, analyze and review your chess games — now with a spoken **AI Coach** powered by Google Gemini.

## Mission

Oracle Chess aims to offer all the chess related features it can, while being free and open-source. It is designed to be easy to use, fast, and reliable.

## Features

- Load and review games from [chess.com](https://chess.com) and [lichess.org](https://lichess.org)
- Analysis board with live engine evaluation, custom arrows, evaluation graph, ...
- Moves classification (Brilliant, Great, Good, Mistake, Blunder, ...)
- Chess960 and Puzzles support
- Play against Stockfish at any elo
- Store your games in your browser database
- **AI Coach** : after engine analysis, get a spoken summary, a general critique, and a move-by-move spoken review with recommendations, powered by [Google Gemini](https://ai.google.dev/).

## Stack

Built with [Next.js](https://nextjs.org/docs), [React](https://react.dev/learn/describing-the-ui), [Material UI](https://mui.com/material-ui/getting-started/overview/), and [TypeScript](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html).

## Getting started

> [!IMPORTANT]
> At least [Node.js](https://nodejs.org) 22.11 is required.

### 1. Install the dependencies

```bash
npm i
```

### 2. Set up the Gemini API key

The AI Coach uses the Google Gemini API. Get a free key at [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey), then create a `.env.local` file at the project root:

```bash
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in the browser to see the app running. The app will automatically refresh on any source file change.

## Using the AI Coach

1. Load a game from chess.com or lichess.
2. Click **Analyze** and wait for the Stockfish engine to finish.
3. Open the **Coach** tab.
4. Click **Review my game** — Oracle Chess will generate a spoken summary, a general critique, and a move-by-move review with recommendations.
5. Use the speaker buttons to hear the review (Web Speech API).

> Note: the engine analysis runs in your browser. Reduce the engine depth in the Engine Settings if you want it to use less RAM/CPU.

## Lint

Run it with :

```bash
npm run lint
```

## Deploy

Deploy to Vercel and set the `GEMINI_API_KEY` environment variable in the Vercel dashboard. The local `.env.local` file is ignored by git and will not be uploaded.

## License

Oracle Chess is licensed under the GNU Affero General Public License 3. See [copying](COPYING.md) for details.
