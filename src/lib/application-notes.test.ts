import { describe, expect, it } from "vitest";
import { parseNote } from "./application-notes";

describe("parseNote", () => {
  it("keeps formatting and strips anything unsafe", () => {
    const note = parseNote({
      kind: "QUESTION",
      body: "<ul><li><strong>Ask</strong> about the RAG project</li></ul><script>alert(1)</script><img src=x onerror=alert(1)>",
    });
    expect(note).toEqual({
      kind: "QUESTION",
      body: "<ul><li><strong>Ask</strong> about the RAG project</li></ul>",
    });
  });

  it("refuses empty notes and unknown types", () => {
    expect(parseNote({ kind: "NOTE", body: "<p> </p>" })).toEqual({
      error: "The note is empty",
    });
    expect("error" in parseNote({ kind: "SECRET", body: "<p>x</p>" })).toBe(
      true,
    );
    expect("error" in parseNote(null)).toBe(true);
  });
});
