import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  BadgeCheck,
  Bell,
  BrainCircuit,
  Building2,
  ChevronRight,
  Database,
  FileText,
  Globe,
  History as HistoryIcon,
  KeyRound,
  Languages,
  Menu,
  MoreHorizontal,
  Pause,
  Play,
  Radar,
  ScanSearch,
  Search,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  UserRoundSearch,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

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
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { ALL_PAGES, BRAND, MAIN_MODULES, MODULES, place, type Found, type Kind, type Place } from "@/lib/growth/nav";
import { cn } from "@/lib/utils";

import { AiPulse, Loading, Pill, preview, Status } from "./kit";
import { Workspace } from "./views";

const ICONS: Record<string, LucideIcon> = {
  Globe,
  KeyRound,
  Swords,
  Wrench,
  FileText,
  Languages,
  Sparkles,
  TrendingUp,
  BrainCircuit,
  Building2,
  Radar,
  ScanSearch,
  UserRoundSearch,
  BadgeCheck,
  Target,
  Database,
  Activity,
};

export type From = "seo" | "leads" | undefined;
const TO = "/$m/$s/$p/$v" as const;
const ACTIVE =
  "bg-linear-to-b from-foreground/25 to-foreground/12 text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/30%),0_2px_4px_oklch(0_0_0/40%)]";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect width="64" height="64" rx="16" fill="var(--royal)" />
      <path d="M14 44 26 30l9 8 15-20" fill="none" stroke="var(--mint)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50" cy="18" r="6" fill="var(--lime)" />
    </svg>
  );
}

/** The navy backdrop with one soft lamp that follows the pointer behind the glass. */
export function Frame({ children }: { children: ReactNode }) {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--lx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--ly", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return (
    <div className="relative isolate h-dvh overflow-hidden bg-linear-to-br from-navy to-background">
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="lamp" />
      </div>
      {children}
      <Toaster position="bottom-right" />
    </div>
  );
}

/** Links into the shared area remember which module you came from. */
const carry = (target: string, home: From): { from?: "seo" | "leads" } =>
  target === "ops" && home ? { from: home } : {};

