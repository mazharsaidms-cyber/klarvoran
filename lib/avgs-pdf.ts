import { PDFDocument, PageSizes, StandardFonts, rgb, type PDFFont } from "pdf-lib";

const [width, height] = PageSizes.A4;
const margin = 60;
const column = width - 2 * margin;
const navy = rgb(0.10, 0.15, 0.21);
const muted = rgb(0.32, 0.38, 0.45);

function wrap(text: string, font: PDFFont, size: number) {
  const lines: string[] = [];
  let line = "";
  const fits = (value: string) => font.widthOfTextAtSize(value, size) <= column;
  for (const word of text.split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (fits(next)) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const char of word) {
      if (!fits(line + char)) {
        lines.push(line);
        line = "";
      }
      line += char;
    }
  }
  return [...lines, line];
}

// Only the final edited letter is used. No form fields, network or persistent storage.
export async function buildAvgsPdf(draft: string) {
  const text = draft.trim().normalize("NFC");
  if (!text) throw new Error("empty draft");
  const pdf = await PDFDocument.create();
  pdf.setTitle("Antrag auf einen Aktivierungs- und Vermittlungsgutschein");
  pdf.setLanguage("de-DE");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "long" }).format(new Date());
  let page = pdf.addPage(PageSizes.A4);
  let y = height - 90;
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) { y -= 7; continue; }
    const subject = index === 0 && raw.startsWith("Betreff:");
    const size = subject ? 14 : 11;
    const font = subject ? bold : regular;
    const leading = subject ? 19 : 15;
    // Keep a short paragraph and the closing salutation together.
    const lines = wrap(raw.trim(), font, size);
    const reserve = raw.startsWith("Mit freundlichen") ? 4 : Math.min(3, lines.length);
    for (const [i, line] of lines.entries()) {
      if (y - (i === 0 ? reserve - 1 : 0) * leading < 70) {
        page = pdf.addPage(PageSizes.A4);
        y = height - 90;
      }
      page.drawText(line, { x: margin, y, font, size, color: navy });
      y -= leading;
    }
    if (subject) y -= 6;
  }
  for (const [i, sheet] of pdf.getPages().entries()) {
    sheet.drawText("AVGS   /   Einzelcoaching", { x: margin, y: height - 48, size: 10, font: bold, color: muted });
    sheet.drawText(date, { x: width - margin - regular.widthOfTextAtSize(date, 10), y: height - 48, size: 10, font: regular, color: muted });
    sheet.drawLine({ start: { x: margin, y: height - 60 }, end: { x: width - margin, y: height - 60 }, color: navy, thickness: 1 });
    const footer = "Seite " + (i + 1) + " von " + pdf.getPageCount();
    sheet.drawText(footer, { x: width - margin - regular.widthOfTextAtSize(footer, 9), y: 38, font: regular, size: 9, color: muted });
  }
  return pdf.save();
}
