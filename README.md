# SiteLedger — construction defect tracker

SiteLedger is a browser-based punch-list / snagging book for construction QA. Site managers, inspectors, and trade contractors log defects with photos and floor-plate pins, assign them, walk a status workflow, and print a handover punch list.

The demo ships with two jobs (Riverside Residences — Tower B, Harbor Medical Annex) and realistic seed snags. Everything lives in `localStorage` — no backend required.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS 4
- Zustand (persisted demo state)
- React Router
- Recharts
- Vitest

## Scripts

```sh
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Pick a persona on the login screen. **Reset** in the sidebar restores the seed register.

## What is in the book

- Role-aware views: contractors only see their trade plus assigned work
- Severity, trade, status, assignee, and overdue filters
- Floor-plate pins you can place by clicking the drawing
- Photo attach (stored as data URLs in the browser)
- Status workflow: open → assigned → in progress → ready for inspection → closed, with reopen
- Printable punch list (`Punch list` → Print / PDF)

## Deploy

This is a static SPA. Any static host works; `vercel.json` rewrites all routes to `index.html`.
