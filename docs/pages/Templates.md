# Templates

**Route:** `/templates`
**File:** `src/pages/Templates.tsx`

A gallery of pre-built reconciliation templates. Users can browse, filter, search, and apply a template to start a reconciliation.

---

## Layout

```
┌──────────────────────────────────────────────────────────┐
│ Reconciliation Templates         [+ Create Custom Template]│
├──────────────────────────────────────────────────────────┤
│ [Search...]    [All] [Bank] [Credit] [Payables] [Receivables] │
├──────────────────────────────────────────────────────────┤
│ ★ Featured Templates                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ Template │  │ Template │  │ Template │               │
│  │  Card    │  │  Card    │  │  Card    │               │
│  └──────────┘  └──────────┘  └──────────┘               │
├──────────────────────────────────────────────────────────┤
│ All Templates                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ ...      │  │ ...      │  │ ...      │               │
└──────────────────────────────────────────────────────────┘
```

---

## Built-in Templates

| # | Name | Category | Featured | Usage Count |
|---|------|----------|----------|-------------|
| 1 | Bank Account Reconciliation | Bank | ✅ | 248 |
| 2 | Credit Card Reconciliation | Credit | ✅ | 185 |
| 3 | Accounts Payable Reconciliation | Payables | — | 142 |
| 4 | Accounts Receivable Reconciliation | Receivables | — | 119 |
| 5 | Petty Cash Reconciliation | Bank | — | 87 |
| 6 | Investment Account Reconciliation | Bank | — | 63 |
| 7 | Intercompany Reconciliation | Payables | — | 44 |
| 8 | Month-End Close Reconciliation | Bank | ✅ | 201 |

---

## Template Card

Each card displays:
- Colored icon (category-specific)
- ★ star if featured
- Category badge (color-coded: blue=Bank, purple=Credit, amber=Payables, emerald=Receivables)
- Name + description
- **Includes fields** — chip tags showing what fields are in the template
- Usage count
- **Use Template →** button

---

## Filtering

- **Category filter** — pill buttons: All / Bank / Credit / Payables / Receivables
- **Search** — filters by template name or description (case-insensitive)
- Featured and regular templates are separated into two sections
- Empty state shown if no matches

---

## Category Color Coding

| Category | Badge Color |
|----------|-------------|
| Bank | Blue |
| Credit | Purple |
| Payables | Amber |
| Receivables | Emerald |

---

## "Use Template" Action

Clicking **Use Template** fires a toast: `"Starting reconciliation with '[Template Name]'"`.

> Custom template builder is planned — currently shows a "Coming Soon" toast.

---

## No Store State Required

Templates are static data defined in the file (`const templates: TemplateData[]`). No Zustand store reads are needed for this page beyond the toast hook.
