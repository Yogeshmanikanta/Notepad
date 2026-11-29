# NytLabs Ledger

A notepad-style daily bills and expense tracker, built as a local-first PWA for personal use on mobile. No backend, no login — your data stays on your device.

## Features

- **Notepad-style entries** — ruled-paper list, grouped by date with sticky headers
- **Quick entry** — fast bottom bar with expression support (e.g., `120+45*2`)
- **Autocomplete** — learns from your history, pre-fills amount and category
- **Calculator** — built-in calculator, use the result directly
- **Budget tracking** — monthly budget progress bar with alerts at 80% and 100%
- **Recurring bills** — auto-added with due-date tracking
- **Export** — PDF, Excel, CSV with date range and category filters
- **Insights** — category donut, daily bar chart, month comparison
- **Offline-first** — installable PWA, works without internet
- **Dark mode** — light, dark, or system preference

## Tech Stack

- React 18 + Vite + TypeScript
- Tailwind CSS v4
- Zustand (state management)
- Dexie.js (IndexedDB)
- jsPDF + jspdf-autotable (PDF export)
- SheetJS/xlsx (Excel export)
- vite-plugin-pwa (PWA + offline)
- Lucide React (icons)

## Getting Started

```bash
npm install
npm run dev
```

## Build & Preview

```bash
npm run build
npm run preview
```

## Tests

```bash
npm run test
```

## Deploy to Vercel

1. Push to a Git repository
2. Import the project on [Vercel](https://vercel.com)
3. Build command: `npm run build`
4. Output directory: `dist`
5. Framework preset: Vite

Or deploy with the Vercel CLI:

```bash
npx vercel --prod
```

## Install on Your Phone

### Android
1. Open the deployed URL in Chrome
2. Tap the browser menu (three dots)
3. Tap "Add to Home screen" or "Install app"

### iOS
1. Open the deployed URL in Safari
2. Tap the Share button
3. Tap "Add to Home Screen"

## License

Private — made by NytLabs.
