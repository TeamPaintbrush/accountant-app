import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  BarChart3,
  FileText,
  Shield,
  Zap,
  Users,
  ArrowRight,
  BookOpen,
  TrendingUp,
  Clock,
} from 'lucide-react';

const features = [
  {
    icon: CheckCircle,
    title: 'Account Reconciliation',
    description:
      'Reconcile any account in minutes. Flag discrepancies instantly, track status across periods, and close books with confidence.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Dashboards',
    description:
      'Live overview of reconciliation progress, account health, and pending items — all in one place, always up to date.',
  },
  {
    icon: FileText,
    title: 'Journal Entries & Ledger',
    description:
      'Post double-entry transactions, review the general ledger, and trace every dollar from entry to financial statement.',
  },
  {
    icon: TrendingUp,
    title: 'Financial Statements',
    description:
      'Auto-generated Balance Sheet, P&L, and Cash Flow reports. Export to PDF or Excel with a single click.',
  },
  {
    icon: Shield,
    title: 'Immutable Audit Trail',
    description:
      'Every action is logged and timestamped. Meet compliance requirements and give auditors the transparency they need.',
  },
  {
    icon: Users,
    title: 'Multi-User & Multi-Entity',
    description:
      'Manage multiple businesses under one login. Assign roles — Admin, Preparer, Reviewer, Client — with full access control.',
  },
];

const stats = [
  { value: '10×', label: 'Faster close cycle' },
  { value: '99.9%', label: 'Reconciliation accuracy' },
  { value: '100%', label: 'Audit-ready at all times' },
  { value: '5 min', label: 'Average setup time' },
];

const steps = [
  {
    num: '01',
    icon: BookOpen,
    title: 'Connect your accounts',
    body: 'Import your chart of accounts and opening balances. Supports any standard accounting structure.',
  },
  {
    num: '02',
    icon: Zap,
    title: 'Reconcile in seconds',
    body: 'Match transactions, flag variances, and mark accounts reconciled — all from one streamlined workflow.',
  },
  {
    num: '03',
    icon: Clock,
    title: 'Close with confidence',
    body: 'Generate audited financials, lock periods, and share reports with stakeholders instantly.',
  },
];

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight">ReconcileIQ</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/contact')}
              className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Contact
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
            >
              Get a Demo
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white">
        {/* grid overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* glow blobs */}
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[10%] w-[400px] h-[400px] bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-32 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-medium text-blue-200 mb-6">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Built for accounting teams who hate messy spreadsheets
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] max-w-4xl mx-auto">
            Reconcile accounts{' '}
            <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              10× faster
            </span>
            <br />
            — close books with{' '}
            <span className="bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
              zero stress
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-blue-100/80 max-w-2xl mx-auto leading-relaxed">
            ReconcileIQ is the all-in-one accounting platform that replaces disconnected spreadsheets
            with automated reconciliation, live dashboards, and audit-ready financials.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="group inline-flex items-center gap-2 bg-white text-blue-700 font-bold text-base px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors shadow-lg shadow-blue-900/30"
            >
              Get a Demo — It's Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold text-base px-8 py-4 rounded-xl hover:bg-white/10 transition-colors"
            >
              Talk to Ross
            </button>
          </div>

          <p className="mt-4 text-xs text-blue-300/60">
            No credit card required · Set up in 5 minutes · Cancel any time
          </p>

          {/* App preview card */}
          <div className="mt-16 relative max-w-4xl mx-auto">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-1 shadow-2xl shadow-blue-900/40">
              <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl p-6">
                {/* fake top bar */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-400/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                  <div className="w-3 h-3 rounded-full bg-green-400/60" />
                  <div className="ml-4 flex-1 bg-white/5 rounded h-5" />
                </div>
                {/* fake dashboard rows */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {['Total Accounts', 'Reconciled', 'Pending', 'Discrepancies'].map((label, i) => (
                    <div key={label} className="bg-white/5 rounded-lg p-3">
                      <div className="text-xs text-white/40 mb-1">{label}</div>
                      <div
                        className={`text-xl font-bold ${
                          i === 0 ? 'text-blue-300' : i === 1 ? 'text-emerald-300' : i === 2 ? 'text-amber-300' : 'text-red-300'
                        }`}
                      >
                        {['15', '11', '3', '1'][i]}
                      </div>
                    </div>
                  ))}
                </div>
                {/* fake table */}
                <div className="space-y-2">
                  {[
                    { name: 'Cash — Operating', status: 'Reconciled', pct: 100 },
                    { name: 'Accounts Receivable', status: 'Reconciled', pct: 100 },
                    { name: 'Credit Card — Chase', status: 'Pending', pct: 60 },
                    { name: 'Loan Payable', status: 'Discrepancy', pct: 40 },
                  ].map((row) => (
                    <div key={row.name} className="flex items-center gap-3 bg-white/5 rounded-lg px-3 py-2">
                      <div className="flex-1 text-sm text-white/70">{row.name}</div>
                      <div className="w-24 bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            row.status === 'Reconciled'
                              ? 'bg-emerald-400'
                              : row.status === 'Pending'
                              ? 'bg-amber-400'
                              : 'bg-red-400'
                          }`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          row.status === 'Reconciled'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : row.status === 'Pending'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="bg-blue-600 text-white py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {stats.map(({ value, label }) => (
              <div key={label}>
                <p className="text-4xl font-extrabold tracking-tight">{value}</p>
                <p className="mt-1 text-blue-100 text-sm font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">
              Everything you need
            </p>
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              A complete accounting platform
            </h2>
            <p className="mt-4 text-gray-500 text-lg max-w-xl mx-auto">
              From daily transactions to year-end close — ReconcileIQ handles every layer of your
              accounting workflow.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-white rounded-2xl border border-gray-100 p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="w-11 h-11 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">
              How it works
            </p>
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              From setup to close in three steps
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map(({ num, icon: Icon, title, body }) => (
              <div key={num} className="relative text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-2xl mb-5 mx-auto">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="block text-xs font-bold text-blue-300 tracking-widest mb-2">{num}</span>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section className="py-24 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6">
            Ready to close the books{' '}
            <span className="bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              faster?
            </span>
          </h2>
          <p className="text-blue-100/70 text-lg mb-10 max-w-xl mx-auto">
            See ReconcileIQ live in the dashboard or talk to Ross directly to get set up for your
            team.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="group inline-flex items-center gap-2 bg-white text-blue-700 font-bold text-base px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors shadow-lg shadow-blue-900/30"
            >
              Get a Demo
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold text-base px-8 py-4 rounded-xl hover:bg-white/10 transition-colors"
            >
              Get Help Now
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-white py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/40">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-white/70">ReconcileIQ</span>
          </div>
          <p>© {new Date().getFullYear()} ReconcileIQ. All rights reserved.</p>
          <button
            onClick={() => navigate('/contact')}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Contact Us
          </button>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
