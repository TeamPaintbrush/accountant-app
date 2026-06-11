# Settings

**Route:** `/settings`
**File:** `src/pages/Settings.tsx`

Manages all app preferences. The Automatic Backup panel is the most prominent section, rendered as a full-width blue gradient card at the top.

---

## Layout

```
┌──────────────────────────────────────────────────────────┐
│ Settings                                                  │
│ Manage your account preferences and backup configuration  │
├──────────────────────────────────────────────────────────┤
│  🔵 AUTOMATIC BACKUP  (blue gradient card)               │
│  ├─ Status dot (pulsing green = Active)                  │
│  ├─ Enable toggle (pill switch)                          │
│  ├─ Backup Location: [Local] [Cloud]                     │
│  ├─ Backup Format: [JSON] [CSV] [PDF]                    │
│  ├─ Additional Triggers (3 toggle buttons)               │
│  ├─ Retention dropdown: 7/14/30/60/90 days              │
│  └─ [Download Backup] [Backup Now]                       │
├──────────────────────────────────────────────────────────┤
│  Backup History table (last 10 records)                  │
├──────────────────────────────────────────────────────────┤
│  General Settings  │  Notifications                      │
│  User Profile      │  Security                           │
└──────────────────────────────────────────────────────────┘
```

---

## Automatic Backup Panel

The primary feature. Blue gradient (`from-blue-600 to-blue-700`) with white text.

### Status Indicator
- Pulsing emerald dot = Active
- Gray dot = Disabled

### Enable Toggle
A pill-style switch that controls `settings.autoBackupEnabled`. When off, the scheduled backup is paused.

### Backup Location
| Option | Icon |
|--------|------|
| Local | `HardDrive` |
| Cloud | `Cloud` |

Stored in `settings.backupLocation`.

### Backup Format
| Option | Notes |
|--------|-------|
| JSON | Full structured data dump |
| CSV | Flat tabular export |
| PDF | (UI only — generates JSON in current impl) |

Stored in `settings.backupFormat`.

### Additional Triggers

| Trigger | Setting Key | Schedule |
|---------|-------------|----------|
| Before each reconciliation | `backupBeforeReconciliation` | On save |
| Weekly backup | `weeklyBackup` | Sundays |
| Monthly backup | `monthlyBackup` | 1st of each month |

Toggle buttons turn white when active.

### Retention Period
Dropdown: 7 / 14 / **30** (default) / 60 / 90 days. Stored in `settings.backupRetentionDays`.

### Action Buttons

| Button | Action |
|--------|--------|
| **Download Backup** | Serializes full store to JSON → triggers browser download as `reconcileiq-backup-YYYY-MM-DD-HHmm.json` |
| **Backup Now** | Calls `performBackup('Manual')` from `useAutoBackup` hook, shows spinner for 800ms |

---

## Backup History Table

Shows the **last 10** backup records from the store.

Columns: Timestamp | Trigger | Size | Location | Format | Status

**Trigger badge colors:**
| Trigger | Color |
|---------|-------|
| Scheduled | Blue |
| Manual | Gray |
| Weekly | Purple |
| Monthly | Cyan |

**Status:** CheckCircle (emerald) for Success, XCircle (red) for Failed.

---

## General Settings

| Field | Type | Options |
|-------|------|---------|
| Company Name | Text input | Free text |
| Fiscal Year Start | Dropdown | January – December |
| Currency | Dropdown | USD, EUR, GBP, CAD, AUD, JPY |
| Date Format | Dropdown | MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD |

All changes write directly to the store via `updateSettings()`.

---

## Notifications

| Setting | Description |
|---------|-------------|
| Email Alerts | Toggle — alerts for unreconciled accounts past due |
| Discrepancy Alerts | Toggle — immediate notification on discrepancy found |
| Session Timeout | Dropdown — 15 / 30 / 60 / 120 minutes |

---

## User Profile

Displays an avatar (initials extracted from `settings.userName`) with editable fields:
- Full Name
- Email Address
- Role — dropdown: Senior Accountant / Staff Accountant / Controller / CFO / Auditor / Bookkeeper

---

## Security

- Current Password (with show/hide toggle)
- New Password
- Confirm New Password
- **Update Password** button — shows success toast and clears fields

> Note: Password validation is UI-only in the current implementation. No actual auth backend is connected.

---

## Automatic Backup Hook

`src/hooks/useAutoBackup.ts` — called at the top of Settings and also mounted globally in `App.tsx`.

```ts
const msUntil1159PM = () => {
  const now = new Date();
  const target = set(now, { hours: 23, minutes: 59, seconds: 0 });
  if (target <= now) target.setDate(target.getDate() + 1); // push to tomorrow
  return target.getTime() - now.getTime();
};
```

On trigger: appends a `BackupRecord` to the store and shows a toast `"Backup completed at 11:59 PM"`.

---

## State Used

```ts
const { settings, updateSettings, backups, addBackup } = useAppStore();
const { performBackup } = useAutoBackup();
```
