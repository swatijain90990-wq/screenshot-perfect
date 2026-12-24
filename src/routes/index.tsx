import { createFileRoute } from "@tanstack/react-router";

import { Shell } from "@/components/growth/shell";
import { BRAND } from "@/lib/growth/nav";

const ABOUT = "Global SEO, revenue intelligence and autonomous lead generation in one place.";

export const Route = createFileRoute("/")({
  validateSearch: (search): { from?: "seo" | "leads" } => {
    const from = search["from"];
    return from === "seo" || from === "leads" ? { from } : {};
  },
  head: () => ({
    meta: [
      { title: BRAND },
      { name: "description", content: ABOUT },
      { property: "og:title", content: BRAND },
      { property: "og:description", content: ABOUT },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const { from } = Route.useSearch();
  return <Shell from={from} />;
}
