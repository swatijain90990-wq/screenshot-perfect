import { createFileRoute, notFound, Link, type ErrorComponentProps } from "@tanstack/react-router";

import { ErrorState } from "@/components/growth/kit";
import { Frame, Shell } from "@/components/growth/shell";
import { Button } from "@/components/ui/button";
import { BRAND, find } from "@/lib/growth/nav";

export const Route = createFileRoute("/$m/$s/$p/$v")({
  validateSearch: (search): { from?: "seo" | "leads" } => {
    const from = search["from"];
    return from === "seo" || from === "leads" ? { from } : {};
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
  const { from } = Route.useSearch();
  if (!at) return <Missing />;
  return <Shell at={at} from={from} />;
}

function Missing() {
  return (
    <Frame>
      <div className="grid h-full place-items-center p-6">
        <div className="glass max-w-md rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-semibold">This page does not exist</h1>
          <p className="mt-2 text-muted-foreground">The address does not match any module, page or sub-page.</p>
          <Button asChild className="mt-6">
            <Link to="/" search={{}}>Go to the start</Link>
          </Button>
        </div>
      </div>
    </Frame>
  );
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
