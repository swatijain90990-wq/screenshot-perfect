import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight, Home, LayoutGrid, MoreHorizontal, Pause, Play, Search, TrendingUp, UsersRound, X } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";

import badge from "@/assets/software-vala-badge.png.asset.json";
import wordmark from "@/assets/software-vala-wordmark.png.asset.json";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toaster } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { iconOf } from "@/lib/growth/icons";
import { ALL_PAGES, BRAND, MAIN_MODULES, MODULES, place, type Found, type Kind, type Place, type Submodule } from "@/lib/growth/nav";
import { cn } from "@/lib/utils";

import { AyraFace, AyraPanel } from "./ayra";
import { AiPulse, Glass, Loading, Status, Timeline, useKept } from "./kit";
import { Choice, ExportPreview, exportView, Workspace as Body } from "./views";

export type From = "seo" | "leads" | undefined;
type Home = "seo" | "leads";
const TO = "/$m/$s/$p/$v" as const;
const OPS = MODULES.find((m) => m.shared)!;
const OPS_SUB = OPS.subs[0]!;

export function useWide(px: number) {
  const [wide, setWide] = useState(() => window.innerWidth >= px);
  useEffect(() => {
    const m = window.matchMedia(`(min-width: ${px}px)`);
    const set = () => setWide(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, [px]);
  return wide;
}

export function Boot() {
  return (
    <div className="grid h-dvh place-items-center bg-background">
      <h1 className="sr-only">{BRAND}</h1>
      <img src={badge.url} alt="Software Vala, The Name of Trust" className="size-40 animate-pulse" />
    </div>
  );
}

/** The navy backdrop with one lamp that follows the pointer behind the glass. */
export function Frame({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--lx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--ly", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  if (!ready) return <Boot />;
  return (
    <TooltipProvider delayDuration={250}>
      <div className="relative isolate h-dvh overflow-hidden bg-linear-to-br from-navy to-background">
        <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
          <div className="lamp" />
        </div>
        {children}
        <Toaster position="bottom-right" />
      </div>
    </TooltipProvider>
  );
}

const SPACE_ICON = { seo: TrendingUp, leads: UsersRound } as const;

/** Moves between the two main modules. They share AYRA and System Health. */
function Spaces({ here }: { here: Home }) {
  return (
    <nav aria-label="Main modules" className="well flex shrink-0 gap-1 rounded-xl p-1">
      {MAIN_MODULES.map((m) => {
        const Icon = SPACE_ICON[m.id as Home];
        return (
          <Link
            key={m.id}
            to={TO}
            params={place(m.id)}
            search={{}}
            aria-current={here === m.id ? "page" : undefined}
            aria-label={m.name}
            title={m.name}
            className={cn(
              "flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
              here === m.id
                ? "bg-linear-to-b from-foreground/25 to-foreground/12 shadow-[inset_0_1px_0_oklch(1_0_0/30%),0_2px_4px_oklch(0_0_0/40%)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden className="size-4" />
            <span className="hidden xl:inline">{m.short}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** One 3D icon on the rail. The side panel stays shut until one is pressed. */
function ModuleKey({ s, active, onPress }: { s: Submodule; active: boolean; onPress: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onPress}
          aria-label={s.name}
          aria-pressed={active}
          className={cn(
            "group relative grid aspect-square w-full max-w-13 shrink cursor-pointer place-items-center rounded-xl transition-colors",
            active
              ? "bg-linear-to-b from-foreground/22 to-foreground/8 shadow-[inset_0_1px_0_oklch(1_0_0/35%),0_6px_12px_-6px_oklch(0_0_0/70%)]"
              : "hover:bg-foreground/8",
          )}
        >
          {active && <span aria-hidden className="absolute inset-y-3 -left-1.5 w-1 rounded-full bg-lime" />}
          <img
            src={iconOf(s.icon)}
            alt=""
            className={cn(
              "size-[74%] object-contain transition-[transform,filter] duration-200 group-hover:scale-110 group-hover:saturate-100",
              !active && "saturate-[0.6]",
            )}
          />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">
        {s.code} {s.name}
      </TooltipContent>
    </Tooltip>
  );
}

function SidePanel({
  moduleId,
  s,
  current,
  search,
  close,
  onGo,
}: {
  moduleId: string;
  s: Submodule;
  current: string | undefined;
  search: { from?: Home };
  close: () => void;
  onGo: () => void;
}) {
  return (
    <div className="glass flex h-full flex-col rounded-2xl p-4">
      <div className="flex items-start justify-between">
        <span className="numeral text-6xl text-foreground/90">{s.code || "00"}</span>
        <Button size="icon-sm" variant="ghost" aria-label="Close side panel" onClick={close}>
          <X />
        </Button>
      </div>
      <h2 className="mt-5 text-xl leading-tight font-semibold">{s.name}</h2>
      <ul className="mt-5 min-h-0 space-y-1 overflow-y-auto">
        {s.pages.map((p) => (
          <li key={p.id}>
            <Link
              to={TO}
              params={place(moduleId, s.id, p.id)}
              search={search}
              onClick={onGo}
              aria-current={current === p.id ? "page" : undefined}
              className={cn(
                "block w-full rounded-lg px-3 py-2.5 text-left font-medium transition-colors",
                current === p.id ? "bg-mint text-ink" : "text-muted-foreground hover:bg-foreground/8 hover:text-foreground",
              )}
            >
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
      <img
        src={iconOf(s.icon)}
        alt=""
        className="mt-auto size-28 shrink-0 self-end object-contain opacity-90 drop-shadow-[0_18px_14px_oklch(0.08_0.03_264/70%)]"
      />
    </div>
  );
}

function Grip() {
  return (
    <Separator className="group relative flex w-3 shrink-0 items-center justify-center outline-none">
      <span className="h-12 w-1 rounded-full bg-foreground/15 transition-colors group-hover:bg-mint group-focus-visible:bg-lime group-data-[separator=active]:bg-mint" />
    </Separator>
  );
}

/** One colour block of the overview: name top left, facts under it, big count bottom right. */
function Slab({
  name,
  value,
  facts,
  to,
  search,
  slab,
  ink,
}: {
  name: string;
  value: string;
  facts: [string, string][];
  to: Place;
  search: { from?: Home };
  slab: string;
  ink: string;
}) {
  return (
    <Link
      to={TO}
      params={to}
      search={search}
      style={{ "--slab": slab, "--slab-ink": ink } as CSSProperties}
      className="slab group flex min-h-44 min-w-0 flex-col justify-between gap-6 rounded-2xl p-4 text-left transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 @xl:p-5"
    >
      <span className="block w-full">
        <span className="flex items-start justify-between gap-2 text-xl leading-tight font-medium tracking-tight">
          {name}
          <ArrowUpRight
            aria-hidden
            className="mt-0.5 size-5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
        <span className="mt-2.5 block text-sm leading-snug">
          {facts.map(([k, v]) => (
            <span key={k} className="block">
              {k} <b className="font-semibold">{v}</b>
            </span>
          ))}
        </span>
      </span>
      <span className="numeral block w-full self-end text-right text-6xl @3xl:text-7xl">{value}</span>
    </Link>
  );
}

function HomeView({ home, askAyra }: { home: Home; askAyra: () => void }) {
  const now = new Date();
  const hour = now.getHours();
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", o).format(now);
  const from = { from: home };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 @xl:gap-4 @4xl:grid-cols-4 @4xl:grid-rows-2">
        <section className="glass relative col-span-2 flex min-h-72 min-w-0 flex-col justify-between gap-8 overflow-hidden rounded-2xl p-5 @xl:p-6 @4xl:row-span-2">
          <div>
            <h1 className="text-4xl leading-[1.02] font-medium tracking-[-0.045em] text-pretty @6xl:text-5xl">
              {hello}, Boss
            </h1>
            <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
              {BRAND}: global SEO, revenue intelligence and autonomous lead generation in one place. 38 prospects are
              waiting for review.
            </p>
            <Button variant="lime" className="mt-5 h-11 px-5" onClick={askAyra}>
              Hear it from AYRA
            </Button>
          </div>
          <div className="flex items-end justify-between gap-5">
            <div className="min-w-0">
              <p className="font-semibold">System on</p>
              <p className="text-sm text-muted-foreground">
                {MAIN_MODULES.length} modules, {MAIN_MODULES.reduce((n, m) => n + m.subs.length, 0)} submodules, {ALL_PAGES.length} pages
              </p>
            </div>
            <p className="shrink-0 text-right">
              <span className="mb-3 block text-sm leading-tight text-muted-foreground">
                {fmt({ weekday: "long" })}
                <br />
                {fmt({ month: "long", year: "numeric" })}
              </span>
              <span className="numeral block text-8xl @xl:text-9xl">{now.getDate()}</span>
            </p>
          </div>
        </section>
        <Slab
          name="Waiting for you"
          value="38"
          to={place("leads", "automated-prospect-discovery", "prospect-review-queue")}
          search={{}}
          slab="var(--lime)"
          ink="var(--navy)"
          facts={[
            ["Prospects", "22"],
            ["Leads", "9"],
            ["Content", "7"],
          ]}
        />
        <Slab
          name="Agents on"
          value="11"
          to={place("ops", undefined, "ai-agent-status")}
          search={from}
          slab="var(--mint)"
          ink="var(--navy)"
          facts={[
            ["In your team", "12"],
            ["Off", "1"],
          ]}
        />
        <Slab
          name="Organic leads"
          value="1.4K"
          to={place("seo", "seo-lead-and-revenue-attribution", "organic-lead-overview")}
          search={{}}
          slab="var(--offwhite)"
          ink="var(--navy)"
          facts={[
            ["Qualified", "412"],
            ["Clients won", "36"],
          ]}
        />
        <Slab
          name="Ready to contact"
          value="264"
          to={place("leads", "buyer-intent-and-lead-qualification", "buying-readiness")}
          search={{}}
          slab="var(--charcoal)"
          ink="var(--offwhite)"
          facts={[
            ["High intent", "88"],
            ["New this week", "41"],
          ]}
        />
      </div>

      {MAIN_MODULES.map((m) => (
        <nav key={m.id} aria-label={m.name} className="glass rounded-2xl px-3 py-5 @3xl:px-5">
          <h2 className="mb-4 px-2 text-lg font-semibold">{m.name}</h2>
          <ul className="grid grid-cols-3 gap-y-5 @3xl:grid-cols-9">
            {m.subs.map((s) => (
              <li key={s.id}>
                <Link
                  to={TO}
                  params={place(m.id, s.id)}
                  search={{}}
                  className="group flex w-full flex-col items-center gap-2.5 rounded-xl py-1 text-center"
                >
                  <img
                    src={iconOf(s.icon)}
                    alt=""
                    className="size-16 object-contain drop-shadow-[0_12px_10px_oklch(0.08_0.03_264/70%)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105"
                  />
                  <span className="px-1 text-sm leading-tight font-medium">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}

      <div className="grid gap-4 @3xl:grid-cols-2">
        <Glass
          title="Latest activity"
          action={
            <Button asChild size="sm" variant="ghost">
              <Link to={TO} params={place("ops", undefined, "audit-history")} search={from}>
                See all
              </Link>
            </Button>
          }
        >
          <Timeline
            events={[
              { text: "Crawl finished on 4 sites", who: "Crawl Agent", when: "9 min ago", result: "Success", ai: true },
              { text: "38 prospects added to the review queue", who: "Prospect Extractor", when: "24 min ago", result: "Pending", ai: true },
              { text: "Approved 12 content drafts", who: "Aisha Rahman", when: "1 h ago", result: "Success", ai: false },
              { text: "Weekly SEO growth report is ready", who: "Attribution Analyst", when: "3 h ago", result: "Success", ai: true },
            ]}
          />
        </Glass>
        <Glass
          title="System health"
          action={
            <Button asChild size="sm" variant="ghost">
              <Link to={TO} params={place("ops")} search={from}>
                Open
              </Link>
            </Button>
          }
        >
          <ul>
            {(
              [
                ["AI agents", "11 of 12 running", "Healthy"],
                ["Automations", "On time today", "Healthy"],
                ["Search data provider", "Responding slowly", "Degraded"],
                ["Alerts", "3 open, none critical", "Open"],
              ] as const
            ).map(([name, detail, state]) => (
              <li key={name} className="flex items-center justify-between gap-3 border-b py-3 first:pt-0 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-medium">{name}</p>
                  <p className="text-sm text-muted-foreground">{detail}</p>
                </div>
                <Status word={state} />
              </li>
            ))}
          </ul>
        </Glass>
      </div>
    </div>
  );
}

/** A page: its 3D icon, its name, its sub-pages, then the sub-page's workspace. */
function PageView({ at, from, record }: { at: Found; from: From; record: number | undefined }) {
  const navigate = useNavigate();
  const [agents, setAgents] = useKept<Record<string, "running" | "paused" | "stopped">>("agents", {});
  const [runs, setRuns] = useKept<Record<string, string>>("runs", {});
  const [busy, setBusy] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const ran = runs[at.page.id];
  const run = () => {
    setAgent("running");
    setBusy(true);
  };
  const agent = agents[at.page.id] ?? "running";
  const setAgent = (s: "running" | "paused" | "stopped") => setAgents((a) => ({ ...a, [at.page.id]: s }));
  const here = (v: string): Place => ({ m: at.module.id, s: at.sub.id, p: at.page.id, v });
  const keep = at.module.shared && from ? { from } : {};
  useEffect(() => {
    if (!busy) return;
    const page = at.page;
    const t = window.setTimeout(() => {
      setBusy(false);
      setRuns((r) => ({ ...r, [page.id]: new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date()) }));
      toast.success("Run finished", { description: `${page.name} was checked again.` });
    }, 900);
    return () => window.clearTimeout(t);
    // Only a new run starts the wait; the page it belongs to is read when it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);
  const crumbs = [
    { name: at.module.short, to: place(at.module.id) },
    ...(at.module.shared ? [] : [{ name: at.sub.name, to: place(at.module.id, at.sub.id) }]),
    { name: at.page.name, to: place(at.module.id, at.sub.id, at.page.id) },
    { name: at.view.name, to: here(at.view.id) },
  ];
  const shortcuts: [Kind, string][] = [
    ["settings", "Settings"],
    ["history", "History"],
    ["reports", "Reports"],
  ];
  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex flex-wrap items-center gap-1 text-sm">
          {crumbs.map((c, i) => (
            <li key={`${c.name}-${i}`} className="flex min-w-0 items-center gap-1">
              {i > 0 && <ChevronRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />}
              <Link
                to={TO}
                params={c.to}
                search={keep}
                aria-current={i === crumbs.length - 1 ? "page" : undefined}
                className={cn("truncate", i === crumbs.length - 1 ? "font-semibold" : "text-muted-foreground hover:text-foreground")}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <header className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-4">
        <img
          src={iconOf(at.sub.icon)}
          alt=""
          className="size-16 object-contain drop-shadow-[0_12px_10px_oklch(0.08_0.03_264/70%)]"
        />
        <div className="min-w-0 flex-1 basis-52">
          <h1 className="text-3xl leading-none font-medium tracking-[-0.04em] @2xl:text-4xl">{at.page.name}</h1>
          <p className="mt-2 max-w-[70ch] text-sm text-muted-foreground">{at.page.about}</p>
        </div>
        <Choice
          label={`${at.page.name} sub-pages`}
          value={at.view.id}
          onChange={(v) => void navigate({ to: TO, params: here(v), search: keep })}
          options={at.page.subs}
        />
      </header>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <AiPulse state={agent} />
        {ran && <span className="text-sm text-muted-foreground">Last run {ran}</span>}
        <span className="flex-1" />
        <Button size="sm" disabled={busy} onClick={run}>
          <Play aria-hidden /> Run Now
        </Button>
        {agent === "running" ? (
          <Button size="sm" variant="outline" onClick={() => setAgent("paused")}>
            <Pause aria-hidden /> Pause
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setAgent("running")}>
            <Play aria-hidden /> Resume
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" aria-label="More actions">
              <MoreHorizontal aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onSelect={() => setStopping(true)}>Stop</DropdownMenuItem>
            <DropdownMenuItem disabled={busy} onSelect={run}>
              Retry
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setPreviewing(true)}>Preview</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => exportView(at)}>Export</DropdownMenuItem>
            <DropdownMenuSeparator />
            {shortcuts.map(([kind, name]) => {
              const v = at.page.subs.find((s) => s.kind === kind);
              return v ? (
                <DropdownMenuItem key={kind} asChild>
                  <Link to={TO} params={here(v.id)} search={keep}>
                    {name}
                  </Link>
                </DropdownMenuItem>
              ) : null;
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div key={`${at.page.id}/${at.view.id}`} className="view-in">
        {busy ? <Loading /> : <Body at={at} from={from} record={record} />}
      </div>
      <ExportPreview at={at} title={`${at.page.name}: ${at.view.name}`} open={previewing} onClose={() => setPreviewing(false)} />
      <AlertDialog open={stopping} onOpenChange={setStopping}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stop the AI agent on {at.page.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Work in progress is discarded and nothing new is collected until you press Run Now or Resume.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep running</AlertDialogCancel>
            <AlertDialogAction onClick={() => setAgent("stopped")}>Stop</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** The tab strip above the workspace: Overview, then the pages of the open submodule. */
function Tabs({ at, home, search }: { at: Found | undefined; home: Home; search: { from?: Home } }) {
  const tab = (on: boolean) =>
    cn(
      "flex h-9 shrink-0 items-center gap-2 rounded-lg pr-3 pl-3 text-sm font-medium transition-colors",
      on
        ? "bg-foreground/14 shadow-[inset_0_1px_0_oklch(1_0_0/22%)]"
        : "text-muted-foreground hover:bg-foreground/7 hover:text-foreground",
    );
  return (
    <nav aria-label="Pages" className="strip flex shrink-0 gap-1 pb-2">
      <Link to="/" search={{ from: home }} aria-current={at ? undefined : "page"} className={tab(!at)}>
        <Home className="size-4" /> Overview
      </Link>
      {at?.sub.pages.map((p) => (
        <Link
          key={p.id}
          to={TO}
          params={place(at.module.id, at.sub.id, p.id)}
          search={search}
          aria-current={p.id === at.page.id ? "page" : undefined}
          className={tab(p.id === at.page.id)}
        >
          <img src={iconOf(at.sub.icon)} alt="" className="size-5 object-contain" />
          {p.name}
        </Link>
      ))}
    </nav>
  );
}

function CommandCenter({ open, onOpenChange, home }: { open: boolean; onOpenChange: (o: boolean) => void; home: Home }) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-xl translate-y-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search pages</DialogTitle>
        <DialogDescription className="sr-only">Find any page in either module or in System Health.</DialogDescription>
        <Command>
          <CommandInput placeholder="Search every page" className="h-14 text-base" />
          <CommandList className="max-h-[60dvh] p-2">
            <CommandEmpty>No page has that name.</CommandEmpty>
            {MODULES.map((m) => (
              <CommandGroup key={m.id} heading={m.name}>
                {ALL_PAGES.filter((x) => x.module.id === m.id).map(({ sub, page }) => (
                  <CommandItem
                    key={`${m.id}/${sub.id}/${page.id}`}
                    value={`${page.name} ${sub.name} ${m.id}`}
                    onSelect={() => {
                      onOpenChange(false);
                      void navigate({
                        to: TO,
                        params: place(m.id, sub.id, page.id),
                        search: m.shared ? { from: home } : {},
                      });
                    }}
                    className="gap-3 rounded-lg px-3 py-2.5"
                  >
                    <img src={iconOf(sub.icon)} alt="" className="size-7 object-contain" />
                    <span className="min-w-0 truncate font-medium">{page.name}</span>
                    {!m.shared && <span className="ml-auto shrink-0 text-sm text-muted-foreground">{sub.code}</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

/** The overview and the pages are separate routes; this keeps the panels as they were across them. */
const kept: { panel: string | null; ayra: boolean } = { panel: null, ayra: true };

function Layout({ at, from, record }: { at: Found | undefined; from: From; record: number | undefined }) {
  const desktop = useWide(900);
  const roomy = useWide(1240);
  const home: Home = at && !at.module.shared ? (at.module.id as Home) : (from ?? "seo");
  const main = MAIN_MODULES.find((m) => m.id === home)!;
  const [panel, setPanelState] = useState<string | null>(kept.panel);
  const [searching, setSearching] = useState(false);
  const [ayraOpen, setAyraState] = useState(kept.ayra);
  const setPanel = (id: string | null) => {
    kept.panel = id;
    setPanelState(id);
  };
  const setAyraOpen = (on: boolean) => {
    kept.ayra = on;
    setAyraState(on);
  };
  const [ayraPhone, setAyraPhone] = useState(false);
  const navigate = useNavigate();
  const search = at?.module.shared ? { from: home } : {};

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const rail = [...main.subs.map((s) => ({ s, m: main.id })), { s: OPS_SUB, m: OPS.id }];
  const opened = rail.find((r) => r.s.id === panel);
  const docked = !!opened && roomy;
  const press = (s: Submodule, m: string) => {
    setPanel(panel === s.id ? null : s.id);
    if (at?.sub.id !== s.id) void navigate({ to: TO, params: place(m, s.id), search: m === OPS.id ? { from: home } : {} });
  };
  const work = useDefaultLayout({ id: "growth-work", panelIds: [...(docked ? ["side"] : []), "work"], onlySaveAfterUserInteractions: true });
  const whole = useDefaultLayout({ id: "growth-and-ayra", panelIds: ["boss", ...(ayraOpen ? ["ayra"] : [])], onlySaveAfterUserInteractions: true });

  const sideNode = opened && (
    <SidePanel
      moduleId={opened.m}
      s={opened.s}
      current={at?.sub.id === opened.s.id ? at.page.id : undefined}
      search={opened.m === OPS.id ? { from: home } : {}}
      close={() => setPanel(null)}
      onGo={() => !roomy && setPanel(null)}
    />
  );
  const view = at ? <PageView at={at} from={from} record={record} /> : <HomeView home={home} askAyra={() => (desktop ? setAyraOpen(true) : setAyraPhone(true))} />;
  const center = <CommandCenter open={searching} onOpenChange={setSearching} home={home} />;

  if (!desktop) {
    if (ayraPhone)
      return (
        <main className="flex h-full flex-col">
          <h1 className="sr-only">{BRAND}</h1>
          <div className="min-h-0 flex-1">
            <AyraPanel
              corner={
                <Button size="icon-sm" variant="ghost" className="rounded-lg" aria-label="Workspace" onClick={() => setAyraPhone(false)}>
                  <LayoutGrid />
                </Button>
              }
            />
          </div>
        </main>
      );
    return (
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => setAyraPhone(true)}
            className="mr-auto flex h-11 cursor-pointer items-center gap-2.5 rounded-full bg-mint pr-4 pl-1 font-semibold text-ink"
          >
            <AyraFace className="size-9" />
            AYRA
          </button>
          <Spaces here={home} />
          <Button variant="ghost" size="icon" className="rounded-lg" aria-label="Search pages" onClick={() => setSearching(true)}>
            <Search />
          </Button>
        </header>
        <div className="px-3">
          <Tabs at={at} home={home} search={search} />
        </div>
        <main className="@container min-h-0 flex-1 overflow-y-auto px-3 pt-1 pb-6">{view}</main>
        <nav
          aria-label="Submodules"
          className="glass flex shrink-0 gap-1 overflow-x-auto px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          <Link
            to="/"
            search={{ from: home }}
            aria-label="Overview"
            aria-current={at ? undefined : "page"}
            className="flex w-17 shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-medium aria-[current]:bg-foreground/14"
          >
            <Home className="size-8 p-1" /> Overview
          </Link>
          {rail.map(({ s, m }) => (
            <Link
              key={s.id}
              to={TO}
              params={place(m, s.id)}
              search={m === OPS.id ? { from: home } : {}}
              aria-label={s.name}
              aria-current={at?.sub.id === s.id ? "page" : undefined}
              className="flex w-17 shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-medium aria-[current]:bg-foreground/14"
            >
              <img src={iconOf(s.icon)} alt="" className="size-8 object-contain" /> {s.code || "Health"}
            </Link>
          ))}
        </nav>
        {center}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <Group className="min-h-0 flex-1" {...whole}>
        <Panel id="boss" minSize={400}>
          <div className="flex h-full flex-col">
            <header className="flex h-16 shrink-0 items-center gap-3 px-3">
              <Link
                to="/"
                search={{ from: home }}
                aria-label="Software Vala, go to the overview"
                className="key shrink-0 rounded-lg px-2 py-1 [--face:white]"
              >
                <img src={wordmark.url} alt="" className="h-9 w-auto" />
              </Link>
              <Spaces here={home} />
              <span className="flex-1" />
              <Button variant="ghost" className="rounded-lg" onClick={() => setSearching(true)}>
                <Search aria-hidden /> Search
              </Button>
              {!ayraOpen && (
                <button
                  type="button"
                  onClick={() => setAyraOpen(true)}
                  className="flex h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-mint pr-4 pl-1 font-semibold text-ink"
                >
                  <AyraFace className="size-8" />
                  Show AYRA
                </button>
              )}
            </header>
            <div className="flex min-h-0 flex-1 gap-3 px-3 pb-3">
              <nav aria-label="Submodules" className="glass flex w-16 shrink-0 flex-col items-center gap-1 rounded-2xl px-1.5 py-2">
                {main.subs.map((s) => (
                  <ModuleKey key={s.id} s={s} active={at?.sub.id === s.id} onPress={() => press(s, main.id)} />
                ))}
                <span className="flex-1" />
                <ModuleKey s={OPS_SUB} active={!!at?.module.shared} onPress={() => press(OPS_SUB, OPS.id)} />
              </nav>
              <Group className="min-w-0 flex-1" {...work}>
                {docked && (
                  <Panel key="side" id="side" defaultSize={248} minSize={200} maxSize={360} groupResizeBehavior="preserve-pixel-size">
                    {sideNode}
                  </Panel>
                )}
                {docked && <Grip key="g1" />}
                <Panel key="work" id="work" minSize={320}>
                  <div className="relative flex h-full min-w-0 flex-col">
                    <Tabs at={at} home={home} search={search} />
                    <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl px-1 pb-6">
                      <main className="@container">{view}</main>
                    </div>
                    {!docked && sideNode && (
                      <div className="absolute inset-y-0 left-0 z-30 w-64 rounded-2xl bg-navy-deep shadow-2xl">{sideNode}</div>
                    )}
                  </div>
                </Panel>
              </Group>
            </div>
          </div>
        </Panel>
        {ayraOpen && <Grip />}
        {ayraOpen && (
          <Panel key="ayra" id="ayra" defaultSize={roomy ? 400 : 330} minSize={290} maxSize={640} groupResizeBehavior="preserve-pixel-size">
            <div className="h-full py-3 pr-3">
              <div className="h-full overflow-hidden rounded-xl border">
                <AyraPanel
                  corner={
                    <Button size="icon-sm" variant="ghost" className="rounded-lg" aria-label="Hide AYRA" onClick={() => setAyraOpen(false)}>
                      <X />
                    </Button>
                  }
                />
              </div>
            </div>
          </Panel>
        )}
      </Group>
      {center}
    </div>
  );
}

export function Shell({ at, from, record }: { at?: Found; from: From; record?: number | undefined }) {
  return (
    <Frame>
      <Layout at={at} from={from} record={record} />
    </Frame>
  );
}

/** Shown for any address that names no module, page or sub-page. */
export function Missing() {
  return (
    <Frame>
      <div className="grid h-full place-items-center p-6">
        <div className="glass max-w-md rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-semibold">This page does not exist</h1>
          <p className="mt-2 text-muted-foreground">The address does not match any module, page or sub-page.</p>
          <Button asChild className="mt-6">
            <Link to="/" search={{}}>
              Go to the start
            </Link>
          </Button>
        </div>
      </div>
    </Frame>
  );
}
