# ReconcileIQ — Documentation

Account reconciliation desktop web app built with React 19 + TypeScript.

**Dev server:** `npm run dev` → [http://localhost:4174](http://localhost:4174)
**AI proxy:** `npm run proxy`
**Build:** `npm run build`

---

## Pages

| Page | Route | File |
|------|-------|------|
| [Dashboard](pages/Dashboard.md) | `/` | `src/pages/Dashboard.tsx` |
| [Reconciliation](pages/Reconciliation.md) | `/reconciliation` | `src/pages/Reconciliation.tsx` |
| [Templates](pages/Templates.md) | `/templates` | `src/pages/Templates.tsx` |
| [Reports](pages/Reports.md) | `/reports` | `src/pages/Reports.tsx` |
| [Accounts](pages/Accounts.md) | `/accounts` | `src/pages/Accounts.tsx` |
| [Settings](pages/Settings.md) | `/settings` | `src/pages/Settings.tsx` |

---

## Tech Stack

| Layer | Library | Version |
|-------|---------|---------|
| UI Framework | React | 19 |
| Language | TypeScript | 5.7 |
| Build Tool | Vite | 6 (port 4174) |
| Styling | Tailwind CSS | 3.4 |
| Charts | Recharts | 2.13 |
| Routing | React Router | 6.28 |
| State | Zustand | 5 |
| Date Utilities | date-fns | 4.1 |
| Icons | lucide-react | 0.468 |

---

## Project Structure

```
src/
├── pages/           # One file per route (6 pages)
├── components/
│   ├── Layout/      # Sidebar, Header
│   ├── UI/          # StatCard, Badge, Modal, Toast
│   └── Charts/      # ReconciliationBarChart, AccountStatusDonut
├── store/
│   └── useAppStore.ts   # Zustand store + localStorage persistence
├── hooks/
│   ├── useAutoBackup.ts # 11:59 PM scheduled backup
│   └── useToast.ts      # Toast notification helper
└── types/
    └── index.ts         # All TypeScript interfaces
```

---

## Data Persistence

All app data is stored in **localStorage** via Zustand's persist middleware. No backend required. The automatic backup system serializes the full store to JSON and saves it as a downloadable file.

---

## Document AI Setup

The Documents page now calls a local proxy instead of sending an OpenAI API key to the browser.

1. Copy `.env.example` to `.env.local`
2. Set `OPENAI_API_KEY`
3. Start the proxy with `npm run proxy`
4. Start the app with `npm run dev`

The current integration sends text excerpts for text-based uploads and smaller image files. PDFs, spreadsheets, and word-processing files are currently sent as metadata only.

---

## Automatic Backup

Configured in `src/hooks/useAutoBackup.ts`. Calculates milliseconds until 11:59 PM and schedules a `setTimeout`. On trigger it:

1. Serializes all store data to JSON
2. Creates a `Blob` and triggers a download
3. Saves a record to backup history in the store
4. Shows a toast notification

Additional triggers available: before each reconciliation, weekly (Sundays), monthly (1st of month).
