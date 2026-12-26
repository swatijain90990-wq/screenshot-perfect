import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { ErrorState } from "@/components/growth/kit";
import { Frame, Missing, Shell } from "@/components/growth/shell";
import { BRAND, find } from "@/lib/growth/nav";

export const Route = createFileRoute("/$m/$s/$p/$v")({
  // from: the main module System Health was opened from. r: the record a details sub-page opens on.
  validateSearch: (search): { from?: "seo" | "leads"; r?: number } => {
    const from = search["from"];
    const r = Number(search["r"]);
    return {
      ...(from === "seo" || from === "leads" ? { from } : {}),
      ...(search["r"] !== undefined && Number.isInteger(r) && r >= 0 ? { r } : {}),
    };
  },
  loader: ({ params }) => {
    if (!find(params)) throw notFound();
  },
  head: ({ params }) => {
    const at = find(params);
    const title = at ? `${at.page.name}: ${at.view.name} | ${BRAND}` : `Page not found | ${BRAND}`;
    const description = at?.page.about ?? "This page does not exist.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(at ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: Page,
  notFoundComponent: Missing,
  errorComponent: Broken,
});

function Page() {
  const at = find(Route.useParams());
  const { from, r } = Route.useSearch();
  if (!at) return <Missing />;
  return <Shell at={at} from={from} record={r} />;
}

function Broken({ reset }: ErrorComponentProps) {
  return (
    <Frame>
      <div className="grid h-full place-items-center p-6">
        <div className="w-full max-w-lg">
          <ErrorState onRetry={reset} />
        </div>
      </div>
    </Frame>
  );
}
