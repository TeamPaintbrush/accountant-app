import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

const PORT = Number(process.env.OPENAI_PROXY_PORT || 8787);
const ENV_FILES = ['.env.local', '.env'];
const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

loadEnvFiles();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'OPTIONS') {
      writeCorsHeaders(res);
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/health') {
      writeJson(res, 200, {
        ok: true,
        configured: Boolean(process.env.OPENAI_API_KEY),
        model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
      });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/documents/knowledge') {
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        writeJson(res, 500, {
          error: 'Set OPENAI_API_KEY in .env.local, then restart `npm run proxy`.',
        });
        return;
      }

      const body = await readJsonBody(req);
      const question = typeof body?.question === 'string' ? body.question.trim() : '';
      const documents = Array.isArray(body?.documents) ? body.documents : [];

      if (!question) {
        writeJson(res, 400, { error: 'A question is required.' });
        return;
      }

      const requestBody = JSON.stringify({
        model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
        max_output_tokens: 600,
        input: await buildOpenAiInput(question, documents),
      });

      const { response, data } = await fetchWithRetry(
        'https://api.openai.com/v1/responses',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: requestBody,
        },
        3,
      );

      if (!response.ok) {
        const friendlyError =
          response.status === 429
            ? 'OpenAI rate limit reached. Please wait a moment and try again.'
            : data?.error?.message || 'OpenAI request failed.';
        writeJson(res, response.status, { error: friendlyError });
        return;
      }

      const answer = extractOutputText(data);

      if (!answer) {
        writeJson(res, 502, {
          error: 'OpenAI returned no text response.',
        });
        return;
      }

      writeJson(res, 200, {
        answer,
        model: data?.model || process.env.OPENAI_MODEL || DEFAULT_MODEL,
      });
      return;
    }

    writeJson(res, 404, { error: 'Not found.' });
  } catch (error) {
    writeJson(res, 500, {
      error: error instanceof Error ? error.message : 'Unexpected proxy error.',
    });
  }
});

server.listen(PORT, () => {
  console.log(`OpenAI proxy listening on http://localhost:${PORT}`);
});

function loadEnvFiles() {
  for (const fileName of ENV_FILES) {
    const filePath = resolve(process.cwd(), fileName);
    if (!existsSync(filePath)) continue;

    const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      const separatorIndex = trimmed.indexOf('=');
      if (separatorIndex <= 0) continue;

      const key = trimmed.slice(0, separatorIndex).trim();
      if (!key || process.env[key]) continue;

      let value = trimmed.slice(separatorIndex + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      process.env[key] = value;
    }
  }
}

function writeCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:4174');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function writeJson(res, status, payload) {
  writeCorsHeaders(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function fetchWithRetry(url, options, maxRetries) {
  let lastResponse;
  let lastData;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (response.status !== 429 || attempt === maxRetries) {
      return { response, data };
    }

    lastResponse = response;
    lastData = data;

    const retryAfter = response.headers.get('retry-after');
    const waitMs = retryAfter ? Math.min(Number(retryAfter) * 1000, 30_000) : Math.min(1000 * 2 ** attempt, 16_000);
    console.log(`OpenAI 429 — waiting ${waitMs}ms before retry ${attempt + 1}/${maxRetries}…`);
    await new Promise(r => setTimeout(r, waitMs));
  }

  return { response: lastResponse, data: lastData };
}

function readJsonBody(req) {
  return new Promise((resolveBody, reject) => {
    let raw = '';

    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 10_000_000) {
        reject(new Error('Request body is too large.'));
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolveBody(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body.'));
      }
    });

    req.on('error', reject);
  });
}

