# JSON Swiss Army Knife 🔧

A powerful, privacy-first JSON multi-tool that runs entirely in your browser. No data ever leaves your machine.

🌐 **[Live Demo](https://vineeththomasalex.github.io/json-swiss-army-knife/)**

![JSON Swiss Army Knife](screenshot.png)

## Features

- **✨ Format & Minify** — Pretty-print or compress JSON with one click
- **✅ Validate** — Check JSON syntax with detailed error locations (line & column)
- **🔍 Diff** — Compare two JSON objects side by side and see exactly what changed
- **🔄 Convert** — Seamlessly convert between JSON, YAML, and CSV formats
- **🏗️ TypeScript Generator** — Automatically generate TypeScript interfaces from JSON data

## Tech Stack

- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/) 5.9
- [Vite](https://vite.dev/) 8
- [js-yaml](https://github.com/nodeca/js-yaml) for YAML conversion
- [Playwright](https://playwright.dev/) for end-to-end testing

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

## Build

```bash
npm run build
```

The production build is output to the `dist/` directory. Preview it locally with:

```bash
npm run preview
```

## Testing

```bash
# Run all end-to-end tests
npx playwright test

# Run tests with UI
npx playwright test --ui
```

## License

MIT
