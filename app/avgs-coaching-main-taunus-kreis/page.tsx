import { AvgsRegion } from "@/components/AvgsRegion";
import { avgsLinks, type AvgsPageProps } from "@/lib/avgs-links";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "AVGS-Coaching im Main-Taunus-Kreis",
  "Jobcoaching für Hofheim, Kriftel und Flörsheim. Erreichbare Stellen finden, die Bewerbung anpassen und die Teilnahme in Kriftel mit deinem AVGS klären.",
  avgsLinks().district,
);

export default async function DistrictPage({ searchParams }: AvgsPageProps) {
  return <AvgsRegion region="district" source={(await searchParams).kv_source} />;
}
