# Multi-Business Account Scenarios

This guide walks through real-world scenarios for creating and managing multiple business accounts inside ReconcileIQ. Each business is fully isolated — its own chart of accounts, reconciliation history, and reports.

---

## How to Add a New Business (Every Scenario)

1. Open the **left sidebar**
2. Click the **business switcher** at the top (shows your current business name)
3. Click **"+ Add New Business"**
4. Fill in the modal:
   - **Business Name** (required)
   - **Industry** (optional)
   - **Fiscal Year Start** (e.g. January, April, July)
   - **Currency** (USD, EUR, GBP, CAD, etc.)
   - **Date Format** (MM/DD/YYYY or DD/MM/YYYY)
5. Click **Save Business**
6. The new business is immediately set as active — all pages now show its isolated data

---

## Scenario 1 — Solo Accountant, Two Clients

**Situation:** You are an independent accountant managing books for two separate small businesses: a bakery and a landscaping company.

**Steps:**

1. ReconcileIQ opens with your default business already set — rename it to **"Sweet Crumbs Bakery LLC"** in Settings if needed.
2. Open the sidebar → click the business switcher → **"+ Add New Business"**
3. Enter:
   - Name: `Green Edge Landscaping Co.`
   - Industry: `Services`
   - Fiscal Year Start: `January`
   - Currency: `USD`
4. Click **Save Business** — you are now working inside Green Edge Landscaping Co.
5. Go to **Chart of Accounts** → add accounts for the landscaping business (e.g. Equipment, Payroll, Revenue)
6. Go to **Reconciliation** → run reconciliations against those accounts
7. When you need to switch back to the bakery: open the sidebar → click **Sweet Crumbs Bakery LLC** → all data instantly switches

**Result:** Each client's accounts, reconciliations, and reports are completely separate. Nothing crosses over.

---

## Scenario 2 — Accounting Firm, Multiple Entity Group

**Situation:** Your firm handles a parent company and two subsidiaries — all under the same ownership group but legally separate entities that must be reconciled independently.

**Steps:**

1. Open the sidebar → **"+ Add New Business"**
2. Add the parent:
   - Name: `Meridian Holdings Corp`
   - Industry: `Finance`
   - Fiscal Year Start: `October` (fiscal year Oct–Sep)
   - Currency: `USD`
3. Add subsidiary one:
   - Name: `Meridian Retail LLC`
   - Industry: `Retail`
   - Fiscal Year Start: `October`
4. Add subsidiary two:
   - Name: `Meridian Logistics Inc`
   - Industry: `Manufacturing`
   - Fiscal Year Start: `October`
5. For each entity: switch to it via the sidebar, set up its own Chart of Accounts, then run reconciliations independently
6. Generate **Reports** per entity — each report is scoped only to that entity's reconciliation data

**Result:** Three fully isolated entities inside one app. The firm can reconcile and report on each one without data mixing.

---

## Scenario 3 — Seasonal or Project-Based Business

**Situation:** You run a business that operates under a different entity each tax year (e.g. a production company that creates a new LLC per film project).

**Steps:**

1. Open the sidebar → **"+ Add New Business"**
2. Add the first project entity:
   - Name: `Northlight Films – Project Alpha LLC`
   - Industry: `Entertainment`
   - Fiscal Year Start: `March`
   - Currency: `USD`
3. Set up accounts and reconcile through the project's run
4. When the next project starts: **"+ Add New Business"**
   - Name: `Northlight Films – Project Beta LLC`
5. Project Alpha's history stays intact — switch back any time to view or download its reports

**Result:** Historical data for closed projects is preserved and accessible. You never have to delete or overwrite past work.

---

## Scenario 4 — Multi-Currency International Operations

**Situation:** A business operates separate legal entities in the US and the UK, each reconciling in their own currency.

**Steps:**

1. Open the sidebar → **"+ Add New Business"**
2. US entity:
   - Name: `Apex Solutions Inc`
   - Currency: `USD`
   - Date Format: `MM/DD/YYYY`
3. Add UK entity:
   - Name: `Apex Solutions Ltd`
   - Currency: `GBP`
   - Date Format: `DD/MM/YYYY`
4. Set up each entity's chart of accounts separately
5. Reconciliation and reports for each entity display in their respective currency and date format settings

**Result:** Each entity respects its own currency and formatting — no manual conversion or confusion between the two.

---

## Switching Between Businesses

- Open the **sidebar** at any time
- The business switcher shows all your businesses in a scrollable list
- The **active business** has a checkmark next to it
- Click any other business to switch instantly — the entire app (Dashboard, Accounts, Reconciliation, Reports) reloads with that business's data
- The active business name appears in the **header** under every page title so you always know which entity you're working in

---

## Deleting a Business

> ⚠️ This is permanent. All accounts, reconciliations, and reports for that business are removed.

1. Open the sidebar → hover over the business you want to delete
2. A **trash icon** appears on the right
3. Click it → a confirmation modal appears with a warning about cascade deletion
4. Confirm → the business and all its data are removed
5. ReconcileIQ automatically switches you to the next available business

---

## Key Rules

| Rule | Detail |
|---|---|
| Minimum businesses | 1 (cannot delete your last business) |
| Maximum businesses | Unlimited |
| Data isolation | Accounts, reconciliations, reports are all scoped per business |
| Persistence | All businesses and their data are saved to localStorage automatically |
| Currency/date format | Set per business, displayed throughout that business's views |
