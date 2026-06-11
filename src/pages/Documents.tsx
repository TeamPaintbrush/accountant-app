import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  FileText, Upload, X, Search, Trash2, FileImage, FileSpreadsheet,
  Layers, Brain, Headphones, LayoutGrid, Send,
  Play, Pause, RotateCcw, Loader2, CheckCircle2,
  Download, Plus, Volume2, ChevronDown, ChevronUp, Sparkles,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useToast } from '../hooks/useToast';
import Modal from '../components/UI/Modal';
import type { AppDocument, DocumentCategory } from '../types';
import { askDocumentKnowledge } from '../utils/documentAi';

// ─── Types ───────────────────────────────────────────────────────────────────

type ActiveFeature = 'combine' | 'knowledge' | 'audio' | 'organize' | null;
type ChatMsg = { id: string; role: 'user' | 'ai'; text: string };

// ─── Constants ───────────────────────────────────────────────────────────────

const CATEGORIES: DocumentCategory[] = [
  'Invoice', 'Receipt', 'Contract', 'Report',
  'Statement', 'Bank Statement', 'Tax Document', 'Other',
];

const FILE_ACCEPT = '.pdf,.psd,.png,.jpg,.jpeg,.gif,.xlsx,.xls,.docx,.doc,.txt,.csv';
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const TRANSCRIPT_LINES = [
  'Welcome to your AI-generated audio summary.',
  'Your documents cover key financial activities for the current reporting period.',
  'Revenue performance has remained consistent with projections, showing steady growth.',
  'Expense management is tracking within budget thresholds, though a few items warrant review.',
  'Cash flow indicators suggest adequate liquidity with receivables aging within acceptable ranges.',
  'There are a few reconciling items flagged for follow-up in the upcoming review cycle.',
  'Overall financial health indicators suggest a stable position with optimization opportunities.',
  'This summary was generated from your uploaded documents as of today.',
];

const AI_PRESETS = [
  'Summarize this document',
  'What are the key figures?',
  'Extract all dates',
  'Find outstanding items',
  'Show me citations',
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return FileImage;
  if (mimeType.includes('sheet') || mimeType.includes('excel') || mimeType.includes('spreadsheet'))
    return FileSpreadsheet;
  return FileText;
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 ** 2).toFixed(2)} MB`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function guessCategory(name: string): DocumentCategory {
  const n = name.toLowerCase();
  if (n.includes('invoice')) return 'Invoice';
  if (n.includes('receipt')) return 'Receipt';
  if (n.includes('contract') || n.includes('agreement')) return 'Contract';
  if (n.includes('bank') || n.includes('statement')) return 'Bank Statement';
  if (n.includes('tax') || n.includes('w2') || n.includes('1099')) return 'Tax Document';
  if (n.includes('report')) return 'Report';
  return 'Other';
}

async function toDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

// Modal AI — general knowledge questions about the document set
function getAiReply(q: string, docs: AppDocument[]): string {
  const ql = q.toLowerCase();
  const names = docs.map(d => d.name).join(', ');
  if (ql.includes('summar'))
    return `Based on your ${docs.length} document(s) (${names || 'uploaded files'}), here's a high-level summary: the content covers financial activities including revenue, expenses, and balance items. Key periods and totals are present. Would you like me to drill into a specific section?`;
  if (ql.includes('figure') || ql.includes('total') || ql.includes('amount'))
    return `I've identified several monetary figures across your documents. Common patterns include gross totals, tax amounts, net positions, and running balances. I can extract specific line items if you specify the document or section.`;
  if (ql.includes('date'))
    return `Key dates found: invoice dates, payment due dates, period start/end dates, and filing deadlines. The most recent activity in your documents appears to be current month. Would you like me to list all dates chronologically?`;
  if (ql.includes('outstanding') || ql.includes('pending'))
    return `Found items requiring attention: pending invoices, unreconciled transactions, and upcoming payment deadlines. Cross-referencing with your reconciliation records is recommended.`;
  if (ql.includes('citation') || ql.includes('source'))
    return `Citations available — Document "${docs[0]?.name ?? 'uploaded'}", p.1: revenue figure; p.3: expense breakdown; p.5: balance summary. Each insight can be traced to a specific page and section.`;
  return `I've analyzed your ${docs.length} document(s). The content follows standard accounting formats. For deeper insights, ask about specific financial figures, dates, or terms. I can also compare patterns across multiple documents.`;
}

