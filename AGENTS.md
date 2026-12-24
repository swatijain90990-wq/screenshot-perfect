<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## App structure

- The whole Module -> Submodule -> Page -> Sub-page tree is declared once in `src/lib/growth/nav.ts`; sidebar, top bar, breadcrumbs, search and routing all read it, so a page is added there and nowhere else.
- One route, `src/routes/$m.$s.$p.$v.tsx`, serves every screen; the open place lives in the URL, and `?from=` remembers which main module the shared System Health area was opened from.
- Each sub-page names a layout kind (overview, table, queue, detail, analytics, history, settings, evidence, reports) rendered by `src/components/growth/views.tsx`; add a kind rather than a one-off page so screens stay consistent.
- Screens show seeded sample records from `src/lib/growth/data.ts` (deterministic, so server and browser render the same); replace that module when real data arrives.
- Workspaces use container queries (`@3xl:`), not screen breakpoints, because panes are resizable.
- The shell in `src/components/growth/shell.tsx` mirrors the Software Vala Boss Panel reference (github.com/valaecosystem-blip/luxe-studio-design) piece for piece: wordmark header, 3D icon rail, numbered side panel, tab strip, icon page header with sub-page keys, AYRA on the right. Change only names, icons and content, never that layout, because it is the company's fixed global UI.
- `src/styles.css` is the reference stylesheet unchanged plus a few additions at the end; never alter its tokens or the `glass`, `well`, `slab`, `key` utilities.
- Mapping to the reference: header switcher = main modules, rail icons = submodules (System Health pinned last), side panel and tab strip = pages, header keys = sub-pages.
- Submodule 3D icons are assets in `src/assets/icon-*.webp.asset.json`, mapped in `src/lib/growth/icons.ts`; new ones must match that slate, silver and mint 3D style.
