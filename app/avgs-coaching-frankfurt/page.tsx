import { AvgsRegion } from "@/components/AvgsRegion";
import { avgsLinks, type AvgsPageProps } from "@/lib/avgs-links";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "AVGS-Coaching für Frankfurt am Main",
  "Bewerbung und Vorstellungsgespräch üben. So klärst du aus Frankfurt, ob dein Gutschein Einzelcoaching in Kriftel oder online ermöglicht.",
  avgsLinks().frankfurt,
);

export default async function FrankfurtPage({ searchParams }: AvgsPageProps) {
  return <AvgsRegion region="frankfurt" source={(await searchParams).kv_source} />;
}
