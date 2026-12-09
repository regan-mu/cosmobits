'use client';

import { useEffect, useState } from 'react';
import { Download, FileWarning, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

type Props = {
  applicationId: string;
  applicantName: string;
  resume: { fileName: string; mimeType: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** View a CV without downloading it: PDFs in the browser's viewer, .docx converted to HTML on the server. */
export default function CvViewer({ applicationId, applicantName, resume, open, onOpenChange }: Props) {
  const url = `/api/admin/applications/${applicationId}/resume`;
  const isPdf = resume.mimeType === 'application/pdf';
  const isDocx = resume.mimeType === DOCX;
  const [docx, setDocx] = useState<{ html?: string; error?: string } | null>(null);

  useEffect(() => {
    if (!open || !isDocx || docx) return;
    fetch(`${url}/preview`)
      .then(async (r) => {
        const data = await r.json();
        setDocx(r.ok ? { html: data.html } : { error: data.error || 'Preview failed' });
      })
      .catch(() => setDocx({ error: 'Preview failed' }));
  }, [open, isDocx, docx, url]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90vh] w-full flex-col gap-0 p-0 sm:max-w-5xl bg-white">
        <div className="flex items-center justify-between gap-4 border-b px-5 py-3 pr-12">
          <DialogTitle className="truncate text-base text-primary-dark">
            {applicantName} · <span className="font-normal text-gray-500">{resume.fileName}</span>
          </DialogTitle>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <a href={url}>
              <Download className="mr-1.5 h-4 w-4" />
              Download
            </a>
          </Button>
        </div>

        <div className="min-h-0 flex-1 bg-gray-100">
          {isPdf ? (
            <iframe src={`${url}?inline=1`} title={`CV: ${applicantName}`} className="h-full w-full border-0" />
          ) : isDocx && !docx ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : isDocx && docx?.html ? (
            <div className="h-full overflow-y-auto p-6">
              {/* Sanitised on the server (preview route) */}
              <article
                className="mx-auto max-w-[820px] bg-white px-12 py-10 text-[15px] leading-relaxed text-gray-800 shadow-sm [&_a]:text-blue-700 [&_a]:underline [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:font-semibold [&_img]:max-w-full [&_li]:mb-1 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_table]:mb-3 [&_table]:w-full [&_td]:border [&_td]:p-1.5 [&_th]:border [&_th]:p-1.5 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6"
                dangerouslySetInnerHTML={{ __html: docx.html }}
              />
              <p className="mx-auto mt-3 max-w-[820px] text-xs text-gray-500">
                Converted from Word, so layout and fonts may differ from the original. Download it to see it exactly.
              </p>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-gray-600">
              <FileWarning className="h-10 w-10 text-gray-400" />
              <p>{docx?.error ?? 'Old Word (.doc) files can’t be shown here.'}</p>
              <Button asChild className="bg-primary-dark text-white hover:bg-primary-dark/90">
                <a href={url}>
                  <Download className="mr-1.5 h-4 w-4" />
                  Download to view
                </a>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
