import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CreditCard,
  Receipt,
  Users,
  Wallet,
  TrendingUp,
  GitMerge,
  Calendar,
  Search,
  Plus,
  ArrowRight,
  Star,
} from 'lucide-react';
import { useToast } from '../hooks/useToast';

interface TemplateData {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  fields: string[];
  usageCount: number;
  isFeatured: boolean;
}

const templates: TemplateData[] = [
  {
    id: 'tmpl-001',
    name: 'Bank Account Reconciliation',
    description:
      'Standard bank reconciliation template with deposits in transit, outstanding checks, and adjusted balance calculation.',
    category: 'Bank',
    icon: Building2,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    fields: ['Book Balance', 'Bank Balance', 'Deposits in Transit', 'Outstanding Checks'],
    usageCount: 248,
    isFeatured: true,
  },
  {
    id: 'tmpl-002',
    name: 'Credit Card Reconciliation',
    description:
      'Reconcile credit card statements with your general ledger, including pending charges and credits.',
    category: 'Credit',
    icon: CreditCard,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    fields: ['Statement Balance', 'Book Balance', 'Pending Charges', 'Pending Credits'],
    usageCount: 185,
    isFeatured: true,
  },
  {
    id: 'tmpl-003',
    name: 'Accounts Payable Reconciliation',
    description:
      'Verify AP subledger matches the general ledger with vendor invoice tracking and payment reconciliation.',
    category: 'Payables',
    icon: Receipt,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    fields: ['AP Subledger Balance', 'GL Balance', 'Open Invoices', 'Unposted Payments'],
    usageCount: 142,
    isFeatured: false,
  },
  {
    id: 'tmpl-004',
    name: 'Accounts Receivable Reconciliation',
    description:
      'Reconcile AR subledger with GL, tracking open invoices, unapplied cash, and aging analysis.',
    category: 'Receivables',
    icon: Users,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    fields: ['AR Subledger Balance', 'GL Balance', 'Open Invoices', 'Unapplied Cash'],
    usageCount: 119,
    isFeatured: false,
  },
  {
    id: 'tmpl-005',
    name: 'Petty Cash Reconciliation',
    description:
      'Track petty cash fund with receipts and disbursements, ensuring fund balance accuracy.',
    category: 'Bank',
    icon: Wallet,
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    fields: ['Beginning Balance', 'Receipts', 'Disbursements', 'Ending Balance'],
    usageCount: 87,
    isFeatured: false,
  },
  {
    id: 'tmpl-006',
    name: 'Investment Account Reconciliation',
    description:
      'Reconcile investment portfolios with market values, dividends, and unrealized gains/losses.',
    category: 'Bank',
    icon: TrendingUp,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    fields: ['Book Value', 'Market Value', 'Dividends', 'Unrealized G/L'],
    usageCount: 63,
    isFeatured: false,
  },
  {
    id: 'tmpl-007',
    name: 'Intercompany Reconciliation',
    description:
      'Eliminate intercompany transactions for consolidated financial statements preparation.',
    category: 'Payables',
    icon: GitMerge,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    fields: ['Entity A Balance', 'Entity B Balance', 'Timing Differences', 'Elimination Entries'],
    usageCount: 44,
    isFeatured: false,
  },
  {
    id: 'tmpl-008',
    name: 'Month-End Close Reconciliation',
    description:
      'Comprehensive month-end close checklist with all balance sheet accounts and reconciliation sign-offs.',
    category: 'Bank',
    icon: Calendar,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    fields: ['All BS Accounts', 'Accruals', 'Prepaids', 'Intercompany'],
    usageCount: 201,
    isFeatured: true,
  },
];

const categories = ['All', 'Bank', 'Credit', 'Payables', 'Receivables'];

const Templates: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  const navigate = useNavigate();

  const filtered = templates.filter((t) => {
    const matchesCategory = activeCategory === 'All' || t.category === activeCategory;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featured = filtered.filter((t) => t.isFeatured);
  const regular = filtered.filter((t) => !t.isFeatured);

  const handleUseTemplate = (template: TemplateData) => {
    toast.success('Template Applied', `Starting reconciliation with "${template.name}"`);
    navigate('/reconciliation');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Reconciliation Templates</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Choose a pre-built template or create a custom one
          </p>
        </div>
        <button
          onClick={() => toast.info('Coming Soon', 'The visual template builder is on the roadmap. For now, use a preset template as your starting point.')}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create Custom Template
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Templates */}
      {featured.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <h3 className="text-sm font-semibold text-gray-700">Featured Templates</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {featured.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onUse={handleUseTemplate}
                featured
              />
            ))}
          </div>
        </div>
      )}

      {/* All Templates */}
      {regular.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">All Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {regular.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onUse={handleUseTemplate}
              />
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium">No templates found</p>
          <p className="text-xs mt-1">Try adjusting your search or category filter</p>
        </div>
      )}
    </div>
  );
};

interface TemplateCardProps {
  template: TemplateData;
  onUse: (template: TemplateData) => void;
  featured?: boolean;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template, onUse, featured }) => {
  const Icon = template.icon;

  const categoryColors: Record<string, string> = {
    Bank: 'bg-blue-50 text-blue-700 border-blue-200',
    Credit: 'bg-purple-50 text-purple-700 border-purple-200',
    Payables: 'bg-amber-50 text-amber-700 border-amber-200',
    Receivables: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <div
      className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col ${
        featured ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-200'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${template.iconBg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${template.iconColor}`} />
        </div>
        <div className="flex items-center gap-2">
          {featured && (
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          )}
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
              categoryColors[template.category] || 'bg-gray-100 text-gray-600 border-gray-200'
            }`}
          >
            {template.category}
          </span>
        </div>
      </div>

      <h4 className="text-sm font-semibold text-gray-900 mb-1.5">{template.name}</h4>
      <p className="text-xs text-gray-500 leading-relaxed flex-1 mb-4">{template.description}</p>

      <div className="mb-4">
        <p className="text-xs font-medium text-gray-500 mb-1.5">Includes fields:</p>
        <div className="flex flex-wrap gap-1">
          {template.fields.map((field) => (
            <span
              key={field}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md"
            >
              {field}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-xs text-gray-400">Used {template.usageCount} times</span>
        <button
          onClick={() => onUse(template)}
          className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
        >
          Use Template <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Templates;
