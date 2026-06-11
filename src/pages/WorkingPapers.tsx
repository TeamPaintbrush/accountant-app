import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { FolderOpen, Plus, ChevronDown, ChevronRight, Trash2, Edit2, CheckCircle, Clock, AlertCircle, Circle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { WorkingPaper, WorkpaperSection, WorkpaperStatus } from '../types';
import { useToast } from '../hooks/useToast';

const STATUS_CONFIG: Record<WorkpaperStatus, { label: string; color: string; icon: React.ReactNode }> = {
  'Not Started': { label: 'Not Started', color: 'bg-gray-100 text-gray-600', icon: <Circle className="w-3.5 h-3.5" /> },
  'In Progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700', icon: <Clock className="w-3.5 h-3.5" /> },
  'Completed':   { label: 'Completed',   color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle className="w-3.5 h-3.5" /> },
  'Reviewed':    { label: 'Reviewed',    color: 'bg-purple-100 text-purple-700', icon: <AlertCircle className="w-3.5 h-3.5" /> },
};

const StatusBadge: React.FC<{ status: WorkpaperStatus }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
      {cfg.icon}{cfg.label}
    </span>
  );
};

const ENGAGEMENT_TYPES = ['Audit', 'Review', 'Compilation', 'Tax Return', 'Advisory', 'Bookkeeping', 'Other'];
const STATUSES: WorkpaperStatus[] = ['Not Started', 'In Progress', 'Completed', 'Reviewed'];

interface WPModalProps {
  initial?: WorkingPaper | null;
  onSave: (data: Omit<WorkingPaper, 'id' | 'createdAt' | 'updatedAt' | 'businessId'>) => void;
  onClose: () => void;
}

