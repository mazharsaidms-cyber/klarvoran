import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { buildAvgsPdf } from "./avgs-pdf";

test("PDF renders German text on A4 and paginates long edits", async () => {
  const letter = "Betreff: Antrag für ein Coaching\n\nGrüße aus Höchst\nMüller";
  const pdf = await PDFDocument.load(await buildAvgsPdf(letter));
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(Math.round(pdf.getPage(0).getWidth()), 595);
  const long = await PDFDocument.load(await buildAvgsPdf(letter + "\n" + "W".repeat(4500)));
  assert.ok(long.getPageCount() >= 2);
});

test("blank letters and unsupported characters never produce misleading PDFs", async () => {
  await assert.rejects(buildAvgsPdf("  "));
  await assert.rejects(buildAvgsPdf("نام"));
});