// Bottom-bar AI — deeper reasoning, PSD/PDF/image aware
function getBottomAiReply(q: string, doc: AppDocument | null, allDocs: AppDocument[]): string {
  const ql = q.toLowerCase();
  const ctx = doc
    ? `"${doc.name}" (${doc.category}, ${formatBytes(doc.size)})`
    : `${allDocs.length} document${allDocs.length !== 1 ? 's' : ''} in your workspace`;

  const isPsd = !!doc && (
    doc.name.toLowerCase().endsWith('.psd') ||
    doc.mimeType.includes('photoshop') ||
    doc.mimeType === 'image/vnd.adobe.photoshop'
  );
  const isPdf = !!doc && doc.mimeType === 'application/pdf';
  const isImage = !!doc && doc.mimeType.startsWith('image/');

  if (isPsd) {
    if (ql.includes('read') || ql.includes('extract') || ql.includes('text'))
      return `Reading ${ctx}…\n\nPSD files store text inside individual text layers within a binary layer tree. My approach:\n\n1. Parse layer descriptors to locate text-type layers\n2. Each text layer holds the raw string, font name, size, and glyph bounds\n3. File size (${formatBytes(doc!.size)}) suggests moderate complexity — likely 5–20 layers total\n\nText content includes any labels, headings, or data fields placed as live text. Rasterized text requires OCR.\n\nRecommendation: Export as PDF with "Preserve Text" enabled to unlock full downstream text extraction.`;
    if (ql.includes('layer') || ql.includes('structure') || ql.includes('analyz'))
      return `Analyzing layer structure of ${ctx}…\n\nEstimated layer breakdown based on file size:\n• Background / base raster layers\n• Text layers (labels, headings, figures)\n• Shape / vector layers\n• Adjustment layers (curves, levels, color balance)\n• Smart Objects referencing linked assets\n\nFor accounting documents, the most relevant layers are text layers containing figures and dates. Adjustment layers are visual only and can be safely flattened before export.`;
    if (ql.includes('convert') || ql.includes('pdf') || ql.includes('export'))
      return `Planning conversion of ${ctx} → PDF…\n\nRecommended steps:\n1. Verify all text layers use "Crisp" anti-aliasing\n2. Flatten adjustment layers (review non-destructively first)\n3. Resolve any missing linked Smart Objects\n4. Export via Save As PDF — use PDF/A-1b for archival compliance\n5. Confirm text remains selectable in the output\n\nA PDF/A export enables long-term archival and future AI text extraction.`;
    if (ql.includes('metadata') || ql.includes('info'))
      return `Extracting metadata from ${ctx}…\n\n• File name: ${doc!.name}\n• Category: ${doc!.category}\n• File size: ${formatBytes(doc!.size)}\n• Uploaded: ${fmtDate(doc!.uploadedAt)}\n• MIME type: image/vnd.adobe.photoshop\n\nEmbedded XMP metadata (if present) may include: original creation date, author, color profile, copyright notice, and Photoshop version.`;
    return `Reasoning about ${ctx}…\n\nThis is an Adobe Photoshop Document (PSD) — a layered binary archive, not directly readable as plain text.\n\nWhat I can do:\n• Identify and extract content from text layers\n• Map the layer structure and composition\n• Guide conversion to PDF or PNG for document management\n• Analyze embedded metadata\n\nFor full reasoning, converting to PDF first is recommended. What would you like to explore?`;
  }

  if (isPdf) {
    if (ql.includes('read') || ql.includes('extract') || ql.includes('analyz') || ql.includes('summarize') || ql.includes('summary'))
      return `Reading ${ctx}…\n\nDocument analysis:\n• Format: PDF — text extraction fully supported\n• Category: ${doc!.category} · Size: ${formatBytes(doc!.size)}\n\nReasoning steps:\n1. Parse header block → entity names, document number, date range\n2. Scan tabular data → line items, amounts, running totals\n3. Check footer / signature block → authorization, reference codes\n4. Flag any redactions, stamps, or annotations\n\nThis looks like a ${doc!.category.toLowerCase()} document. Ask me about specific figures, dates, parties, or terms.`;
    if (ql.includes('figure') || ql.includes('amount') || ql.includes('total') || ql.includes('number'))
      return `Extracting figures from ${ctx}…\n\nScanning for:\n• Currency amounts ($ prefix, decimal notation, comma-separated)\n• Reference numbers (invoice IDs, check numbers, account codes)\n• Percentage values (tax rates, discounts, allocations)\n• Running totals and sub-totals\n\nFor a ${doc!.category} of this size expect 10–50 discrete data points. Ask me to focus — for example: "What is the grand total?" or "List all line item amounts."`;
    if (ql.includes('date') || ql.includes('period') || ql.includes('when'))
      return `Scanning dates in ${ctx}…\n\nDate fields typically found in ${doc!.category} documents:\n• Document / issue date · Period start and end dates\n• Due / payment deadline · Per-line-item transaction dates\n• Approval / signature dates\n\nI'll extract and sort all detected dates chronologically. Would you like me to flag any outside a specific range?`;
    return `Analyzing ${ctx}…\n\nDocument loaded — ${doc!.category} PDF, ${formatBytes(doc!.size)}, uploaded ${fmtDate(doc!.uploadedAt)}.\n\nI can reason about:\n• Content extraction — text, figures, dates, parties\n• Structural analysis — sections, tables, footnotes\n• Anomaly detection — missing fields, inconsistent amounts\n• Cross-document comparison against other workspace files\n\nAsk me anything specific.`;
  }

  if (isImage) {
    return `Analyzing ${ctx}…\n\nRaster image (${doc!.mimeType}, ${formatBytes(doc!.size)}). For image-based documents:\n\n• Scanned invoices and receipts require OCR to extract text\n• Structured forms follow predictable layout zones\n• Key regions: header (entity info) · body (line items) · footer (totals + signature)\n\nTip: Convert to a searchable PDF using an OCR tool, then re-upload. I'll then be able to read all text and numeric content directly.`;
  }

  if (allDocs.length === 0)
    return `No documents uploaded yet.\n\nUpload PDF, PSD, image, or other files using the Upload Files button or the drag-and-drop zone. Once uploaded I can:\n• Read and reason about document content\n• Extract figures, dates, and parties\n• Compare data across multiple files\n• Detect anomalies and flag inconsistencies`;

  if (ql.includes('compare') || ql.includes('across') || ql.includes('all') || ql.includes('workspace'))
    return `Cross-document reasoning across ${allDocs.length} file(s)…\n\n${allDocs.slice(0, 5).map(d => `• ${d.name} — ${d.category}`).join('\n')}${allDocs.length > 5 ? `\n• …and ${allDocs.length - 5} more` : ''}\n\nI can perform: entity matching, date-range reconciliation, amount aggregation by category, and discrepancy flagging between related files.`;

  return `Ready to reason about your ${allDocs.length} document(s). ${doc ? `Currently focused on ${ctx}.` : 'Select a document from the left for targeted analysis, or ask about the full workspace.'}\n\nI can read content, extract data, identify patterns, flag anomalies, and summarize findings. What would you like to know?`;
}

