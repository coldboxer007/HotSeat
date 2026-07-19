import { createRequire } from 'node:module';
import path from 'node:path';
import type { Request } from 'express';
import { normalizeText } from './text';

// pdf-parse@1's package entrypoint runs a debug fixture when loaded through ESM.
// Requiring its library entry directly avoids that side effect while preserving its API.
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js') as typeof import('pdf-parse');

const PDF_MIME_TYPES = new Set(['application/pdf', 'application/x-pdf']);
const TEXT_MIME_TYPES = new Set([
  'text/plain',
  'text/markdown',
  'application/text',
]);

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_DOCUMENT_CHARACTERS = 120_000;

export interface ParsedDocument {
  text: string;
  name: string;
}

type MulterFiles = Record<string, Express.Multer.File[]>;

export function fileFilter(
  _request: Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile?: boolean) => void,
): void {
  const extension = path.extname(file.originalname).toLowerCase();
  const allowedExtension = extension === '.pdf' || extension === '.txt' || extension === '.md';
  const allowedMime = PDF_MIME_TYPES.has(file.mimetype) || TEXT_MIME_TYPES.has(file.mimetype);
  const allowedGenericMime = file.mimetype === 'application/octet-stream' && allowedExtension;
  if (!allowedExtension && !allowedMime && !allowedGenericMime) {
    callback(new UnsupportedDocumentError('Only PDF, TXT, and Markdown documents are supported.'));
    return;
  }
  callback(null, true);
}

export function findUploadedFile(
  files: MulterFiles | Express.Multer.File[] | undefined,
  fieldNames: string[],
): Express.Multer.File | undefined {
  if (!files) return undefined;
  if (Array.isArray(files)) return files.find((file) => fieldNames.includes(file.fieldname));

  for (const fieldName of fieldNames) {
    const file = files[fieldName]?.[0];
    if (file) return file;
  }
  return undefined;
}

export async function parseDocumentInput(
  pastedText: unknown,
  file: Express.Multer.File | undefined,
  fallbackName: string,
): Promise<ParsedDocument> {
  const explicitText = normalizeText(pastedText, MAX_DOCUMENT_CHARACTERS);
  if (explicitText) {
    return {
      text: explicitText,
      name: file ? safeFileName(file.originalname) : fallbackName,
    };
  }
  if (!file) return { text: '', name: fallbackName };

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UnsupportedDocumentError('Document exceeds the 8 MB upload limit.');
  }

  const extension = path.extname(file.originalname).toLowerCase();
  const isPdf = PDF_MIME_TYPES.has(file.mimetype) || extension === '.pdf';
  let extracted = '';

  if (isPdf) {
    if (file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new UnsupportedDocumentError('The uploaded PDF has an invalid file signature.');
    }
    try {
      const parsed = await pdfParse(file.buffer, { max: 0 });
      extracted = parsed.text;
    } catch {
      throw new UnsupportedDocumentError(
        'The PDF could not be read. It may be encrypted, image-only, or malformed.',
      );
    }
  } else {
    if (file.buffer.includes(0)) {
      throw new UnsupportedDocumentError('The uploaded text document appears to be binary.');
    }
    extracted = file.buffer.toString('utf8');
  }

  const text = normalizeText(extracted, MAX_DOCUMENT_CHARACTERS);
  if (!text) {
    throw new UnsupportedDocumentError(
      'No readable text was found. For scanned PDFs, paste the text instead.',
    );
  }

  return { text, name: safeFileName(file.originalname) };
}

export class UnsupportedDocumentError extends Error {
  readonly code = 'UNSUPPORTED_DOCUMENT';

  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedDocumentError';
  }
}

function safeFileName(value: string): string {
  return path.basename(value).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 180) || 'Document';
}
