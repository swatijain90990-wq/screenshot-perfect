import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight } from "lucide-react";

import { Pill } from "@/components/growth/kit";
import { Frame, Mark } from "@/components/growth/shell";
import { BRAND, MAIN_MODULES, MODULES, place } from "@/lib/growth/nav";

const ABOUT = "Global SEO, revenue intelligence and autonomous lead generation in one place.";

export const Route = createFileRoute("/")({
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

const SLABS = ["[--slab:var(--mint)]", "[--slab:var(--lime)]"];

function Index() {
  const ops = MODULES.find((m) => m.shared)!;
  return (
    <Frame>
      <div className="h-full overflow-y-auto">
        <div className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-8">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Mark />
              <span className="text-lg font-semibold">{BRAND}</span>
            </div>
            <Pill tone="iris">Sample data</Pill>
          </header>
          <div className="pt-4 sm:pt-10">
            <h1 className="max-w-[18ch] text-4xl font-semibold sm:text-6xl">Choose where to work</h1>
            <p className="mt-4 max-w-[60ch] text-lg text-muted-foreground">{ABOUT}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {MAIN_MODULES.map((m, i) => (
              <Link
                key={m.id}
                to="/$m/$s/$p/$v"
                params={place(m.id)}
                search={{}}
                className={`slab group grid content-between gap-10 rounded-3xl p-6 [--slab-ink:var(--ink)] sm:p-8 ${SLABS[i]}`}
              >
                <div>
                  <p className="text-sm font-semibold opacity-70">Module {i === 0 ? "A" : "B"}</p>
                  <h2 className="mt-2 text-3xl font-semibold">{m.name}</h2>
                  <p className="mt-3 max-w-[44ch] opacity-80">{m.about}</p>
                </div>
                <div className="flex items-end justify-between gap-4">
                  <p className="text-sm font-semibold">
                    {m.subs.length} submodules · {m.subs.reduce((n, s) => n + s.pages.length, 0)} pages
                  </p>
                  <span className="flex items-center gap-2 font-semibold">
                    Open <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Link
            to="/$m/$s/$p/$v"
            params={place(ops.id)}
            search={{}}
            className="glass group flex flex-wrap items-center gap-4 rounded-3xl p-6"
          >
            <span className="well grid size-12 shrink-0 place-items-center rounded-2xl">
              <Activity aria-hidden className="size-6 text-mint" />
            </span>
            <div className="min-w-[14rem] flex-1">
              <h2 className="text-xl font-semibold">{ops.name}</h2>
              <p className="text-muted-foreground">{ops.about}</p>
            </div>
            <span className="flex items-center gap-2 font-semibold">
              Open <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </div>
    </Frame>
  );
}
