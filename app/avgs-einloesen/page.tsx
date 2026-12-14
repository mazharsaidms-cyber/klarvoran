import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Button } from "@/components/Button";
import { Eyebrow, Section } from "@/components/Section";
import { VisualSteps } from "@/components/VisualSteps";
import { avgsLinks, type AvgsPageProps } from "@/lib/avgs-links";
import { institutionalDownloads } from "@/lib/content/downloads";
import { pageMetadata } from "@/lib/page-metadata";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "AVGS einlösen für Bewerbungscoaching",
  "Gutschein erhalten? Lass kostenlos prüfen, ob Ziel, Dauer und Region zum Einzelcoaching passen. In Kriftel oder online nach Prüfung und Bewilligung.",
  "/avgs-einloesen",
);

const checklist = [
  ["Förderziel", "Wofür ist der Gutschein ausgestellt?"],
  ["Gültigkeit", "Bis wann kannst du ihn nutzen?"],
  ["Dauer", "Wie lange darf das Coaching dauern?"],
  ["Region", "Wo darfst du teilnehmen?"],
];

export default async function RedeemPage({ searchParams }: AvgsPageProps) {
  const links = avgsLinks((await searchParams).kv_source);
  return (
    <>
      <Breadcrumbs items={[{ href: "/avgs", label: "AVGS" }, { href: "/avgs-einloesen", label: "Gutschein einlösen" }]} />
      <Section tone="navy" spacing="hero" className="kv-hero">
        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div>
            <Eyebrow tone="white">Kostenloses Erstgespräch</Eyebrow>
            <h1 className="mt-4 max-w-xl text-3xl font-bold leading-tight sm:text-4xl">AVGS für dein Bewerbungscoaching einlösen</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
              Du hast deinen Gutschein schon? Wir schauen gemeinsam, ob er zu deinem Ziel und unserem Einzelcoaching passt.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={links.appointment} onDark>Gutschein prüfen lassen</Button>
              <Button href={siteConfig.contact.phoneHref} variant="secondary" onDark>Direkt anrufen</Button>
            </div>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80">
              Für die Anfrage reichen Name und E-Mail. Bitte sende keine Dokumente mit. Wir besprechen die sichere Übergabe persönlich.
            </p>
          </div>
          <aside className="rounded-[var(--radius-lg)] border-t-4 border-logo-red bg-white p-6 text-navy shadow-card sm:p-8">
            <h2 className="text-xl font-bold">Leg deinen Gutschein bereit</h2>
            <dl className="mt-4 divide-y divide-navy-100">
              {checklist.map(([label, hint]) => (
                <div key={label} className="py-2.5">
                  <dt className="font-bold">{label}</dt>
                  <dd className="mt-0.5 text-sm text-navy-600">{hint}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </Section>
      <Section spacing="compact">
        <h2 className="mb-6 text-2xl font-bold sm:text-3xl">Wie geht es nach der Anfrage weiter?</h2>
        <VisualSteps steps={[
          { icon: "conversation", title: "Dein Ziel besprechen", text: "Sag uns, wobei du Unterstützung brauchst. Zum Beispiel bei Bewerbungen für eine Ausbildung oder bei der Vorbereitung auf ein Gespräch." },
          { icon: "document", title: "Gutschein abgleichen", text: "Wir prüfen auch, ob Präsenz in Kriftel, online oder eine Mischung möglich ist. Passt alles, bestätigen wir dir die Teilnahmemöglichkeit." },
          { icon: "calendar", title: "Bewilligung abwarten", text: "Gib die Bestätigung an deine Vermittlungsfachkraft weiter. Erst wenn Jobcenter oder Agentur für Arbeit die Teilnahme schriftlich bewilligt hat, starten wir. Dann ist das Coaching für dich kostenfrei." },
        ]} />
      </Section>
      <Section tone="tint" spacing="compact">
        <h2 className="text-2xl font-bold">Unterlagen für dein Beratungsgespräch</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-navy-600">
          Auf dem Maßnahmeblatt findest du Inhalte und Ablauf. Den offiziellen Eintrag findest du unter der Angebots-ID {siteConfig.measure.eventId}.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <a className="font-semibold underline underline-offset-4" href={institutionalDownloads.jobcenterFlyer.href} download>Maßnahmeblatt (PDF)</a>
          <Button href={siteConfig.measure.baHref} external variant="text">Angebot bei der Bundesagentur ansehen ↗</Button>
        </div>
        <p className="mt-6">Du hast noch keinen Gutschein? <a className="font-semibold underline underline-offset-4" href={links.check}>Persönlichen Antrag vorbereiten</a></p>
      </Section>
    </>
  );
}