function Sidebar({ at, home, onGo }: { at: Found; home: "seo" | "leads"; onGo?: () => void }) {
  const shown = MAIN_MODULES.find((m) => m.id === home) ?? MAIN_MODULES[0]!;
  const inOps = at.module.shared;
  const ops = MODULES.find((m) => m.shared)!;
  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Link to="/" onClick={onGo} className="flex items-center gap-3 px-1">
        <Mark />
        <span className="text-base leading-tight font-semibold">{BRAND}</span>
      </Link>
      <nav aria-label="Main modules" className="grid gap-2">
        {MAIN_MODULES.map((m) => (
          <Link
            key={m.id}
            to={TO}
            params={place(m.id)}
            search={{}}
            onClick={onGo}
            aria-current={!inOps && at.module.id === m.id ? "true" : undefined}
            className={cn(
              "rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
              shown.id === m.id ? (inOps ? "well text-foreground" : "slab [--slab-ink:var(--ink)] [--slab:var(--mint)]") : "well text-muted-foreground hover:text-foreground",
            )}
          >
            {m.name}
          </Link>
        ))}
      </nav>
      <nav aria-label="Submodules" className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        <p className="mb-2 px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {shown.short} submodules
        </p>
        <ul className="grid gap-1">
          {shown.subs.map((s) => {
            const Icon = ICONS[s.icon] ?? Globe;
            const here = !inOps && at.sub.id === s.id;
            return (
              <li key={s.id}>
                <Link
                  to={TO}
                  params={place(shown.id, s.id)}
                  search={{}}
                  onClick={onGo}
                  aria-current={here ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                    here ? ACTIVE : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1">{s.name}</span>
                  <span className="text-xs opacity-60">{s.code}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Link
        to={TO}
        params={place(ops.id)}
        search={{ from: home }}
        onClick={onGo}
        aria-current={inOps ? "true" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors",
          inOps ? ACTIVE : "well hover:text-foreground",
        )}
      >
        <Activity aria-hidden className="size-4 shrink-0 text-mint" />
        <span className="min-w-0 flex-1">{ops.name}</span>
        <span className="live-dot size-2 rounded-full bg-mint" />
      </Link>
    </div>
  );
}

type Visit = Place & { name: string; from?: "seo" | "leads" };

function useRecent(at: Found, from: From) {
  const [recent, setRecent] = useState<Visit[]>([]);
  const key = `${at.module.id}/${at.sub.id}/${at.page.id}`;
  useEffect(() => {
    let list: Visit[] = [];
    try {
      list = JSON.parse(sessionStorage.getItem("recent-pages") ?? "[]") as Visit[];
    } catch {
      list = [];
    }
    const here: Visit = {
      m: at.module.id,
      s: at.sub.id,
      p: at.page.id,
      v: at.view.id,
      name: at.page.name,
      ...(from ? { from } : {}),
    };
    const next = [here, ...list.filter((x) => `${x.m}/${x.s}/${x.p}` !== key)].slice(0, 8);
    sessionStorage.setItem("recent-pages", JSON.stringify(next));
    setRecent(next);
  }, [key, at.view.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return recent;
}

const NOTES = [
  ["Crawl finished on 4 sites", "Crawl Agent · 9 min ago", "Success"],
  ["38 prospects are waiting for review", "Prospect Extractor · 24 min ago", "Pending"],
  ["Search data provider is responding slowly", "System Health · 1 h ago", "Degraded"],
  ["Weekly SEO growth report is ready", "Attribution Analyst · 3 h ago", "Ready"],
] as const;

export function Shell({ at, from }: { at: Found; from: From }) {
  const navigate = useNavigate();
  const home: "seo" | "leads" = at.module.shared ? (from ?? "seo") : (at.module.id as "seo" | "leads");
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [agents, setAgents] = useState<Record<string, "running" | "paused" | "stopped">>({});
  const [busy, setBusy] = useState(false);
  const [stopping, setStopping] = useState(false);
  const recent = useRecent(at, from);
  const agent = agents[at.page.id] ?? "running";
  const setAgent = (s: "running" | "paused" | "stopped") => setAgents((a) => ({ ...a, [at.page.id]: s }));
  const here = (v: string): Place => ({ m: at.module.id, s: at.sub.id, p: at.page.id, v });
  const keep = at.module.shared && from ? { from } : {};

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
  useEffect(() => {
    if (!busy) return;
    const t = window.setTimeout(() => setBusy(false), 900);
    return () => window.clearTimeout(t);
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
    <Frame>
      <div className="flex h-full gap-3 p-3">
        <aside className="glass hidden w-72 shrink-0 rounded-2xl p-4 lg:block">
          <Sidebar at={at} home={home} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <header className="glass shrink-0 rounded-2xl">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation" onClick={() => setMenu(true)}>
                <Menu aria-hidden />
              </Button>
              <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
                <ol className="flex items-center gap-1 text-sm">
                  {crumbs.map((c, i) => {
                    const last = i === crumbs.length - 1;
                    return (
                      <li key={`${c.name}-${i}`} className={cn("flex min-w-0 items-center gap-1", i < crumbs.length - 2 && "hidden xl:flex")}>
                        {i > 0 && <ChevronRight aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground", i === crumbs.length - 2 && "hidden xl:block")} />}
                        <Link
                          to={TO}
                          params={c.to}
                          search={keep}
                          aria-current={last ? "page" : undefined}
                          className={cn("truncate", last ? "font-semibold" : "text-muted-foreground hover:text-foreground")}
                        >
                          {c.name}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </nav>
              <Pill tone="iris">Sample data</Pill>
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => setSearching(true)}>
                <Search aria-hidden />
                <span className="hidden md:inline">Search pages</span>
                <kbd className="well hidden rounded px-1.5 text-xs md:inline">Ctrl K</kbd>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="Recently visited">
                    <HistoryIcon aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>Recently visited</DropdownMenuLabel>
                  {recent.map((r) => (
                    <DropdownMenuItem key={`${r.m}/${r.s}/${r.p}`} asChild>
                      <Link to={TO} params={{ m: r.m, s: r.s, p: r.p, v: r.v }} search={r.from ? { from: r.from } : {}}>
                        {r.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="relative">
                    <Bell aria-hidden />
                    <span className="absolute top-1 right-1 size-2 rounded-full bg-lime" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80">
                  <p className="mb-3 font-semibold">Notifications</p>
                  <ul className="grid gap-3">
                    {NOTES.map(([text, who, state]) => (
                      <li key={text} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{text}</p>
                          <p className="text-xs text-muted-foreground">{who}</p>
                        </div>
                        <Status word={state} />
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                    <Link to={TO} params={place("ops", undefined, "error-and-alert-center")} search={{ from: home }}>
                      Open Error & Alert Center
                    </Link>
                  </Button>
                </PopoverContent>
              </Popover>
            </div>
            <nav aria-label="Pages" className="strip flex gap-1 border-t px-3 py-2">
              {at.sub.pages.map((p) => (
                <Link
                  key={p.id}
                  to={TO}
                  params={place(at.module.id, at.sub.id, p.id)}
                  search={keep}
                  aria-current={p.id === at.page.id ? "page" : undefined}
                  className={cn(
                    "flex h-8 shrink-0 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors pointer-coarse:h-10",
                    p.id === at.page.id ? ACTIVE : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {p.name}
                </Link>
              ))}
            </nav>
          </header>

          <main className="@container -mr-3 min-h-0 flex-1 overflow-y-auto pr-3 pb-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 pt-1">
              <div className="min-w-0 flex-1 basis-80">
                <div className="mb-2">
                  <AiPulse state={agent} />
                </div>
                <h1 className="text-3xl font-semibold">{at.page.name}</h1>
                <p className="mt-1 max-w-[70ch] text-muted-foreground">{at.page.about}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    setAgent("running");
                    setBusy(true);
                    preview("Run Now");
                  }}
                >
                  <Play aria-hidden /> Run Now
                </Button>
                {agent === "running" ? (
                  <Button variant="outline" onClick={() => setAgent("paused")}>
                    <Pause aria-hidden /> Pause
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => setAgent("running")}>
                    <Play aria-hidden /> Resume
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" aria-label="More actions">
                      <MoreHorizontal aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onSelect={() => setStopping(true)}>Stop</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => preview("Retry")}>Retry</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => preview("Preview")}>Preview</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => preview("Export")}>Export</DropdownMenuItem>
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
            </div>

            <nav aria-label="Sub-pages" className="well strip mb-4 flex w-fit max-w-full gap-1 rounded-xl p-1">
              {at.page.subs.map((v) => (
                <Link
                  key={v.id}
                  to={TO}
                  params={here(v.id)}
                  search={keep}
                  aria-current={v.id === at.view.id ? "page" : undefined}
                  className={cn(
                    "flex h-8 shrink-0 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors pointer-coarse:h-10",
                    v.id === at.view.id ? ACTIVE : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {v.name}
                </Link>
              ))}
            </nav>

            <div key={`${at.page.id}/${at.view.id}`} className="view-in">
              {busy ? <Loading /> : <Workspace at={at} from={from} />}
            </div>
          </main>
        </div>
      </div>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-80 max-w-[88vw] p-4">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Modules and submodules</SheetDescription>
          </SheetHeader>
          <Sidebar at={at} home={home} onGo={() => setMenu(false)} />
        </SheetContent>
      </Sheet>

      <CommandDialog open={searching} onOpenChange={setSearching}>
        <CommandInput placeholder="Search every page…" />
        <CommandList>
          <CommandEmpty>No page has that name.</CommandEmpty>
          {MODULES.map((m) => (
            <CommandGroup key={m.id} heading={m.name}>
              {ALL_PAGES.filter((x) => x.module.id === m.id).map(({ sub, page }) => (
                <CommandItem
                  key={`${m.id}/${sub.id}/${page.id}`}
                  value={`${page.name} ${sub.name} ${m.id}`}
                  onSelect={() => {
                    setSearching(false);
                    void navigate({ to: TO, params: place(m.id, sub.id, page.id), search: carry(m.id, home) });
                  }}
                >
                  <span className="min-w-0 flex-1 truncate">{page.name}</span>
                  {!m.shared && <span className="truncate text-xs text-muted-foreground">{sub.name}</span>}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>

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
    </Frame>
  );
}
