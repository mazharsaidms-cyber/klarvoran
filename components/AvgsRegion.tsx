import { Breadcrumbs } from "./Breadcrumbs";
import { Button } from "./Button";
import { ContextGraphic } from "./ContextGraphic";
import { Eyebrow, Section } from "./Section";
import { avgsLinks } from "@/lib/avgs-links";
import { siteConfig } from "@/lib/site-config";

const regions = {
  frankfurt: {
    name: "Frankfurt am Main",
    intro: "Du suchst in Frankfurt Arbeit oder eine Ausbildung? Im Einzelcoaching übst du an einer echten Stellenanzeige, wie du deine Erfahrungen im Lebenslauf und im Gespräch zeigst.",
    title: "Von der Aushilfe zur Ausbildung im Verkauf",
    example: "Du wohnst in Höchst oder Zeilsheim und möchtest dich bei einem Frankfurter Betrieb bewerben. In der Anzeige steht „Kundenorientierung“. Was kannst du dazu aus deinem Praktikum erzählen?",
    outcome: "Wir wählen eine konkrete Situation aus, formulieren daraus einen Satz für deinen Lebenslauf und üben deine Antwort auf eine Rückfrage im Vorstellungsgespräch.",
    location: "Unsere Frankfurter Anschrift ist nur für Post und Verwaltung. Wenn dein Gutschein auf Frankfurt begrenzt ist, kläre mit deiner Vermittlungsfachkraft, ob eine Teilnahme in Kriftel möglich ist.",
    office: "Jobcenter Frankfurt am Main",
    url: "https://www.jc-frankfurt.de/",
    question: "„Mein Gutschein nennt Frankfurt. Kann ich damit in Kriftel oder online am Coaching teilnehmen?“",
  },
  district: {
    name: "Main-Taunus-Kreis",
    intro: "Du suchst von Hofheim, Kriftel oder Flörsheim aus einen Job, der zu deinem Alltag passt? Wir grenzen deine Suche ein und erstellen zusammen eine Bewerbung für eine passende Stelle.",
    title: "Welche Stellen erreichst du zum Schichtbeginn?",
    example: "Du startest in Flörsheim und findest zwei Stellen in Hofheim und Kriftel. Beide passen fachlich, aber eine Frühschicht beginnt um sechs Uhr. Wie entscheidest du, wo sich eine Bewerbung lohnt?",
    outcome: "Wir vergleichen Arbeitszeiten, Verbindungen und Anforderungen. Daraus entsteht eine Liste erreichbarer Arbeitgeber. Für eine ausgewählte Stelle passt du deinen Lebenslauf an.",
    location: "Für Termine in Kriftel besprechen wir vorab deinen Anfahrtsweg und mögliche Uhrzeiten. Melde dich bitte vor der Anreise, damit wir den Termin und den Raum bestätigen können.",
    office: "Kommunales Jobcenter Main-Taunus-Kreis",
    url: "https://www.mtk.org/kommunales-jobcenter",
    question: "„Kann ich das Coaching in Kriftel besuchen und welche Unterstützung für die Fahrt kann ich vor Beginn beantragen?“",
  },
};

export function AvgsRegion({ region, source }: { region: keyof typeof regions; source?: string | string[] }) {
  const info = regions[region];
  const links = avgsLinks(source);
  const place = siteConfig.presenceLocation;
  return (
    <>
      <Breadcrumbs items={[{ href: "/avgs", label: "AVGS" }, { href: avgsLinks()[region], label: info.name }]} />
      <Section tone="navy" spacing="hero" className="kv-hero">
        <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <Eyebrow tone="white">Persönliches Einzelcoaching</Eyebrow>
            <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">AVGS-Coaching für {region === "district" && "den "}{info.name}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">{info.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={links.redeem} onDark>AVGS einlösen</Button>
              <Button href={links.check} variant="secondary" onDark>Antrag vorbereiten</Button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/80">Kostenfrei bei passendem Gutschein und schriftlicher Bewilligung vor Beginn.</p>
          </div>
          <ContextGraphic variant={region === "district" ? "application" : "conversation"} title={region === "district" ? "Eine Stellenanzeige prüfen" : "Ein Bewerbungsgespräch üben"} className="mx-auto hidden w-full max-w-md lg:block" />
        </div>
      </Section>
      <Section spacing="compact">
        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Eyebrow>Beispiel aus dem Coaching</Eyebrow>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">{info.title}</h2>
            <p className="mt-4 leading-relaxed text-navy-600">{info.example}</p>
            <p className="mt-3 leading-relaxed text-navy-600">{info.outcome}</p>
            <Button href="/avgs#inhalte" variant="text" className="mt-3">Alle vier Coachingmodule ansehen →</Button>
          </div>
          <aside className="rounded-[var(--radius-lg)] bg-navy-50 p-6">
            <h2 className="text-xl font-bold">Präsenztermine in Kriftel</h2>
            <p className="mt-3 font-semibold">{place.name}<br />{place.street}, {place.zip} {place.city}</p>
            <p className="mt-3 leading-relaxed text-navy-600">{info.location}</p>
            <p className="mt-3 leading-relaxed text-navy-600">Ob du online oder hybrid teilnehmen kannst, prüfen wir anhand des Gutscheins und der Zulassung.</p>
          </aside>
        </div>
      </Section>
      <Section tone="tint" spacing="compact">
        <h2 className="text-2xl font-bold">Eine Frage für deinen Beratungstermin</h2>
        <blockquote className="mt-5 max-w-2xl border-l-4 border-btn-red pl-4 text-lg font-semibold">{info.question}</blockquote>
        <p className="mt-5 max-w-2xl leading-relaxed text-navy-600">
          Frag die Stelle, die deinen Gutschein ausgestellt hat. Falls du noch keinen AVGS hast, besprich dort zuerst deinen Unterstützungsbedarf. Die Entscheidung trifft deine Vermittlungsfachkraft.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Button href={info.url} external variant="text">{info.office} ↗</Button>
          <Button href="https://www.arbeitsagentur.de/aktivierungs-vermittlungsgutschein-avgs" external variant="text">AVGS bei der Agentur für Arbeit ↗</Button>
        </div>
      </Section>
    </>
  );
}
