import { describe, expect, it, vi } from "vitest";
import {
  NCERT_BOOKS,
  looksLikePdf,
  ncertBook,
  ncertBookForSubject,
  ncertBooksForGrade,
  ncertChapterUrl,
} from "@/lib/ncert/catalogue";

vi.mock("server-only", () => ({}));

describe("NCERT catalogue", () => {
  it("lists Class 10 Science (13 chapters) and Maths (14 chapters)", () => {
    const books = ncertBooksForGrade("10");
    expect(books.map((b) => [b.subject, b.chapters.length])).toEqual([
      ["Science", 13],
      ["Mathematics", 14],
    ]);
  });

  it("numbers chapters 1..n without gaps and keys are unique", () => {
    for (const b of NCERT_BOOKS) expect(b.chapters.map((c) => c.number)).toEqual(b.chapters.map((_, i) => i + 1));
    expect(new Set(NCERT_BOOKS.map((b) => b.key)).size).toBe(NCERT_BOOKS.length);
  });

  it("builds official ncert.nic.in URLs with two-digit chapter numbers", () => {
    const sci = ncertBook("class-10-science")!;
    expect(ncertChapterUrl(sci, 1)).toBe("https://ncert.nic.in/textbook/pdf/jesc101.pdf");
    expect(ncertChapterUrl(ncertBook("class-10-maths")!, 14)).toBe("https://ncert.nic.in/textbook/pdf/jemh114.pdf");
  });

  it("matches a subject back to its book, ignoring case", () => {
    expect(ncertBookForSubject({ grade: "10", subject: "science", textbook: "Science " })?.key).toBe("class-10-science");
    expect(ncertBookForSubject({ grade: "9", subject: "Science", textbook: "Exploration" })).toBeUndefined();
  });

  it("recognises PDFs by their signature", () => {
    expect(looksLikePdf(new TextEncoder().encode("%PDF-1.7\n..."))).toBe(true);
    expect(looksLikePdf(new TextEncoder().encode("<!DOCTYPE html>"))).toBe(false);
  });
});

describe("caIssuersUrl", () => {
  it("reads the CA Issuers address from a certificate's access info", async () => {
    const { caIssuersUrl } = await import("@/lib/ncert/fetch");
    expect(caIssuersUrl("OCSP - URI:http://ocsp.example.com\nCA Issuers - URI:http://crt.example.com/ca.crt\n")).toBe(
      "http://crt.example.com/ca.crt",
    );
    expect(caIssuersUrl("OCSP - URI:http://ocsp.example.com")).toBeNull();
    expect(caIssuersUrl(undefined)).toBeNull();
  });
});
