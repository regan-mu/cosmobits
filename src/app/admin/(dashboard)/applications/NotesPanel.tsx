"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { format } from "date-fns";
import { toast } from "sonner";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  APPLICATION_STATUS,
  NOTE_KIND,
  type ApplicationNote,
  type NoteKindKey,
} from "./types";

const RichTextEditor = dynamic(
  () => import("@/components/editor/RichTextEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-40 rounded-lg border border-gray-200 bg-gray-50 animate-pulse" />
    ),
  },
);

/** Styles for the sanitised note HTML */
export const NOTE_PROSE =
  "text-sm text-gray-700 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:ml-5 [&_ul]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_li]:mb-1 [&_h2]:font-semibold [&_h3]:font-semibold [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gray-200 [&_blockquote]:pl-3";

const KINDS = Object.entries(NOTE_KIND) as [
  NoteKindKey,
  { label: string; className: string },
][];
const isEmpty = (html: string) => !html.replace(/<[^>]*>/g, "").trim();

function KindPicker({
  value,
  onChange,
}: {
  value: NoteKindKey;
  onChange: (kind: NoteKindKey) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="radiogroup"
      aria-label="Note type"
    >
      {KINDS.map(([kind, { label }]) => (
        <button
          key={kind}
          type="button"
          role="radio"
          aria-checked={value === kind}
          onClick={() => onChange(kind)}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            value === kind
              ? "border-primary-dark bg-primary-dark text-white"
              : "border-gray-200 text-gray-600 hover:border-gray-300"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * Notes on an applicant, separate from stage changes: CV review, interview questions,
 * notes taken during the interview. The unsaved draft is kept in this browser so
 * closing the drawer mid-interview doesn't lose it.
 */
export default function NotesPanel({
  applicationId,
  notes,
  myEmail,
  onChange,
}: {
  applicationId: string;
  notes: ApplicationNote[];
  myEmail: string | null;
  onChange: (notes: ApplicationNote[]) => void;
}) {
  const draftKey = `cb-note-draft:${applicationId}`;
  const [kind, setKind] = useState<NoteKindKey>("NOTE");
  const [body, setBody] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<NoteKindKey | "ALL">("ALL");
  const [editing, setEditing] = useState<{
    id: string;
    kind: NoteKindKey;
    body: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Restore this applicant's unsaved draft
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      setKind(saved?.kind ?? "NOTE");
      setBody(saved?.body ?? "");
    } catch {
      setKind("NOTE");
      setBody("");
    }
    setEditorKey((k) => k + 1);
  }, [draftKey]);

  useEffect(() => {
    if (isEmpty(body)) localStorage.removeItem(draftKey);
    else localStorage.setItem(draftKey, JSON.stringify({ kind, body }));
  }, [draftKey, kind, body]);

  const counts = useMemo(() => {
    const c: Partial<Record<NoteKindKey, number>> = {};
    for (const n of notes) c[n.kind] = (c[n.kind] ?? 0) + 1;
    return c;
  }, [notes]);
  const shown =
    filter === "ALL" ? notes : notes.filter((n) => n.kind === filter);

  const request = async (url: string, method: string, payload?: unknown) => {
    const res = await fetch(url, {
      method,
      headers: payload ? { "Content-Type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    return data;
  };

  const add = async () => {
    if (isEmpty(body)) return;
    setSaving(true);
    try {
      const note: ApplicationNote = await request(
        `/api/admin/applications/${applicationId}/notes`,
        "POST",
        { kind, body },
      );
      onChange([note, ...notes]);
      setBody("");
      setEditorKey((k) => k + 1);
      localStorage.removeItem(draftKey);
      toast.success("Note saved");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save the note",
      );
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async () => {
    if (!editing || isEmpty(editing.body)) return;
    setBusyId(editing.id);
    try {
      const note: ApplicationNote = await request(
        `/api/admin/applications/${applicationId}/notes/${editing.id}`,
        "PATCH",
        {
          kind: editing.kind,
          body: editing.body,
        },
      );
      onChange(notes.map((n) => (n.id === note.id ? note : n)));
      setEditing(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save the note",
      );
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this note? This cannot be undone.")) return;
    setBusyId(id);
    try {
      await request(
        `/api/admin/applications/${applicationId}/notes/${id}`,
        "DELETE",
      );
      onChange(notes.filter((n) => n.id !== id));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete the note",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-gray-200 p-4 space-y-3">
        <p className="text-sm font-medium text-gray-800">Add a note</p>
        <KindPicker value={kind} onChange={setKind} />
        <RichTextEditor
          key={editorKey}
          value={body}
          onChange={setBody}
          placeholder={
            kind === "QUESTION"
              ? "Questions to ask, e.g. from their CV…"
              : "Write a note…"
          }
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            Internal only. Drafts are kept on this computer until saved.
          </p>
          <Button
            onClick={add}
            disabled={saving || isEmpty(body)}
            className="bg-primary-dark hover:bg-primary-dark/90 text-white shrink-0"
          >
            {saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
            Save note
          </Button>
        </div>
      </div>

      {notes.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Show">
          {[
            ["ALL", `All (${notes.length})`] as const,
            ...KINDS.filter(([k]) => counts[k]).map(
              ([k, v]) => [k, `${v.label} (${counts[k]})`] as const,
            ),
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                filter === value
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {notes.length === 0 ? (
        <p className="text-sm text-gray-500">
          No notes yet. Use them for CV review, the questions you want to ask,
          and notes during the interview.
        </p>
      ) : (
        <ol className="space-y-3">
          {shown.map((note) => {
            const mine = myEmail != null && note.authorEmail === myEmail;
            const isEditing = editing?.id === note.id;
            return (
              <li
                key={note.id}
                className="rounded-lg border border-gray-200 p-4"
              >
                <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
                  <Badge
                    variant="outline"
                    className={`${NOTE_KIND[note.kind].className} border`}
                  >
                    {NOTE_KIND[note.kind].label}
                  </Badge>
                  <span>{note.authorName ?? note.authorEmail}</span>
                  <span>
                    · {format(new Date(note.createdAt), "d MMM yyyy, HH:mm")}
                  </span>
                  <span>· while {APPLICATION_STATUS[note.stage].label}</span>
                  {note.editedAt && (
                    <span>
                      · edited {format(new Date(note.editedAt), "d MMM, HH:mm")}
                    </span>
                  )}
                  {mine && !isEditing && (
                    <span className="ml-auto flex gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: note.id,
                            kind: note.kind,
                            body: note.body,
                          })
                        }
                        className="rounded p-1 hover:bg-gray-100"
                        aria-label="Edit note"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(note.id)}
                        disabled={busyId === note.id}
                        className="rounded p-1 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <KindPicker
                      value={editing.kind}
                      onChange={(k) => setEditing({ ...editing, kind: k })}
                    />
                    <RichTextEditor
                      value={editing.body}
                      onChange={(b) => setEditing({ ...editing, body: b })}
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={saveEdit}
                        disabled={busyId === note.id || isEmpty(editing.body)}
                        className="bg-primary-dark hover:bg-primary-dark/90 text-white"
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={NOTE_PROSE}
                    dangerouslySetInnerHTML={{ __html: note.body }}
                  />
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
