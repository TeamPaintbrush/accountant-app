# Dashboard

**Route:** `/`
**File:** `src/pages/Dashboard.tsx`

The main landing page. Gives an at-a-glance view of the entire reconciliation portfolio.

---

## Layout

```
┌─────────────────────────────────────────────────────────┐
│ Welcome back, [Name]!   [date] • [Company]   [Export CSV] [New Reconciliation →] │
├──────────┬──────────┬──────────┬──────────────────────────┤
│ Total    │Reconciled│  Pending │     Discrepancies        │
│ Accounts │          │  Review  │                          │
├──────────┴──────────┴──────────┴──────────────────────────┤
│  Shipment Statistics (Bar Chart)  │  Account Status (Donut)│
├───────────────────────────────────┴────────────────────────┤
│         Recent Reconciliations Table                        │
└─────────────────────────────────────────────────────────────┘
```

---

## Stat Cards

Four cards computed live from the Zustand store:

| Card | Value | Color |
|------|-------|-------|
| Total Accounts | `accounts.length` | Blue |
| Reconciled | accounts with `status === 'Reconciled'` | Emerald |
| Pending Review | accounts with `status === 'Pending'` | Amber |
| Discrepancies | accounts with `status === 'Discrepancy'` | Red |

Each card shows a trend arrow (hardcoded sample deltas) and a subtitle (e.g. completion rate %).

---

## Charts

### Reconciliation Bar Chart (`ReconciliationBarChart`)
- Jan–Dec monthly activity
- Source: `src/components/Charts/ReconciliationBarChart.tsx`
- Takes up 3/5 of the chart row on xl screens

### Account Status Donut (`AccountStatusDonut`)
- Breakdown by account type (Asset, Liability, Equity, Revenue, Expense)
- Source: `src/components/Charts/AccountStatusDonut.tsx`
- Takes up 2/5 of the chart row on xl screens

---

## Recent Reconciliations Table

Shows the **6 most recent** reconciliation records (`reconciliations.slice(0, 6)`).

Columns:

| Column | Notes |
|--------|-------|
| Account ID | Monospace pill badge |
| Account Name | — |
| Date | `MMM d, yyyy` format |
| Balance | Book balance, right-aligned |
| Difference | Emerald if 0 (balanced), red if positive, amber if negative |
| Status | `<Badge>` component — Reconciled / Pending / Discrepancy |
| Action | "View" or "Investigate" (navigates to `/reconciliation`) |

---

## Actions

- **Export CSV** — calls `generateReconciliationsCSV()` from the store, triggers download as `reconciliations-YYYY-MM-DD.csv`
- **New Reconciliation →** — navigates to `/reconciliation`
- **View All** — navigates to `/reconciliation`

---

## State Used

```ts
const { accounts, reconciliations, settings } = useAppStore();
```
