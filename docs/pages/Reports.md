# Reports

**Route:** `/reports`
**File:** `src/pages/Reports.tsx`

Generate and download financial reconciliation reports. Reports are generated from live reconciliation data filtered by date range and account.

---

## Layout

```
┌──────────────────────────────────────────────────────┐
│ Reports                                               │
│ Generate and download financial reconciliation reports│
├──────────────────────────────────────────────────────┤
│  Generate New Report panel                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐             │
│  │ Report   │ │ Report   │ │ Report   │  (6 types)  │
│  │ Type     │ │ Type     │ │ Type     │             │
│  └──────────┘ └──────────┘ └──────────┘             │
│  [Date From] [Date To] [Account Filter]              │
│  [▶ Generate Report]  Selected: [report name]        │
├──────────────────────────────────────────────────────┤
│  Recent Reports table                                 │
└──────────────────────────────────────────────────────┘
```

---

## Report Types

| # | Name | Category | Icon Color |
|---|------|----------|------------|
| 1 | Reconciliation Summary Report | Summary | Blue |
| 2 | Outstanding Items Report | Detail | Amber |
| 3 | Discrepancy Analysis Report | Analysis | Red |
| 4 | Month-End Close Report | Compliance | Emerald |
| 5 | Audit Trail Report | Audit | Purple |
| 6 | Account Balance Report | Balance | Indigo |

Click a report type card to select it (highlighted with blue ring). Click again to deselect.

---

## Report Filters

| Field | Default |
|-------|---------|
| Date From | `2026-01-01` |
| Date To | Today (`yyyy-MM-dd`) |
| Account | `All Accounts` (or specific account from chart of accounts) |

---

## Generating a Report

1. Select a report type (required — button is disabled if none selected)
2. Set date range and account filter
3. Click **Generate Report**
4. A new `Report` record is added to the store with status `'Ready'`
5. Toast: `"[Report Name] is ready to download"`

Report record shape:
```ts
{
  id: `rpt-${Date.now()}`,
  name: `${reportType.name} – MMM d, yyyy`,
  type: reportType.name,
  generatedDate: 'yyyy-MM-dd',
  account: selectedAccount,
  period: 'MMM yyyy – MMM yyyy',
  status: 'Ready'
}
```

---

## Recent Reports Table

Columns: Report Name | Generated | Account | Period | Status | Download

- **Download CSV** — filters `reconciliations` by the active date range and account, generates CSV via `generateReconciliationsCSV()`, downloads as `[report-type]-[date].csv`
- Status badge uses the `<Badge>` component

Empty state shows a `FileText` icon with instructions.

---

## State Used

```ts
const { accounts, reconciliations, reports, addReport } = useAppStore();
```
