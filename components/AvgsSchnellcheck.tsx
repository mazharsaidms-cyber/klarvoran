"use client";

import { useEffect, useRef, useState } from "react";
import { submitAvgsCheck } from "@/app/avgs/actions";
import { useLeadForm } from "./useLeadForm";
import { evaluateAvgsCheck, type AvgsAnswers } from "@/lib/avgs-logic";
import { siteConfig } from "@/lib/site-config";
import { StepProgress } from "./StepProgress";
import { RadioGroupField, TextField, PrivacyNotice, HoneypotField } from "./form-fields";
import { Button } from "./Button";
import { StatusMessage } from "./StatusMessage";
import { NoScriptContact } from "./NoScriptContact";
import { AvgsAnfrageAssistent } from "./AvgsAnfrageAssistent";

const STEP_LABELS = ["AVGS-Status", "Situation", "Ergebnis & Kontakt"];

type DraftAnswers = Partial<AvgsAnswers>;

function hasAllAnswers(answers: DraftAnswers): answers is AvgsAnswers {
  return Boolean(answers.status && answers.traeger && answers.anliegen && answers.form);
}

export function AvgsSchnellcheck({ source }: { source?: "google_ads" }) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<DraftAnswers>({ form: "unsicher" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { state, formAction, pending, formRef, field } = useLeadForm(submitAvgsCheck);
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus();
    previousStep.current = step;
  }, [step]);

  const result = hasAllAnswers(answers) ? evaluateAvgsCheck(answers) : null;

  const canContinue =
    (step === 1 && Boolean(answers.status)) ||
    (step === 2 && Boolean(answers.traeger) && Boolean(answers.anliegen));

  function next() {
    if (!canContinue) return;
    setStep((s) => Math.min(s + 1, 3));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 1));
  }

  if (state.status === "success" || state.status === "dev-success") {
    return (
      <div className="rounded-[var(--radius-lg)] border border-navy-100 bg-white p-6 sm:p-8">
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold text-navy outline-none">
          {state.status === "dev-success" ? "Testanfrage verarbeitet." : "Danke, deine Angaben sind bei uns angekommen."}
        </h2>
        <div className="mt-4">
          <StatusMessage state={state} />
        </div>
        <p className="mt-4 text-sm text-navy-600">
          Du erreichst uns in der Zwischenzeit auch direkt telefonisch unter{" "}
          <a href={siteConfig.contact.phoneHref} className="font-semibold text-navy underline underline-offset-2">
            {siteConfig.contact.phoneDisplay}
          </a>{" "}
          oder per{" "}
          <a href={siteConfig.contact.whatsappHref()} className="font-semibold text-navy underline underline-offset-2">
            WhatsApp
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius-lg)] border border-navy-100 bg-white p-6 sm:p-8">
      <NoScriptContact />
      <StepProgress current={step} total={3} labels={STEP_LABELS} />

      {step === 1 && (
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold text-navy outline-none">
            Hast du bereits einen AVGS?
          </h2>
          <p className="mt-2 text-sm text-navy-600">
            Der Aktivierungs- und Vermittlungsgutschein wird von Jobcenter oder Agentur für Arbeit ausgestellt.
          </p>
          <div className="mt-5">
            <RadioGroupField
              legend="Dein AVGS-Status"
              name="status"
              required
              value={answers.status}
              onChange={(v) => setAnswers((a) => ({ ...a, status: v as AvgsAnswers["status"] }))}
              options={[
                { value: "hat_avgs", label: "Ich habe bereits einen AVGS" },
                { value: "moechte_beantragen", label: "Ich möchte einen beantragen" },
                { value: "unsicher", label: "Ich bin unsicher" },
              ]}
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold text-navy outline-none">
            Wer ist zuständig und wobei brauchst du Unterstützung?
          </h2>
          <div className="mt-5">
            <RadioGroupField
              legend="Zuständige Stelle"
              name="traeger"
              required
              value={answers.traeger}
              onChange={(v) => setAnswers((a) => ({ ...a, traeger: v as AvgsAnswers["traeger"] }))}
              options={[
                { value: "jobcenter", label: "Jobcenter" },
                { value: "arbeitsagentur", label: "Agentur für Arbeit" },
                { value: "andere_unsicher", label: "Andere / unsicher" },
              ]}
            />
          </div>
          <div className="mt-7 border-t border-navy-100 pt-6">
            <RadioGroupField
              legend="Dein Anliegen"
              name="anliegen"
              required
              value={answers.anliegen}
              onChange={(v) => setAnswers((a) => ({ ...a, anliegen: v as AvgsAnswers["anliegen"] }))}
              options={[
                { value: "bewerbungsunterlagen", label: "Bewerbungsunterlagen" },
                { value: "berufliche_orientierung", label: "Berufliche Orientierung" },
                { value: "ausbildungsplatz", label: "Ausbildungsplatz finden" },
                { value: "vorstellungsgespraech", label: "Vorstellungsgespräch" },
                { value: "anderes", label: "Etwas anderes" },
              ]}
            />
          </div>
        </div>
      )}

      {step === 3 && result && hasAllAnswers(answers) && (
        <div className="space-y-5">
          <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold text-navy outline-none">
            {result.headline}
          </h2>
          <p className="text-sm leading-relaxed text-navy-600">{result.message}</p>
          <p className="text-xs italic text-navy-600/80">{result.disclaimer}</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Button href={source && result.primaryCtaHref.startsWith("/termin")
              ? `${result.primaryCtaHref}${result.primaryCtaHref.includes("?") ? "&" : "?"}kv_source=google_ads`
              : result.primaryCtaHref}>{result.primaryCtaLabel}</Button>
            {result.secondaryCtaHref && result.secondaryCtaLabel && (
              <Button
                href={result.secondaryCtaHref === "whatsapp" ? siteConfig.contact.whatsappHref() :
                  source && result.secondaryCtaHref === "/termin" ? "/termin?kv_source=google_ads" : result.secondaryCtaHref}
                external={result.secondaryCtaHref === "whatsapp"}
                variant="text"
              >
                {result.secondaryCtaLabel} →
              </Button>
            )}
          </div>

          {answers.status !== "hat_avgs" && <details className="rounded-[var(--radius-md)] border border-navy-100 bg-navy-50 p-4 sm:p-5">
            <summary className="cursor-pointer font-semibold text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">AVGS-Antrag erstellen und als PDF speichern</summary>
            <AvgsAnfrageAssistent need={answers.anliegen} traeger={answers.traeger} />
          </details>}

          <details className="rounded-[var(--radius-md)] border border-navy-100 p-4 sm:p-5" open={state.status === "error" || state.status === "rate-limited" ? true : undefined}>
            <summary className="cursor-pointer font-semibold text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Rückruf oder Antwort anfragen</summary>
          <form ref={formRef} action={formAction} className="mt-5 space-y-5 border-t border-navy-100 pt-5" aria-busy={pending}>

            <input type="hidden" name="status" value={answers.status} />
            <input type="hidden" name="traeger" value={answers.traeger} />
            <input type="hidden" name="anliegen" value={answers.anliegen} />
            <input type="hidden" name="format" value={answers.form} />
            {source && <input type="hidden" name="source" value={source} />}
            <HoneypotField />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="name" {...field("name")}
                label="Name"
                required
                autoComplete="name"
                error={state.fieldErrors?.name}
              />
              <TextField
                id="email" {...field("email")}
                label="E-Mail"
                type="email"
                required
                autoComplete="email"
                error={state.fieldErrors?.email}
              />
              <TextField
                id="phone" {...field("phone")}
                label="Telefon (optional)"
                type="tel"
                autoComplete="tel"
                wrapperClassName="sm:col-span-2"
                error={state.fieldErrors?.phone}
              />
            </div>

            <p className="text-xs text-navy-600">Mit * gekennzeichnete Felder sind Pflichtfelder.</p>
            <PrivacyNotice />
            <StatusMessage state={state} />

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <Button type="button" variant="ghost" onClick={back} disabled={pending}>
                Zurück
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Wird gesendet…" : "Angaben senden"}
              </Button>
            </div>
          </form>
          </details>
        </div>
      )}

      {step < 3 && (
        <div className="mt-8 flex justify-between border-t border-navy-100 pt-6">
          <Button type="button" variant="ghost" onClick={back} disabled={step === 1}>
            Zurück
          </Button>
          <Button type="button" onClick={next} disabled={!canContinue}>
            Weiter
          </Button>
        </div>
      )}
    </div>
  );
}
