# Reconciliation

**Route:** `/reconciliation`
**File:** `src/pages/Reconciliation.tsx`

The core workflow page. Performs a full bank reconciliation: compares book balance to bank statement balance, accounts for timing differences, and saves the result.

---

## Layout

```
┌────────────────────────────────────────────────────────┐
│ Account Reconciliation          [History] [Save Rec.]  │
├────────────────────────────────────────────────────────┤
│ ⚠ Status Banner: "Balanced – Ready to Submit"          │ ← shown once either balance field is filled
│   or "Unbalanced – Difference: $X.XX"                  │
├──────────────────────────────┬─────────────────────────┤
│ LEFT COLUMN (2/3 width)      │ RIGHT COLUMN (1/3)      │
│                              │                         │
│  Reconciliation Setup        │  Account Info           │
│  ├─ Account selector         │  ├─ Account #           │
│  └─ Statement date           │  ├─ Type                │
│                              │  ├─ Normal Balance      │
│  Balance Entry               │  ├─ Last Reconciled     │
│  ├─ Book Balance ($)         │  └─ Current Status      │
│  └─ Bank Balance ($)         │                         │
│                              │  Adjusted Balance       │
│  Deposits in Transit         │  Summary Panel          │
│  └─ Add/remove rows          │  ├─ Book Balance        │
│                              │  ├─ Bank Balance        │
│  Outstanding Checks          │  │  + Deposits          │
│  └─ Add/remove rows          │  │  - Checks            │
│                              │  └─ Adjusted Bank Bal.  │
│  Notes (textarea)            │                         │
│                              │  [Submit / Save] btn    │
└──────────────────────────────┴─────────────────────────┘
│ Reconciliation History Table (collapsible)              │
└────────────────────────────────────────────────────────┘
```

---

## Balance Formula

```
Adjusted Bank Balance = Bank Balance + Deposits in Transit − Outstanding Checks
Difference           = Book Balance − Adjusted Bank Balance
isBalanced           = |Difference| < $0.005
```

---

## Form Sections

### Reconciliation Setup
- **Account** — dropdown listing all accounts from the store (`number – name`)
- **Statement Date** — date picker, defaults to today

### Balance Entry
- **Book Balance** — balance per general ledger (required)
- **Bank Balance** — balance per bank statement (required)

### Deposits in Transit
Rows of: `Description | Date | Amount`
- Add Row button appends a new empty row
- Trash icon removes a row
- Running total shown as `+$X.XX` in emerald

### Outstanding Checks
Same row structure as Deposits in Transit.
- Running total shown as `-$X.XX` in red

### Notes
Optional free-text textarea for reconciliation comments.

---

## Right Panel: Adjusted Balance Summary

Real-time breakdown:
```
Book Balance:         $X,XXX.XX    ← blue highlighted box
Bank Balance:         $X,XXX.XX
  + Deposits:         +$X.XX
  − Checks:           -$X.XX
─────────────────────────────
Adjusted Bank Balance $X,XXX.XX   ← green if balanced, red if not
  Difference:         $X.XX
```

---

## Saving a Reconciliation

On **Save Reconciliation** / **Submit as Reconciled**:

1. Validates that account, book balance, and bank balance are all filled
2. Determines `status`: `'Reconciled'` if balanced, `'Discrepancy'` if not
3. Calls `addReconciliation(rec)` — appends to store
4. Calls `updateAccount(id, { status, lastReconciled })` — updates the account's status
5. Shows toast: success (balanced) or warning (discrepancy with dollar amount)
6. Resets form to empty state

---

## Reconciliation History Table

Shown when **History** button is toggled on (default: on).
Filtered to the **currently selected account** only.

Columns: Statement Date | Book Balance | Bank Balance | Difference | Status | Created

Empty state shows a `History` icon with "No reconciliation history for this account."

---

## State Used

```ts
const { accounts, reconciliations, addReconciliation, updateAccount } = useAppStore();
```
