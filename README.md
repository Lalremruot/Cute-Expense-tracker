# Bubu Bank

A cute baby-pink expense tracker web app. Set your monthly salary or budget in INR, log expenses, and see how much is left in your Bubu bank. All data stays in your browser (`localStorage`) — no backend required.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to any static host (Netlify, GitHub Pages, etc.).

## Features

- Monthly budget per calendar month
- Add, edit, and delete expenses with categories
- Remaining balance, spending progress bar, and category breakdown
- Month navigation (previous / next)
- Data persists across refresh via `localStorage` key `expense-tracker-v1`
- **Bubu Guide** tab: chat with Google Gemini using your real budget and expense data

## Bubu AI (Google AI Studio)

1. Create an API key at [Google AI Studio](https://aistudio.google.com/apikey).
2. Open the **Guide** tab → **API key** and paste the key (saved in `localStorage` on this device only).

Optional: copy `.env.example` to `.env.local` and set `VITE_GEMINI_API_KEY=` (rebuild required). Keys in `VITE_*` env vars are visible in the built app — prefer in-app storage for personal use.

The mascot coach reads the **selected month**’s budget, categories, and recent expenses. It does not send data to your own server; requests go directly from the browser to Google’s API.

**Which API?** One [Google AI Studio](https://aistudio.google.com/apikey) key → **Gemini API** (`generativelanguage.googleapis.com`). You only change the **model name**, not the key. If a model returns 503 (busy), the app auto-tries others (`gemini-3.5-flash-lite`, `gemini-2.5-flash-lite`, …). Override with `VITE_GEMINI_MODEL=gemini-3.5-flash-lite` in `.env` and restart dev.

## Manual test checklist

1. On first visit, set budget (e.g. ₹50,000) or choose **Skip for now**.
2. Add at least three expenses in different categories; confirm **Money left**, spent, and progress bar update.
3. Refresh the page; confirm data is still there.
4. Edit an expense amount; confirm remaining updates.
5. Delete an expense with confirmation.
6. Spend over budget; confirm remaining shows in warning style and progress caps at 100%.
7. Switch to another month, set a different budget, add an expense; confirm months are separate.
8. Try submitting an expense with an empty title or zero amount; confirm validation messages.
9. **Guide** tab: save API key, ask “How am I doing?” and confirm a reply references your budget/expenses.

## Tech stack

- React 19 + TypeScript + Vite
- Plain CSS (baby pink theme, Baloo 2 font)