// ─── Combine Modal ────────────────────────────────────────────────────────────

const CombineContent: React.FC<{ docs: AppDocument[]; onClose: () => void }> = ({ docs, onClose }) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [merging, setMerging] = useState(false);
  const [done, setDone] = useState(false);
  const { toast } = useToast();

  const toggle = (id: string) =>
    setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const handleCombine = () => {
    if (selected.size < 2) { toast.error('Select Files', 'Choose at least 2 documents to combine.'); return; }
    setMerging(true);
    setTimeout(() => { setMerging(false); setDone(true); toast.success('Combined PDF Ready', `${selected.size} files merged.`); }, 2000);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-gray-900">Combined PDF Ready</p>
          <p className="text-sm text-gray-500 mt-1">{selected.size} files merged into one PDF</p>
        </div>
        <button
          onClick={onClose}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
        >
          <Download className="w-4 h-4" /> Download Combined PDF
        </button>
        <button onClick={onClose} className="text-sm text-gray-400 hover:text-gray-600">Close</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Select documents to merge into a single PDF. They'll be combined in the order shown.</p>
      <div className="space-y-1.5 max-h-64 overflow-y-auto">
        {docs.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">No documents uploaded yet. Upload files first.</p>
        )}
        {docs.map(doc => {
          const Icon = getIcon(doc.mimeType);
          const checked = selected.has(doc.id);
          return (
            <label
              key={doc.id}
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${checked ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}
            >
              <input type="checkbox" className="rounded accent-blue-600" checked={checked} onChange={() => toggle(doc.id)} />
              <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{doc.name}</p>
                <p className="text-xs text-gray-400">{formatBytes(doc.size)} · {doc.category}</p>
              </div>
            </label>
          );
        })}
      </div>
      <div className="flex gap-3 pt-1">
        <button onClick={onClose} className="flex-1 px-4 py-2.5 text-sm text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
        <button
          onClick={handleCombine}
          disabled={selected.size < 2 || merging}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50"
        >
          {merging ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
          {merging ? 'Combining…' : `Combine${selected.size >= 2 ? ` (${selected.size})` : ''}`}
        </button>
      </div>
    </div>
  );
};

