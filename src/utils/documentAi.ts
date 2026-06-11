import type { AppDocument } from '../types';

type ProxyDocument = {
  name: string;
  category: AppDocument['category'];
  mimeType: string;
  size: number;
  uploadedAt: string;
  dataUrl?: string;
  textExcerpt?: string;
};

const MAX_IMAGE_DOCUMENTS = 2;
const MAX_IMAGE_BYTES = 450_000;
const MAX_TEXT_DOCUMENTS = 5;
const MAX_TEXT_CHARS = 4_000;
const MAX_BINARY_DOCUMENTS = 2;
const MAX_BINARY_BYTES = 2_000_000;

export async function askDocumentKnowledge(question: string, docs: AppDocument[]) {
  const response = await fetch('/api/documents/knowledge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      question,
      documents: buildProxyDocuments(docs),
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(typeof payload?.error === 'string' ? payload.error : 'Document AI request failed.');
  }

  if (typeof payload?.answer !== 'string' || !payload.answer.trim()) {
    throw new Error('Document AI returned an empty response.');
  }

  return payload.answer.trim();
}

function buildProxyDocuments(docs: AppDocument[]): ProxyDocument[] {
  let imageCount = 0;
  let textCount = 0;
  let binaryCount = 0;

  return docs.slice(0, 12).map(doc => {
    const proxyDoc: ProxyDocument = {
      name: doc.name,
      category: doc.category,
      mimeType: doc.mimeType,
      size: doc.size,
      uploadedAt: doc.uploadedAt,
    };

    if (imageCount < MAX_IMAGE_DOCUMENTS && isImageDocument(doc) && doc.size <= MAX_IMAGE_BYTES) {
      proxyDoc.dataUrl = doc.dataUrl;
      imageCount += 1;
    }

    if (textCount < MAX_TEXT_DOCUMENTS && isTextDocument(doc)) {
      const textExcerpt = decodeTextDataUrl(doc.dataUrl)?.slice(0, MAX_TEXT_CHARS).trim();
      if (textExcerpt) {
        proxyDoc.textExcerpt = textExcerpt;
        textCount += 1;
      }
    }

    if (binaryCount < MAX_BINARY_DOCUMENTS && isExtractableBinaryDocument(doc) && doc.size <= MAX_BINARY_BYTES) {
      proxyDoc.dataUrl = doc.dataUrl;
      binaryCount += 1;
    }

    return proxyDoc;
  });
}

function isImageDocument(doc: AppDocument) {
  return doc.mimeType.startsWith('image/');
}

function isTextDocument(doc: AppDocument) {
  return doc.mimeType.startsWith('text/') || /\.(txt|csv|md|json)$/i.test(doc.name);
}

function isExtractableBinaryDocument(doc: AppDocument) {
  return isPdfDocument(doc) || isDocxDocument(doc);
}

function isPdfDocument(doc: AppDocument) {
  return doc.mimeType === 'application/pdf' || /\.pdf$/i.test(doc.name);
}

function isDocxDocument(doc: AppDocument) {
  return doc.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    || /\.docx$/i.test(doc.name);
}

function decodeTextDataUrl(dataUrl: string) {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;

    const base64 = parts[1];
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}