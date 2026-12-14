"use client";

import { useState } from "react";
import { institutionalDownloads } from "@/lib/content/downloads";
import { Button } from "./Button";

function printLetter(text: string) {
  const letter = document.createElement("article");
  letter.className = "kv-print-letter";
  letter.textContent = text;
  document.body.appendChild(letter);
  const cleanup = () => letter.remove();
  window.addEventListener("afterprint", cleanup, { once: true });
  try {
    window.print();
  } catch {
    cleanup();
    window.removeEventListener("afterprint", cleanup);
  }
}

export function AvgsExport({ draft, stale }: { draft: string; stale: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const incomplete = /\[[^\]]+\]/.test(draft);
  const disabled = busy || stale || incomplete || !draft.trim();

  async function download() {
    setBusy(true);
    setError(false);
    try {
      const { buildAvgsPdf } = await import("@/lib/avgs-pdf");
      const bytes = await buildAvgsPdf(draft);
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.download = "AVGS-Antrag.pdf";
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      // The standard PDF fonts cannot represent every script. Never replace names silently.
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      {incomplete && <p role="status" className="text-sm font-semibold text-navy">Ersetze vor dem Export alle Platzhalter in eckigen Klammern, auch deinen Namen.</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={download} disabled={disabled}>{busy ? "PDF wird erstellt …" : "Antrag als PDF speichern"}</Button>
        <Button type="button" onClick={() => printLetter(draft)} disabled={disabled} variant="secondary">Antrag drucken</Button>
      </div>
      {error && <p role="alert" className="text-sm text-navy">Der direkte PDF-Export ist fehlgeschlagen. Das kann an Sonderzeichen liegen. Wähle „Antrag drucken“ und dann „Als PDF speichern“.</p>}
      <a href={institutionalDownloads.jobcenterFlyer.href} download className="inline-block text-sm font-semibold text-navy underline underline-offset-4">Maßnahmeblatt als separate Anlage herunterladen (PDF)</a>
    </div>
  );
}
