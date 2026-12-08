import { createHash } from 'node:crypto';
import prisma from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';

/**
 * CV storage. For now the bytes live in Postgres (ResumeFile); this module is
 * the only code that touches that table, so moving CVs to object storage
 * later means changing this file and swapping `data` for a storage key.
 */

/** Vercel rejects request bodies over 4.5 MB, so the file must stay under that with the form fields. */
export const MAX_RESUME_BYTES = 4 * 1024 * 1024;

const TYPES = {
  pdf: { mime: 'application/pdf', ext: '.pdf' },
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: '.docx' },
  doc: { mime: 'application/msword', ext: '.doc' },
} as const;

export type ValidResume = {
  bytes: Uint8Array<ArrayBuffer>;
  fileName: string;
  mimeType: string;
  size: number;
  sha256: string;
};

export type ResumeError = 'missing' | 'too_large' | 'wrong_type';

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((b, i) => bytes[i] === b);
}

/** Work out the type from the file's first bytes, not its name or the browser's MIME type. */
function sniff(bytes: Uint8Array, name: string): keyof typeof TYPES | null {
  const ext = name.toLowerCase().split('.').pop();
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return 'pdf'; // %PDF
  // DOCX is a zip; only accept it when the name says .docx, so other zips are refused
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) && ext === 'docx') return 'docx';
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) && ext === 'doc') return 'doc';
  return null;
}

function cleanFileName(name: string, ext: string) {
  const base = name
    .replace(/\.[^.]*$/, '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
  return `${base || 'cv'}${ext}`;
}

export async function validateResume(file: File | null): Promise<ValidResume | { error: ResumeError }> {
  if (!file || file.size === 0) return { error: 'missing' };
  if (file.size > MAX_RESUME_BYTES) return { error: 'too_large' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes, file.name);
  if (!type) return { error: 'wrong_type' };
  return {
    bytes,
    fileName: cleanFileName(file.name, TYPES[type].ext),
    mimeType: TYPES[type].mime,
    size: bytes.byteLength,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  };
}

export async function saveResume(tx: Prisma.TransactionClient, applicationId: string, file: ValidResume) {
  await tx.resumeFile.create({
    data: {
      applicationId,
      fileName: file.fileName,
      mimeType: file.mimeType,
      size: file.size,
      sha256: file.sha256,
      data: file.bytes,
    },
  });
}

/** Metadata only, for lists and the admin drawer. */
export async function getResumeInfo(applicationId: string) {
  return prisma.resumeFile.findUnique({
    where: { applicationId },
    select: { fileName: true, mimeType: true, size: true, sha256: true },
  });
}

export async function getResume(applicationId: string) {
  return prisma.resumeFile.findUnique({
    where: { applicationId },
    select: { fileName: true, mimeType: true, size: true, data: true },
  });
}
