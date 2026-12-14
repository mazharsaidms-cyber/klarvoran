export type AvgsPageProps = { searchParams: Promise<{ kv_source?: string | string[] }> };

// Only forward the existing campaign marker, never individual identifiers.
export function avgsLinks(source?: string | string[]) {
  const ads = source === "google_ads";
  const suffix = ads ? "?kv_source=google_ads" : "";
  return {
    redeem: "/avgs-einloesen" + suffix,
    check: "/avgs" + suffix + "#schnellcheck",
    frankfurt: "/avgs-coaching-frankfurt" + suffix,
    district: "/avgs-coaching-main-taunus-kreis" + suffix,
    appointment: "/termin?avgs=ja" + (ads ? "&kv_source=google_ads" : ""),
  };
}
