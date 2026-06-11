# Accounts (Chart of Accounts)

**Route:** `/accounts`
**File:** `src/pages/Accounts.tsx`

Manages the full chart of accounts. Accounts are grouped by type, searchable, filterable, and fully editable.

---

## Layout

```
┌───────────────────────────────────────────────────────────┐
│ Chart of Accounts                [Export CSV] [+ Add Account]│
│ X accounts • Y reconciled • Z pending • W discrepancies   │
├───────────────────────────────────────────────────────────┤
│ [🔍 Search...]  [All][Asset][Liability][Equity][Revenue][Expense] │
├───────────────────────────────────────────────────────────┤
│ ASSET badge  •  N accounts  •  Total: $X,XXX.XX           │
│ ┌────────────────────────────────────────────────────────┐│
│ │ Acct # │ Name │ Normal Bal │ Balance │ Last Rec. │ Status│Action││
│ └────────────────────────────────────────────────────────┘│
│ (repeated for each account type group)                    │
└───────────────────────────────────────────────────────────┘
```

---

## Account Types

Accounts are grouped by type in this order:

| Type | Badge Color | Normal Balance |
|------|-------------|----------------|
| Asset | Blue | Debit |
| Liability | Purple | Credit |
| Equity | Emerald | Credit |
| Revenue | Cyan | Credit |
| Expense | Rose | Debit |

Each group shows a total balance for all accounts in that type.

---

## Table Columns

| Column | Notes |
|--------|-------|
| Account # | Monospace font, gray pill |
| Account Name | Bold |
| Normal Balance | Blue pill = Debit, Purple pill = Credit |
| Balance | Right-aligned, formatted with 2 decimal places |
| Last Reconciled | `MMM d, yyyy` — shows "Never" (faded) if null |
| Status | `<Badge>` — Reconciled / Pending / Discrepancy |
| Actions | Edit (pencil) and Delete (trash) icon buttons |

---

## Filtering & Search

- **Type filter** — pill buttons: All / Asset / Liability / Equity / Revenue / Expense
- **Search** — matches on account name (case-insensitive) or account number

Both filters apply simultaneously.

---

## Add / Edit Account Modal

Fields:
| Field | Required | Notes |
|-------|----------|-------|
| Account Number | ✅ | Monospace input, e.g. `1000` |
| Account Type | ✅ | Dropdown: Asset / Liability / Equity / Revenue / Expense |
| Account Name | ✅ | e.g. `Cash – Operating Account` |
| Normal Balance | — | Dropdown: Debit / Credit |
| Opening Balance | — | Dollar amount, defaults to 0 |

**Add:** Creates a new account with `status: 'Pending'` and `lastReconciled: null`.
**Edit:** Updates only the editable fields (number, name, type, normalBalance, balance).

---

## Delete Account

Clicking the trash icon opens a confirmation modal.
- **Cancel** — dismisses without action
- **Delete Account** — calls `deleteAccount(id)`, shows success toast

> ⚠ Deletion is permanent and removes all associated data.

---

## Export CSV

Downloads the full chart of accounts as `chart-of-accounts-YYYY-MM-DD.csv` via `generateAccountsCSV()`.

---

## State Used

```ts
const { accounts, addAccount, updateAccount, deleteAccount } = useAppStore();
```
