import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { Missing } from "@/components/growth/shell";
import { BRAND, MODULES, place } from "@/lib/growth/nav";

/** A shortened address (/seo, /seo/submodule, /seo/submodule/page) opens its first sub-page; anything else is missing. */
export const Route = createFileRoute("/$")({
  beforeLoad: ({ params }) => {
    const [m, s, p, ...rest] = (params._splat ?? "").split("/").filter(Boolean);
    const mod = MODULES.find((x) => x.id === m);
    const sub = s ? mod?.subs.find((x) => x.id === s) : mod?.subs[0];
    const page = p ? sub?.pages.find((x) => x.id === p) : sub?.pages[0];
    if (mod && sub && page && rest.length === 0)
      throw redirect({ to: "/$m/$s/$p/$v", params: place(mod.id, sub.id, page.id), search: {} });
  },
  loader: () => {
    throw notFound();
  },
  head: () => ({
    meta: [
      { title: `Page not found | ${BRAND}` },
      { name: "description", content: "This page does not exist." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Missing,
  notFoundComponent: Missing,
  errorComponent: Missing,
});