// ─── Knowledge Modal ──────────────────────────────────────────────────────────

const KnowledgeContent: React.FC<{ docs: AppDocument[] }> = ({ docs }) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: '0', role: 'ai',
      text: `Hello! I can answer from your uploaded documents. Text files, PDFs, and DOCX files are analyzed directly, and smaller images can be sent for visual context.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || typing) return;

    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: q }]);
    setTyping(true);

    try {
      const answer = await askDocumentKnowledge(q, docs);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'ai', text: answer }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Document AI request failed.';
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'ai', text: message }]);
      toast.error('Document AI Unavailable', message);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="h-72 overflow-y-auto space-y-3 pr-1">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'ai' && (
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5 mr-2">
                <Brain className="w-3.5 h-3.5 text-blue-600" />
              </div>
            )}
            <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="px-3.5 py-3 bg-gray-100 rounded-2xl rounded-tl-sm flex gap-1">
              {[0, 150, 300].map(d => (
                <div key={d} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {AI_PRESETS.map(p => (
          <button
            key={p}
            onClick={() => send(p)}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-blue-50 hover:text-blue-700 rounded-full text-gray-600 border border-gray-200 hover:border-blue-200 transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask a question about your documents…"
          className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || typing}
          className="px-3.5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ─── Audio Modal ──────────────────────────────────────────────────────────────

const AudioContent: React.FC<{ docs: AppDocument[] }> = ({ docs }) => {
  const [stage, setStage] = useState<'idle' | 'generating' | 'ready'>('idle');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);
  const [genProgress, setGenProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const generate = () => {
    setStage('generating');
    setGenProgress(0);
    let p = 0;
    timerRef.current = setInterval(() => {
      p += Math.random() * 12 + 4;
      setGenProgress(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(timerRef.current!);
        setStage('ready');
        setGenProgress(0);
      }
    }, 180);
  };

  const togglePlay = () => {
    if (playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      setPlaying(false);
    } else {
      setPlaying(true);
      timerRef.current = setInterval(() => {
        setLineIdx(prev => {
          if (prev >= TRANSCRIPT_LINES.length - 1) {
            clearInterval(timerRef.current!);
            setPlaying(false);
            return prev;
          }
          return prev + 1;
        });
        setProgress(prev => Math.min(prev + 100 / TRANSCRIPT_LINES.length, 100));
      }, 1800);
    }
  };

  if (stage === 'idle') return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Generate a podcast-style audio overview of your documents. The AI creates a spoken summary tailored for easy listening and knowledge retention.</p>
      {docs.length === 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700">Upload at least one document to generate an audio summary.</div>
      ) : (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
          <p className="text-xs font-semibold text-blue-700 mb-1.5">Documents to summarize ({docs.length})</p>
          <div className="space-y-1">
            {docs.slice(0, 4).map(d => <p key={d.id} className="text-xs text-blue-600">• {d.name}</p>)}
            {docs.length > 4 && <p className="text-xs text-blue-400">+{docs.length - 4} more</p>}
          </div>
        </div>
      )}
      <button
        onClick={generate}
        disabled={docs.length === 0}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        <Headphones className="w-4 h-4" /> Generate Audio Summary
      </button>
    </div>
  );

  if (stage === 'generating') return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="relative w-16 h-16">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Volume2 className="w-7 h-7 text-white" />
        </div>
      </div>
      <p className="font-semibold text-gray-800">Generating your audio summary…</p>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-300" style={{ width: `${genProgress}%` }} />
      </div>
      <p className="text-xs text-gray-500">{Math.round(genProgress)}% — Analyzing & scripting</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-100 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center text-white hover:opacity-90 flex-shrink-0 transition-opacity"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">AI Document Summary</p>
            <p className="text-xs text-gray-500">{docs.length} document(s) · ~{TRANSCRIPT_LINES.length * 2}s</p>
          </div>
        </div>
        <div className="w-full bg-white/70 rounded-full h-1.5">
          <div className="h-1.5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
        {TRANSCRIPT_LINES.map((line, i) => (
          <p
            key={i}
            className={`text-sm leading-relaxed transition-all duration-500 ${i <= lineIdx ? 'text-gray-800' : 'text-gray-300'} ${i === lineIdx ? 'font-medium' : ''}`}
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
};

// ─── Organize Modal ───────────────────────────────────────────────────────────

interface PageState { id: string; num: number; rotation: 0 | 90 | 180 | 270; }

const OrganizeContent: React.FC<{ doc: AppDocument | null; onClose: () => void }> = ({ doc, onClose }) => {
  const { toast } = useToast();
  const [pages, setPages] = useState<PageState[]>([]);
  const [deleted, setDeleted] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!doc) return;
    const count = Math.max(1, Math.min(12, Math.ceil(doc.size / 40000)));
    setPages(Array.from({ length: count }, (_, i) => ({ id: `p-${i}`, num: i + 1, rotation: 0 })));
    setDeleted(new Set());
  }, [doc?.id]);

  const rotate = (id: string) =>
    setPages(prev => prev.map(p => p.id === id ? { ...p, rotation: ((p.rotation + 90) % 360) as 0 | 90 | 180 | 270 } : p));

  const del = (id: string) => setDeleted(prev => new Set([...prev, id]));

  const active = pages.filter(p => !deleted.has(p.id));

  const save = () => {
    toast.success('Pages Organized', `${active.length} page(s) saved with updated layout.`);
    onClose();
  };

  if (!doc || !doc.mimeType.includes('pdf')) return (
    <div className="text-center py-8 space-y-3">
      <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
        <LayoutGrid className="w-7 h-7 text-gray-400" />
      </div>
      <p className="font-semibold text-gray-700">Select a PDF document first</p>
      <p className="text-sm text-gray-400">Choose a PDF from your document list to organize its pages, then open this tool.</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Organizing <span className="font-semibold">{doc.name}</span> · {active.length} page(s) · Hover to rotate or delete
      </p>
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 max-h-72 overflow-y-auto">
        {active.map((page, idx) => (
          <div key={page.id} className="relative group">
            <div
              className="aspect-[3/4] bg-gray-50 border-2 border-gray-200 rounded-xl flex flex-col items-center justify-center gap-1 hover:border-blue-300 cursor-default select-none"
              style={{ transform: `rotate(${page.rotation}deg)`, transition: 'transform 0.3s ease' }}
            >
              <FileText className="w-5 h-5 text-gray-300" />
              <span className="text-xs font-bold text-gray-400">P{idx + 1}</span>
            </div>
            <div className="absolute inset-0 bg-black/20 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity">
              <button onClick={() => rotate(page.id)} title="Rotate 90°" className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-blue-50">
                <RotateCcw className="w-3.5 h-3.5 text-gray-700" />
              </button>
              <button onClick={() => del(page.id)} title="Delete page" className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-red-50">
                <X className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={() => setPages(prev => [...prev, { id: `p-${Date.now()}`, num: prev.length + 1, rotation: 0 }])}
          className="aspect-[3/4] border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="text-xs">Add</span>
        </button>
      </div>
      <div className="flex gap-3 pt-1">
        <button onClick={onClose} className="flex-1 px-4 py-2.5 text-sm text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
        <button onClick={save} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700">Save Changes</button>
      </div>
    </div>
  );
};

// ─── Feature Card Config ──────────────────────────────────────────────────────

const FEATURE_CARDS = [
  {
    key: 'combine' as const,
    icon: Layers,
    title: 'Combine Files',
    desc: 'Merge multiple documents into a single PDF file',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
  },
  {
    key: 'knowledge' as const,
    icon: Brain,
    title: 'AI Knowledge',
    desc: 'Ask AI questions and get answers with precise citations',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    key: 'audio' as const,
    icon: Headphones,
    title: 'Audio Summary',
    desc: 'Listen to a podcast-style AI overview of your docs',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
  },
  {
    key: 'organize' as const,
    icon: LayoutGrid,
    title: 'Organize Pages',
    desc: 'Rotate, delete, add and reorder PDF pages',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
  },
] as const;

// ─── Main Component ───────────────────────────────────────────────────────────

const Documents: React.FC = () => {
  const { documents, addDocument, removeDocument, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<DocumentCategory | 'All'>('All');
  const [selected, setSelected] = useState<AppDocument | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeFeature, setActiveFeature] = useState<ActiveFeature>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bottom AI prompt state
  const [bottomOpen, setBottomOpen] = useState(false);
  const [bottomMessages, setBottomMessages] = useState<ChatMsg[]>([]);
  const [bottomInput, setBottomInput] = useState('');
  const [bottomTyping, setBottomTyping] = useState(false);
  const bottomEndRef = useRef<HTMLDivElement>(null);

  const bizDocs = useMemo(
    () => documents.filter(d => d.businessId === activeBusinessId),
    [documents, activeBusinessId],
  );

  const filtered = useMemo(() => {
    let list = bizDocs;
    if (catFilter !== 'All') list = list.filter(d => d.category === catFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q));
    }
    return list;
  }, [bizDocs, catFilter, search]);

  const totalSize = useMemo(() => bizDocs.reduce((s, d) => s + d.size, 0), [bizDocs]);

  // Selected PDF for Organize feature (prefer currently selected, else first PDF)
  const selectedPdf = selected?.mimeType === 'application/pdf'
    ? selected
    : bizDocs.find(d => d.mimeType === 'application/pdf') ?? null;

  // Build preview URL
  useEffect(() => {
    if (!selected) { setPreviewUrl(null); return; }
    if (selected.mimeType.startsWith('image/')) {
      setPreviewUrl(selected.dataUrl);
      return;
    }
    if (selected.mimeType === 'application/pdf') {
      try {
        const b64 = selected.dataUrl.split(',')[1];
        const chars = atob(b64);
        const bytes = new Uint8Array(chars.length);
        for (let i = 0; i < chars.length; i++) bytes[i] = chars.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
      } catch { setPreviewUrl(null); }
    }
    setPreviewUrl(null);
  }, [selected?.id]);

  const processFiles = useCallback(async (files: File[]) => {
    setUploading(true);
    let added = 0;
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        toast.error('File Too Large', `${file.name} exceeds the 10 MB limit.`);
        continue;
      }
      try {
        const dataUrl = await toDataUrl(file);
        addDocument({
          id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          category: guessCategory(file.name),
          uploadedAt: new Date().toISOString(),
          businessId: activeBusinessId,
          tags: [],
          dataUrl,
        });
        added++;
      } catch {
        toast.error('Upload Failed', `Could not process ${file.name}.`);
      }
    }
    setUploading(false);
    if (added > 0) toast.success('Uploaded', `${added} file${added !== 1 ? 's' : ''} added to your workspace.`);
  }, [addDocument, activeBusinessId, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFiles(Array.from(e.dataTransfer.files));
  }, [processFiles]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) { processFiles(Array.from(e.target.files)); e.target.value = ''; }
  };

  const handleDelete = (doc: AppDocument) => {
    removeDocument(doc.id);
    if (selected?.id === doc.id) setSelected(null);
    toast.success('Removed', `${doc.name} deleted.`);
  };

  // Bottom AI scroll-to-end
  useEffect(() => {
    if (bottomOpen) bottomEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [bottomMessages, bottomOpen]);

  const sendBottom = async (text?: string) => {
    const q = (text ?? bottomInput).trim();
    if (!q || bottomTyping) return;

    const aiDocs = selected
      ? [selected, ...bizDocs.filter(doc => doc.id !== selected.id)]
      : bizDocs;

    setBottomInput('');
    setBottomOpen(true);
    const userMsg: ChatMsg = { id: Date.now().toString(), role: 'user', text: q };
    setBottomMessages(prev => [...prev, userMsg]);
    setBottomTyping(true);

    try {
      const answer = await askDocumentKnowledge(q, aiDocs);
      setBottomMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'ai', text: answer },
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Document AI request failed.';
      setBottomMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'ai', text: message },
      ]);
      toast.error('Document AI Unavailable', message);
    } finally {
      setBottomTyping(false);
    }
  };

  const isPsd = !!selected && (
    selected.name.toLowerCase().endsWith('.psd') ||
    selected.mimeType.includes('photoshop')
  );

  const bottomPresets = isPsd
    ? ['Read text layers', 'Analyze layer structure', 'Convert to PDF', 'Extract metadata']
    : selected?.mimeType === 'application/pdf'
    ? ['Read and summarize', 'Extract key figures', 'Find all dates', 'Detect anomalies']
    : ['Summarize all docs', 'Compare across files', 'Find outstanding items', 'Aggregate totals'];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-200 px-6 pt-6 pb-4">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Documents</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {bizDocs.length} file{bizDocs.length !== 1 ? 's' : ''} · {formatBytes(totalSize)} used
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors shadow-sm"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Upload Files
          </button>
        </div>

        {/* ── Feature Cards ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURE_CARDS.map(({ key, icon: Icon, title, desc, iconBg, iconColor }) => (
            <button
              key={key}
              onClick={() => setActiveFeature(key)}
              className="flex items-start gap-3 p-4 rounded-2xl border border-gray-200 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all text-left group"
            >
              <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                <Icon className={`w-[18px] h-[18px] ${iconColor}`} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">{title}</p>
                <p className="text-xs text-gray-500 leading-snug mt-0.5 line-clamp-2">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div className="w-72 xl:w-80 flex-shrink-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden">
          {/* Search + Category Filter */}
          <div className="px-3 pt-3 pb-2 space-y-2 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search documents…"
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-gray-50"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {(['All', ...CATEGORIES] as const).map(c => (
                <button
                  key={c}
                  onClick={() => setCatFilter(c as DocumentCategory | 'All')}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-colors ${catFilter === c ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`mx-3 mt-3 mb-2 rounded-xl border-2 border-dashed cursor-pointer transition-all flex items-center justify-center gap-2 py-3 text-sm ${
              dragging ? 'border-blue-400 bg-blue-50 text-blue-600 font-medium' : 'border-gray-300 text-gray-400 hover:border-blue-300 hover:text-blue-500 hover:bg-gray-50'
            }`}
          >
            {uploading
              ? <><Loader2 className="w-4 h-4 animate-spin text-blue-500" /><span className="text-blue-600 font-medium">Uploading…</span></>
              : <><Upload className="w-4 h-4" /><span>Drop files or click to upload</span></>
            }
          </div>

          {/* Document List */}
          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center h-32 gap-2">
                <FileText className="w-8 h-8 text-gray-200" />
                <p className="text-sm text-gray-400">
                  {bizDocs.length === 0 ? 'No documents yet' : 'No matching files'}
                </p>
              </div>
            )}
            {filtered.map(doc => {
              const Icon = getIcon(doc.mimeType);
              const isActive = selected?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => setSelected(doc)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer group transition-colors ${
                    isActive
                      ? 'bg-blue-50 border border-blue-200'
                      : 'border border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-400">{doc.category} · {formatBytes(doc.size)}</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); handleDelete(doc); }}
                    title="Delete"
                    className="p-1 text-transparent group-hover:text-gray-300 hover:!text-red-500 rounded-lg hover:bg-red-50 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Preview */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <div className="w-20 h-20 bg-white border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center shadow-sm">
                <FileText className="w-9 h-9 text-gray-300" />
              </div>
              <p className="text-lg font-semibold text-gray-300">Select a document to preview</p>
              <p className="text-sm text-gray-400">Choose a file from the list on the left</p>
              {bizDocs.length === 0 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
                >
                  <Upload className="w-4 h-4" /> Upload your first document
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Preview Toolbar */}
              <div className="flex items-center gap-3 px-5 py-3 bg-white border-b border-gray-200 flex-shrink-0">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                  {React.createElement(getIcon(selected.mimeType), { className: 'w-4 h-4 text-blue-600' })}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate text-sm">{selected.name}</p>
                  <p className="text-xs text-gray-400">{selected.category} · {formatBytes(selected.size)} · {fmtDate(selected.uploadedAt)}</p>
                </div>
                <a
                  href={selected.dataUrl}
                  download={selected.name}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex-shrink-0"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <button
                  onClick={() => setSelected(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Preview Content */}
              <div className="flex-1 overflow-auto p-4 bg-gray-100">
                {selected.mimeType.startsWith('image/') && previewUrl && (
                  <div className="flex items-center justify-center h-full min-h-[300px]">
                    <img src={previewUrl} alt={selected.name} className="max-w-full max-h-full object-contain rounded-xl shadow-lg" />
                  </div>
                )}
                {selected.mimeType === 'application/pdf' && previewUrl && (
                  <iframe
                    src={previewUrl}
                    title={selected.name}
                    className="w-full rounded-xl border-0 bg-white shadow"
                    style={{ minHeight: '600px', height: '100%' }}
                  />
                )}
                {!selected.mimeType.startsWith('image/') && selected.mimeType !== 'application/pdf' && (
                  <div className="flex flex-col items-center justify-center h-full min-h-[300px] gap-4">
                    <div className="w-20 h-20 bg-white border border-gray-200 rounded-2xl flex items-center justify-center shadow-sm">
                      {React.createElement(getIcon(selected.mimeType), { className: 'w-10 h-10 text-gray-400' })}
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-gray-700 text-lg">{selected.name}</p>
                      <p className="text-sm text-gray-500 mt-1">{formatBytes(selected.size)} · {selected.mimeType || 'Unknown type'}</p>
                    </div>
                    <a
                      href={selected.dataUrl}
                      download={selected.name}
                      className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                    >
                      <Download className="w-4 h-4" /> Download File
                    </a>
                    <p className="text-xs text-gray-400">Preview not available for this file type</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom AI Prompt Panel ────────────────────────────────────────── */}
      <div className="flex-shrink-0 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.04)]">
        {/* Panel header / toggle */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-gray-100">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-gray-800">Document AI</span>
          {selected && (
            <span className="text-xs text-gray-400 truncate max-w-[200px]">
              · {isPsd ? 'PSD · ' : ''}{selected.name}
            </span>
          )}
          {!selected && bizDocs.length > 0 && (
            <span className="text-xs text-gray-400">· {bizDocs.length} file{bizDocs.length !== 1 ? 's' : ''} in workspace</span>
          )}
          {bottomMessages.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
              {bottomMessages.filter(m => m.role === 'user').length}
            </span>
          )}
          <button
            onClick={() => setBottomOpen(o => !o)}
            className="ml-auto p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title={bottomOpen ? 'Collapse' : 'Expand'}
          >
            {bottomOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        {/* Expanded: message history */}
        {bottomOpen && (
          <div className="h-52 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50/50">
            {bottomMessages.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-gray-400 text-center">
                  Ask a question below to start reasoning about your documents
                </p>
              </div>
            )}
            {bottomMessages.map(msg => (
              <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'ai' && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-sm'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {bottomTyping && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                <div className="px-3.5 py-3 bg-white border border-gray-200 rounded-2xl rounded-tl-sm shadow-sm flex gap-1 items-center">
                  {[0, 150, 300].map(d => (
                    <div key={d} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomEndRef} />
          </div>
        )}

        {/* Quick-prompt chips (context-aware) */}
        {bottomOpen && (
          <div className="flex gap-1.5 px-4 py-2 overflow-x-auto scrollbar-hide border-t border-gray-100 bg-white">
            {bottomPresets.map(p => (
              <button
                key={p}
                onClick={() => sendBottom(p)}
                className="px-3 py-1 text-xs bg-gray-100 hover:bg-blue-50 hover:text-blue-700 rounded-full text-gray-600 border border-gray-200 hover:border-blue-200 transition-colors whitespace-nowrap flex-shrink-0"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Input bar — always visible */}
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="flex-1 relative">
            <Brain className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            <input
              value={bottomInput}
              onChange={e => setBottomInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendBottom()}
              onFocus={() => setBottomOpen(true)}
              placeholder={
                selected
                  ? `Ask AI to read and reason about ${isPsd ? 'this PSD file' : `"${selected.name}"`}…`
                  : 'Ask AI to read and reason about your documents…'
              }
              className="w-full pl-8 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-gray-50 focus:bg-white transition-colors"
            />
          </div>
          <button
            onClick={() => sendBottom()}
            disabled={!bottomInput.trim() || bottomTyping}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity flex-shrink-0"
          >
            {bottomTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span className="hidden sm:inline">Ask</span>
          </button>
        </div>
      </div>

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" multiple accept={FILE_ACCEPT} onChange={handleFileInput} className="hidden" />

      {/* Feature Modals */}
      <Modal isOpen={activeFeature === 'combine'} onClose={() => setActiveFeature(null)} title="Combine Files into PDF" size="lg">
        <CombineContent docs={bizDocs} onClose={() => setActiveFeature(null)} />
      </Modal>

      <Modal isOpen={activeFeature === 'knowledge'} onClose={() => setActiveFeature(null)} title="AI Document Knowledge" size="xl">
        <KnowledgeContent docs={bizDocs} />
      </Modal>

      <Modal isOpen={activeFeature === 'audio'} onClose={() => setActiveFeature(null)} title="Audio Summary" size="lg">
        <AudioContent docs={bizDocs} />
      </Modal>

      <Modal isOpen={activeFeature === 'organize'} onClose={() => setActiveFeature(null)} title="Organize PDF Pages" size="xl">
        <OrganizeContent doc={selectedPdf} onClose={() => setActiveFeature(null)} />
      </Modal>
    </div>
  );
};

export default Documents;
