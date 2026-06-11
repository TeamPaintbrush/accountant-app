import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Settings,
  User,
  Rocket,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useToast } from '../../hooks/useToast';
import { format } from 'date-fns';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your reconciliation activity' },
  '/accounts': { title: 'Chart of Accounts', subtitle: 'Manage your account structure' },
  '/journal': { title: 'Journal Entries', subtitle: 'Post and manage double-entry transactions' },
  '/ledger': { title: 'General Ledger', subtitle: 'Per-account transaction history and running balance' },
  '/reconciliation': { title: 'Reconciliation', subtitle: 'Reconcile your accounts' },
  '/trial-balance': { title: 'Trial Balance', subtitle: 'Verify debits equal credits across all accounts' },
  '/financials': { title: 'Financial Statements', subtitle: 'Balance Sheet, P&L, and Cash Flow' },
  '/budgets': { title: 'Budget vs Actual', subtitle: 'Compare budgeted amounts to actual spending' },
  '/reports': { title: 'Reports', subtitle: 'Generate and download financial reports' },
  '/aging': { title: 'AR/AP Aging', subtitle: 'Accounts receivable and payable aging analysis' },
  '/fixed-assets': { title: 'Fixed Assets', subtitle: 'Asset register and depreciation schedules' },
  '/working-papers': { title: 'Working Papers', subtitle: 'Engagement workpapers and section management' },
  '/templates': { title: 'Templates', subtitle: 'Pre-built reconciliation templates' },
  '/users': { title: 'User Management', subtitle: 'Manage team members and access roles' },
  '/audit-log': { title: 'Audit Trail', subtitle: 'Immutable log of all system actions' },
  '/settings': { title: 'Settings', subtitle: 'Configure your preferences' },
};

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings, updateSettings, accounts, reconciliations, businesses, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const activeBusiness = businesses.find((b) => b.id === activeBusinessId);
  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const bizRecs = reconciliations.filter((r) => !r.businessId || r.businessId === activeBusinessId);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications] = useState(3);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const pageInfo = pageTitles[location.pathname] || { title: 'ReconcileIQ', subtitle: '' };
  const isDark = settings.theme === 'dark';

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark';
    updateSettings({ theme: newTheme });
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  // Search: filter accounts where name or number matches query (min 2 chars)
  const searchResults =
    searchQuery.length >= 2
      ? bizAccounts
          .filter(
            (a) =>
              a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              a.number.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
      : [];

  // Recent reconciliations for notification panel (top 3)
  const recentRecs = bizRecs.slice(0, 3);

  // Close notifications panel on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showNotifications]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchQuery('');
      }
    };
    if (searchResults.length > 0) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [searchResults.length]);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-6 py-3.5">
      <div className="flex items-center justify-between gap-4">
        {/* Page Title */}
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 truncate">{pageInfo.title}</h1>
          <p className="text-xs text-gray-500 hidden sm:block">
            {activeBusiness ? (
              <span>
                <span className="font-medium text-blue-600">{activeBusiness.name}</span>
                {pageInfo.subtitle ? ` · ${pageInfo.subtitle}` : ''}
              </span>
            ) : (
              pageInfo.subtitle
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Search */}
          <div className="relative hidden md:block" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search accounts, reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-56 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
                {searchResults.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => {
                      navigate('/accounts');
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-mono text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded flex-shrink-0">
                      {account.number}
                    </span>
                    <span className="text-sm text-gray-800 truncate">{account.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {notifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">Notifications</p>
                </div>
                {recentRecs.map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      navigate('/reconciliation');
                      setShowNotifications(false);
                    }}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                  >
                    <span
                      className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                        rec.status === 'Discrepancy'
                          ? 'bg-red-500'
                          : rec.status === 'Reconciled'
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">
                        {rec.status === 'Discrepancy'
                          ? `Discrepancy found in ${rec.accountName}`
                          : `${rec.accountName} reconciled`}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {format(new Date(rec.statementDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
            <span className="font-medium">{format(new Date(), 'EEE, MMM d, yyyy')}</span>
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors"
              aria-label="User menu"
            >
              <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">
                  {settings.userName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </span>
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block">
                {settings.userName.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">{settings.userName}</p>
                  <p className="text-xs text-gray-500">{settings.userEmail}</p>
                  <p className="text-xs text-blue-600 font-medium mt-0.5">{settings.userRole}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                >
                  <User className="w-4 h-4" /> My Profile
                </button>
                <button
                  type="button"
                  onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                >
                  <Settings className="w-4 h-4" /> Settings
                </button>
                <button
                  type="button"
                  onClick={() => { navigate('/'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Rocket className="w-4 h-4" /> Landing Page
                </button>
                <div className="border-t border-gray-100 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      toast.info('Sign Out', 'No active session to sign out of in demo mode.');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
