"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Briefcase,
  Download,
  Eye,
  ExternalLink,
  Loader2,
  Mail,
  MailWarning,
  NotebookPen,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { firstNameOf } from "@/lib/hiring-templates";
import CvViewer from "./CvViewer";
import NotesPanel from "./NotesPanel";
import StageForm from "./StageForm";
import { APPLICATION_STATUS, type ApplicationDetail } from "./types";

const kb = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const WORKPLACE = {
  ONSITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
} as const;

function jobContext(app: ApplicationDetail) {
  const { job } = app;
  const place = job.location.replace(/, Kenya$/, "");
  return {
    firstName: firstNameOf(app.name),
    jobTitle: job.title,
    startDate: job.startDate
      ? format(new Date(job.startDate), "d MMMM yyyy")
      : null,
    duration: job.duration,
    compensation: job.compensation,
    workplace: `${WORKPLACE[job.workplaceType]}, ${place}${job.officeAddress ? ` (${job.officeAddress})` : ""}`,
    interviewed: app.statusHistory.some((h) => h.status === "INTERVIEW"),
  };
}

export default function ApplicationDrawer({
  applicationId,
  onClose,
  onUpdated,
}: {
  applicationId: string | null;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const { data: session } = useSession();
  const [app, setApp] = useState<ApplicationDetail | null>(null);
  const [viewing, setViewing] = useState(false);
  const [openEmail, setOpenEmail] = useState<string | null>(null);
  // Kept across applicants, so during interviews you stay on Notes as you move between people
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    setApp(null);
    setViewing(false);
    if (!applicationId) return;
    fetch(`/api/admin/applications/${applicationId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setApp)
      .catch(() => toast.error("Could not load the application"));
  }, [applicationId]);

  const move = async (payload: {
    status: string;
    comment: string;
    email: { subject: string; body: string } | null;
  }) => {
    if (!app) return "No application";
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Could not update the application");
      setApp(data.application);
      onUpdated();
      if (payload.email && data.result?.emailError) {
        toast.warning(
          `Stage saved, but the email failed: ${data.result.emailError}`,
        );
      } else {
        toast.success(
          payload.email ? `Saved and emailed ${app.name}` : "Stage updated",
        );
      }
      return null;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not update the application";
      toast.error(message);
      return message;
    }
  };

  return (
    <Sheet
      open={applicationId != null}
      onOpenChange={(open) => !open && onClose()}
    >
      <SheetContent className="w-full sm:max-w-xl p-0 flex flex-col bg-white">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="text-primary-dark">
            {app?.name ?? "Application"}
          </SheetTitle>
        </SheetHeader>

        {!app ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="mb-5 grid w-full grid-cols-2">
                <TabsTrigger value="overview">
                  <UserRound className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="notes">
                  <NotebookPen className="h-4 w-4" />
                  Notes{app.notes.length > 0 && ` (${app.notes.length})`}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="notes" className="mt-0">
                <NotesPanel
                  key={app.id}
                  applicationId={app.id}
                  notes={app.notes}
                  myEmail={session?.user?.email ?? null}
                  onChange={(notes) => setApp({ ...app, notes })}
                />
              </TabsContent>

              <TabsContent value="overview" className="mt-0 space-y-6">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Briefcase className="w-4 h-4 text-gray-400" />
                  {app.job.title}
                  <Badge
                    variant="outline"
                    className={`${APPLICATION_STATUS[app.currentStatus].className} border ml-auto`}
                  >
                    {APPLICATION_STATUS[app.currentStatus].label}
                  </Badge>
                </div>

                <dl className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <a
                      href={`mailto:${app.email}`}
                      className="text-primary-dark hover:underline"
                    >
                      {app.email}
                    </a>
                  </div>
                  {app.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <a
                        href={`tel:${app.phone.replace(/[^\d+]/g, "")}`}
                        className="text-primary-dark hover:underline"
                      >
                        {app.phone}
                      </a>
                    </div>
                  )}
                  {[app.githubUrl, app.linkedinUrl]
                    .filter(Boolean)
                    .map((url) => (
                      <div key={url} className="flex items-center gap-2">
                        <ExternalLink className="w-4 h-4 text-gray-400" />
                        <a
                          href={url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-dark hover:underline"
                        >
                          {url!.replace(/^https:\/\/(www\.)?/, "")}
                        </a>
                      </div>
                    ))}
                </dl>

                {app.resume && (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-gray-900">
                        {app.resume.fileName}
                      </span>
                      <span className="block text-xs text-gray-500">
                        {kb(app.resume.size)}
                      </span>
                    </span>
                    <span className="flex shrink-0 gap-2">
                      <Button
                        size="sm"
                        onClick={() => setViewing(true)}
                        className="bg-primary-dark text-white hover:bg-primary-dark/90"
                      >
                        <Eye className="mr-1.5 h-4 w-4" />
                        View CV
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <a
                          href={`/api/admin/applications/${app.id}/resume`}
                          aria-label="Download CV"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      </Button>
                    </span>
                  </div>
                )}

                <div className="text-xs text-gray-500 space-y-1">
                  {app.source === "ADMIN" ? (
                    <p>
                      Added by {app.addedBy ?? "the team"} on{" "}
                      {format(new Date(app.createdAt), "d MMM yyyy, HH:mm")}
                    </p>
                  ) : (
                    <p>
                      Applied{" "}
                      {format(new Date(app.createdAt), "d MMM yyyy, HH:mm")}
                    </p>
                  )}
                  {app.consentAt && (
                    <p className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Consent to store their application given{" "}
                      {format(new Date(app.consentAt), "d MMM yyyy, HH:mm")}
                    </p>
                  )}
                  {app.source === "WEBSITE" && !app.emailSent && (
                    <p className="text-amber-700">
                      Application confirmation not sent
                      {app.emailError ? `: ${app.emailError}` : ""}
                    </p>
                  )}
                </div>

                <StageForm
                  key={app.id + app.currentStatus + app.statusHistory.length}
                  currentStatus={app.currentStatus}
                  context={{
                    ...jobContext(app),
                    senderName: session?.user?.name ?? "The CosmoBits team",
                  }}
                  onSubmit={move}
                />

                <div>
                  <p className="text-sm font-medium text-gray-800 mb-3">
                    History
                  </p>
                  <ol className="space-y-4 border-l border-gray-200 pl-4">
                    {[...app.statusHistory].reverse().map((h) => (
                      <li key={h.id} className="text-sm">
                        <span className="font-medium text-gray-900">
                          {APPLICATION_STATUS[h.status].label}
                        </span>
                        <span className="text-gray-400">
                          {" "}
                          · {format(new Date(h.createdAt), "d MMM yyyy, HH:mm")}
                        </span>
                        {h.updatedBy && (
                          <span className="text-gray-400">
                            {" "}
                            · {h.updatedBy}
                          </span>
                        )}
                        {h.comment && (
                          <p className="mt-1 text-gray-600 whitespace-pre-line">
                            {h.comment}
                          </p>
                        )}
                        {h.emailSubject && (
                          <div className="mt-2 rounded-md border border-gray-200 bg-gray-50">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenEmail(openEmail === h.id ? null : h.id)
                              }
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs"
                            >
                              {h.emailError ? (
                                <MailWarning className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                              ) : (
                                <Mail className="h-3.5 w-3.5 shrink-0 text-green-600" />
                              )}
                              <span className="truncate font-medium text-gray-800">
                                {h.emailSubject}
                              </span>
                              <span className="ml-auto shrink-0 text-gray-400">
                                {openEmail === h.id ? "Hide" : "Show"}
                              </span>
                            </button>
                            {h.emailError && (
                              <p className="px-3 pb-2 text-xs text-amber-700">
                                Not delivered: {h.emailError}
                              </p>
                            )}
                            {openEmail === h.id && h.emailBody && (
                              <div
                                className="border-t border-gray-200 px-3 py-2 text-xs text-gray-700 [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-2"
                                dangerouslySetInnerHTML={{
                                  __html: h.emailBody,
                                }}
                              />
                            )}
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              </TabsContent>
            </Tabs>

            {app.resume && (
              <CvViewer
                applicationId={app.id}
                applicantName={app.name}
                resume={app.resume}
                open={viewing}
                onOpenChange={setViewing}
              />
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