async function buildOpenAiInput(question, documents) {
  const imageDocuments = documents.filter(doc => isImageDocument(doc)).slice(0, 3);
  const extractedTextSections = await extractBinaryTextSections(documents);
  const inlineTextSections = documents
    .filter(doc => typeof doc?.textExcerpt === 'string' && doc.textExcerpt.trim())
    .slice(0, 5)
    .map(doc => {
      return [
        `Document: ${doc.name}`,
        `Type: ${doc.mimeType}`,
        'Excerpt:',
        doc.textExcerpt.trim(),
      ].join('\n');
    });
  const textSections = [...inlineTextSections, ...extractedTextSections].slice(0, 6);

  const metadataSummary = documents.slice(0, 12).map(doc => {
    const sizeKb = typeof doc?.size === 'number' ? `${(doc.size / 1024).toFixed(1)} KB` : 'Unknown size';
    return `- ${doc.name} | ${doc.category || 'Uncategorized'} | ${doc.mimeType || 'unknown'} | ${sizeKb}`;
  });

  const prompt = [
    'You are assisting with bookkeeping and accounting documents.',
    'Answer only from the provided document context and metadata. If the context is insufficient, say that clearly.',
    'Be concise and practical. Mention when a response is based only on document metadata rather than document contents.',
    '',
    `User question: ${question}`,
    '',
    'Available documents:',
    metadataSummary.length ? metadataSummary.join('\n') : '- No documents provided.',
    '',
    textSections.length
      ? ['Extracted document content:', ...textSections].join('\n\n')
      : 'No text excerpts were available. Unsupported formats are currently sent as metadata only.',
  ].join('\n');

  return [
    {
      role: 'system',
      content: [
        {
          type: 'input_text',
          text: 'You are an accounting document assistant. Do not invent facts that are not present in the supplied materials.',
        },
      ],
    },
    {
      role: 'user',
      content: [
        { type: 'input_text', text: prompt },
        ...imageDocuments.map(doc => ({
          type: 'input_image',
          image_url: doc.dataUrl,
          detail: 'low',
        })),
      ],
    },
  ];
}

function isImageDocument(doc) {
  return typeof doc?.mimeType === 'string' && doc.mimeType.startsWith('image/') && typeof doc?.dataUrl === 'string';
}

async function extractBinaryTextSections(documents) {
  const sections = [];

  for (const doc of documents.slice(0, 4)) {
    if (typeof doc?.dataUrl !== 'string' || !doc.dataUrl.trim()) continue;

    const text = await extractDocumentText(doc);
    if (!text) continue;

    sections.push([
      `Document: ${doc.name}`,
      `Type: ${doc.mimeType}`,
      'Excerpt:',
      text,
    ].join('\n'));
  }

  return sections;
}

async function extractDocumentText(doc) {
  if (isPdfDocument(doc)) {
    return extractPdfText(doc.dataUrl);
  }

  if (isDocxDocument(doc)) {
    return extractDocxText(doc.dataUrl);
  }

  return null;
}

function isPdfDocument(doc) {
  return typeof doc?.mimeType === 'string'
    && (doc.mimeType === 'application/pdf' || /\.pdf$/i.test(doc.name || ''));
}

function isDocxDocument(doc) {
  return typeof doc?.mimeType === 'string'
    && (doc.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      || /\.docx$/i.test(doc.name || '')
      || extname(doc.name || '').toLowerCase() === '.docx');
}

async function extractPdfText(dataUrl) {
  let parser;

  try {
    const { buffer } = parseDataUrl(dataUrl);
    parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    return normalizeExtractedText(parsed?.text);
  } catch {
    return null;
  } finally {
    if (parser) {
      await parser.destroy().catch(() => null);
    }
  }
}

async function extractDocxText(dataUrl) {
  try {
    const { buffer } = parseDataUrl(dataUrl);
    const parsed = await mammoth.extractRawText({ buffer });
    return normalizeExtractedText(parsed?.value);
  } catch {
    return null;
  }
}

function parseDataUrl(dataUrl) {
  const parts = String(dataUrl).split(',');
  if (parts.length < 2) {
    throw new Error('Invalid data URL.');
  }

  return {
    buffer: Buffer.from(parts[1], 'base64'),
  };
}

function normalizeExtractedText(text) {
  if (typeof text !== 'string') return null;

  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return null;

  return normalized.slice(0, 6_000);
}

function extractOutputText(data) {
  if (typeof data?.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const parts = [];
  for (const item of data?.output || []) {
    for (const content of item?.content || []) {
      if (content?.type === 'output_text' && typeof content?.text === 'string') {
        parts.push(content.text.trim());
      }
    }
  }

  return parts.filter(Boolean).join('\n\n').trim();
}