const WPModal: React.FC<WPModalProps> = ({ initial, onSave, onClose }) => {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [period, setPeriod] = useState(initial?.period ?? '');
  const [engagementType, setEngagementType] = useState(initial?.engagementType ?? 'Audit');
  const [overallStatus, setOverallStatus] = useState<WorkpaperStatus>(initial?.overallStatus ?? 'Not Started');
  const [createdBy, setCreatedBy] = useState(initial?.createdBy ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !period.trim()) return;
    onSave({ title: title.trim(), period: period.trim(), engagementType, overallStatus, createdBy: createdBy.trim(), sections: initial?.sections ?? [] });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">{initial ? 'Edit Working Paper' : 'New Working Paper'}</h3>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required
              placeholder="e.g. FY2026 Annual Audit"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Period *</label>
            <input value={period} onChange={(e) => setPeriod(e.target.value)} required
              placeholder="e.g. Jan 1 – Dec 31, 2026"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Engagement Type</label>
              <select value={engagementType} onChange={(e) => setEngagementType(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                {ENGAGEMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Overall Status</label>
              <select value={overallStatus} onChange={(e) => setOverallStatus(e.target.value as WorkpaperStatus)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Created By</label>
            <input value={createdBy} onChange={(e) => setCreatedBy(e.target.value)}
              placeholder="Preparer name"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700">
              {initial ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SectionModalProps {
  initial?: WorkpaperSection | null;
  onSave: (data: Omit<WorkpaperSection, 'id' | 'attachments'>) => void;
  onClose: () => void;
}

const SectionModal: React.FC<SectionModalProps> = ({ initial, onSave, onClose }) => {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [status, setStatus] = useState<WorkpaperStatus>(initial?.status ?? 'Not Started');
  const [preparedBy, setPreparedBy] = useState(initial?.preparedBy ?? '');
  const [reviewedBy, setReviewedBy] = useState(initial?.reviewedBy ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(), description: description.trim() || undefined,
      status, preparedBy: preparedBy.trim() || undefined,
      reviewedBy: reviewedBy.trim() || undefined,
      preparedAt: preparedBy.trim() ? new Date().toISOString() : undefined,
      reviewedAt: reviewedBy.trim() ? new Date().toISOString() : undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">{initial ? 'Edit Section' : 'Add Section'}</h3>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Section Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required
              placeholder="e.g. Cash & Equivalents"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Description</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief scope or objective"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as WorkpaperStatus)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Prepared By</label>
              <input value={preparedBy} onChange={(e) => setPreparedBy(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Reviewed By</label>
              <input value={reviewedBy} onChange={(e) => setReviewedBy(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
              placeholder="Review notes, findings, or sign-off comments..."
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700">
              {initial ? 'Save Changes' : 'Add Section'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const WorkingPapers: React.FC = () => {
  const { workingPapers, activeBusinessId, addWorkingPaper, updateWorkingPaper, deleteWorkingPaper } = useAppStore();
  const { toast } = useToast();

  const bizPapers = useMemo(
    () => workingPapers.filter((w) => !w.businessId || w.businessId === activeBusinessId),
    [workingPapers, activeBusinessId]
  );

  const [showWPModal, setShowWPModal] = useState(false);
  const [editWP, setEditWP] = useState<WorkingPaper | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSectionModal, setShowSectionModal] = useState<string | null>(null); // paperId
  const [editSection, setEditSection] = useState<{ paperId: string; section: WorkpaperSection } | null>(null);
  const [filterStatus, setFilterStatus] = useState<WorkpaperStatus | 'All'>('All');

  const filtered = useMemo(
    () => filterStatus === 'All' ? bizPapers : bizPapers.filter((w) => w.overallStatus === filterStatus),
    [bizPapers, filterStatus]
  );

  // Summary counts
  const counts = useMemo(() => ({
    total: bizPapers.length,
    notStarted: bizPapers.filter((w) => w.overallStatus === 'Not Started').length,
    inProgress: bizPapers.filter((w) => w.overallStatus === 'In Progress').length,
    completed: bizPapers.filter((w) => w.overallStatus === 'Completed').length,
    reviewed: bizPapers.filter((w) => w.overallStatus === 'Reviewed').length,
  }), [bizPapers]);

  const handleSaveWP = (data: Omit<WorkingPaper, 'id' | 'createdAt' | 'updatedAt' | 'businessId'>) => {
    if (editWP) {
      updateWorkingPaper(editWP.id, data);
      toast.success('Updated', 'Working paper updated.');
    } else {
      const wp: WorkingPaper = {
        ...data,
        id: `wp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        businessId: activeBusinessId,
      };
      addWorkingPaper(wp);
      toast.success('Created', 'Working paper created.');
    }
    setShowWPModal(false);
    setEditWP(null);
  };

  const handleDeleteWP = (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deleteWorkingPaper(id);
    toast.success('Deleted', 'Working paper deleted.');
    if (expandedId === id) setExpandedId(null);
  };

  const handleSaveSection = (paperId: string, data: Omit<WorkpaperSection, 'id' | 'attachments'>) => {
    const paper = bizPapers.find((w) => w.id === paperId);
    if (!paper) return;
    if (editSection) {
      const updated = paper.sections.map((s) =>
        s.id === editSection.section.id ? { ...s, ...data } : s
      );
      updateWorkingPaper(paperId, { sections: updated });
      toast.success('Updated', 'Section updated.');
    } else {
      const section: WorkpaperSection = {
        ...data,
        id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        attachments: [],
      };
      updateWorkingPaper(paperId, { sections: [...paper.sections, section] });
      toast.success('Added', 'Section added.');
    }
    setShowSectionModal(null);
    setEditSection(null);
  };

  const handleDeleteSection = (paperId: string, sectionId: string) => {
    const paper = bizPapers.find((w) => w.id === paperId);
    if (!paper) return;
    updateWorkingPaper(paperId, { sections: paper.sections.filter((s) => s.id !== sectionId) });
    toast.success('Deleted', 'Section removed.');
  };

  const summaryCards = [
    { label: 'Total', value: counts.total, color: 'bg-gray-50 border-gray-200', text: 'text-gray-900' },
    { label: 'In Progress', value: counts.inProgress, color: 'bg-blue-50 border-blue-200', text: 'text-blue-700' },
    { label: 'Completed', value: counts.completed, color: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700' },
    { label: 'Reviewed', value: counts.reviewed, color: 'bg-purple-50 border-purple-200', text: 'text-purple-700' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Working Papers</h2>
          <p className="text-sm text-gray-500 mt-0.5">Engagement binders, section status, and preparer sign-offs</p>
        </div>
        <button type="button" onClick={() => { setEditWP(null); setShowWPModal(true); }}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> New Working Paper
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {summaryCards.map((c) => (
          <div key={c.label} className={`rounded-xl border p-4 ${c.color}`}>
            <p className="text-xs text-gray-500 font-medium">{c.label}</p>
            <p className={`text-2xl font-bold mt-1 ${c.text}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(['All', ...STATUSES] as (WorkpaperStatus | 'All')[]).map((s) => (
          <button key={s} type="button" onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Working Papers List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 py-16 text-center text-gray-400">
            <FolderOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium text-gray-600">No working papers</p>
            <p className="text-xs mt-1">Create an engagement binder to get started.</p>
          </div>
        ) : filtered.map((wp) => {
          const isExpanded = expandedId === wp.id;
          const sectionsDone = wp.sections.filter((s) => s.status === 'Completed' || s.status === 'Reviewed').length;
          const progress = wp.sections.length > 0 ? Math.round((sectionsDone / wp.sections.length) * 100) : 0;

          return (
            <div key={wp.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Paper header row */}
              <div className="flex items-center gap-3 px-5 py-4">
                <button type="button" onClick={() => setExpandedId(isExpanded ? null : wp.id)}
                  className="text-gray-400 hover:text-gray-700 flex-shrink-0">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900 text-sm">{wp.title}</span>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{wp.engagementType}</span>
                    <StatusBadge status={wp.overallStatus} />
                  </div>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-gray-400">{wp.period}</span>
                    {wp.createdBy && <span className="text-xs text-gray-400">By {wp.createdBy}</span>}
                    <span className="text-xs text-gray-400">Updated {format(new Date(wp.updatedAt), 'MMM d, yyyy')}</span>
                  </div>
                  {wp.sections.length > 0 && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 max-w-xs bg-gray-100 rounded-full h-1.5">
                        <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="text-xs text-gray-400">{sectionsDone}/{wp.sections.length} sections done</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button type="button" onClick={() => { setEditWP(wp); setShowWPModal(true); }}
                    aria-label="Edit working paper"
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDeleteWP(wp.id, wp.title)}
                    aria-label="Delete working paper"
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Expanded sections */}
              {isExpanded && (
                <div className="border-t border-gray-100 px-5 py-4 space-y-2">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sections ({wp.sections.length})</h4>
                    <button type="button" onClick={() => { setEditSection(null); setShowSectionModal(wp.id); }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">
                      <Plus className="w-3 h-3" /> Add Section
                    </button>
                  </div>
                  {wp.sections.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">No sections yet. Add sections to structure this engagement.</p>
                  ) : wp.sections.map((sec) => (
                    <div key={sec.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-gray-900">{sec.title}</span>
                          <StatusBadge status={sec.status} />
                        </div>
                        {sec.description && <p className="text-xs text-gray-500 mt-0.5">{sec.description}</p>}
                        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                          {sec.preparedBy && (
                            <span className="text-xs text-gray-400">Prepared by <strong className="text-gray-600">{sec.preparedBy}</strong></span>
                          )}
                          {sec.reviewedBy && (
                            <span className="text-xs text-gray-400">Reviewed by <strong className="text-gray-600">{sec.reviewedBy}</strong></span>
                          )}
                          {sec.attachments.length > 0 && (
                            <span className="text-xs text-gray-400">{sec.attachments.length} attachment(s)</span>
                          )}
                        </div>
                        {sec.notes && <p className="text-xs text-blue-600 mt-1 italic">"{sec.notes}"</p>}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button type="button"
                          onClick={() => { setEditSection({ paperId: wp.id, section: sec }); setShowSectionModal(wp.id); }}
                          aria-label="Edit section"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => handleDeleteSection(wp.id, sec.id)}
                          aria-label="Delete section"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Working Paper Modal */}
      {(showWPModal) && (
        <WPModal
          initial={editWP}
          onSave={handleSaveWP}
          onClose={() => { setShowWPModal(false); setEditWP(null); }}
        />
      )}

      {/* Section Modal */}
      {showSectionModal && (
        <SectionModal
          initial={editSection?.section ?? null}
          onSave={(data) => handleSaveSection(showSectionModal, data)}
          onClose={() => { setShowSectionModal(null); setEditSection(null); }}
        />
      )}
    </div>
  );
};

export default WorkingPapers;
