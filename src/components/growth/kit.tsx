import { AlertTriangle, ArrowDownRight, ArrowUpRight, Inbox, RefreshCw, Search } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Cell, type Kpi, type Tone } from "@/lib/growth/data";
import { toneOf } from "@/lib/growth/data";
import { cn } from "@/lib/utils";

const store = new Map<string, unknown>();

/** Like useState, but the value is still there when the screen is left and opened again. Lasts until the tab reloads. */
export function useKept<T>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [, redraw] = useState(0);
  const read = () => (store.has(key) ? (store.get(key) as T) : initial);
  const set = (next: T | ((prev: T) => T)) => {
    store.set(key, typeof next === "function" ? (next as (prev: T) => T)(read()) : next);
    redraw((n) => n + 1);
  };
  return [read(), set];
}

/** For the few controls that need a system behind them that is not built; this says so instead of pretending. */
export function preview(action: string) {
  toast(`${action}`, {
    description: "This is the design of the control. It will act once the system behind it is built.",
  });
}

export function Glass({
  title,
  note,
  action,
  className,
  children,
}: {
  title?: string;
  note?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("glass min-w-0 rounded-2xl p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            {title && <h3 className="text-lg font-semibold">{title}</h3>}
            {note && <p className="mt-0.5 max-w-[60ch] text-sm text-muted-foreground">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const TONES: Record<Tone, string> = {
  plain: "bg-muted text-foreground",
  mint: "bg-mint/18 text-mint",
  lime: "bg-lime/16 text-lime",
  red: "bg-destructive/18 text-destructive",
  iris: "bg-iris/25 text-foreground",
};

export function Pill({ tone = "plain", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export const Status = ({ word }: { word: string }) => <Pill tone={toneOf(word)}>{word}</Pill>;

/** Shows that an AI agent is working on this screen right now. */
export function AiPulse({ state }: { state: "running" | "paused" | "stopped" }) {
  const label = state === "running" ? "AI agent running" : state === "paused" ? "AI agent paused" : "AI agent stopped";
  return (
    <Pill tone={state === "running" ? "mint" : state === "paused" ? "lime" : "red"}>
      <span className={cn("size-1.5 rounded-full bg-current", state === "running" && "live-dot")} />
      {label}
    </Pill>
  );
}

export function Delta({ n }: { n: number }) {
  const up = n >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("inline-flex items-center text-xs font-semibold", up ? "text-mint" : "text-destructive")}>
      <Icon aria-hidden className="size-3.5" />
      {Math.abs(n)}%
    </span>
  );
}

function path(values: number[], w: number, h: number) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const step = w / Math.max(values.length - 1, 1);
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - ((v - min) / (max - min || 1)) * (h - 6) - 3).toFixed(1)}`)
    .join(" ");
}

export function Spark({ values, className }: { values: number[]; className?: string }) {
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden className={cn("h-8 w-full", className)}>
      <path d={path(values, 100, 32)} fill="none" stroke="var(--mint)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function KpiCard({ kpi }: { kpi: Kpi }) {
  return (
    <div className="glass min-w-0 rounded-2xl p-4">
      <p className="truncate text-sm text-muted-foreground">{kpi.label}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="text-3xl font-semibold tracking-tight">{kpi.value}</p>
        <Delta n={kpi.delta} />
      </div>
      <Spark values={kpi.spark} className="mt-3 opacity-80" />
    </div>
  );
}

export function AreaChart({ values, labels }: { values: number[]; labels: string[] }) {
  const d = path(values, 600, 180);
  const fill = useId();
  return (
    <div>
      <div className="well rounded-xl p-3">
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Trend chart" className="h-48 w-full">
          <defs>
            <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--mint)" stopOpacity="0.35" />
              <stop offset="1" stopColor="var(--mint)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[45, 90, 135].map((y) => (
            <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="var(--border)" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${d} L600,180 L0,180 Z`} fill={`url(#${fill})`} />
          <path d={d} fill="none" stroke="var(--mint)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}

const SWATCH = ["var(--mint)", "var(--lime)", "var(--iris)", "var(--offwhite)", "var(--royal)"];

/** Horizontal bars: the clearest way to compare a handful of named things. */
export function Bars({ items }: { items: { name: string; value: number; text?: string }[] }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="grid gap-3">
      {items.map((it, i) => (
        <li key={`${it.name}-${i}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
          <span className="truncate text-sm">{it.name}</span>
          <span className="text-sm font-medium tabular-nums">{it.text ?? it.value}</span>
          <span className="well col-span-2 h-2 overflow-hidden rounded-full">
            <span
              className="block h-full rounded-full"
              style={{ width: `${Math.max(4, (it.value / max) * 100)}%`, background: SWATCH[i % SWATCH.length] }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ items }: { items: { name: string; value: number }[] }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 42 42" role="img" aria-label="Share chart" className="size-36 shrink-0 -rotate-90">
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--muted)" strokeWidth="5" />
        {items.map((it, i) => {
          const share = (it.value / total) * 100;
          const el = (
            <circle
              key={it.name}
              cx="21"
              cy="21"
              r="15.9"
              fill="none"
              stroke={SWATCH[i % SWATCH.length]}
              strokeWidth="5"
              strokeDasharray={`${Math.max(share - 1, 0)} ${100 - Math.max(share - 1, 0)}`}
              strokeDashoffset={-offset}
            />
          );
          offset += share;
          return el;
        })}
      </svg>
      <ul className="grid min-w-[9rem] flex-1 gap-2 text-sm">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: SWATCH[i % SWATCH.length] }} />
            <span className="min-w-0 flex-1 truncate">{it.name}</span>
            <span className="font-medium tabular-nums">{Math.round((it.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScoreBar({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="well h-1.5 w-14 overflow-hidden rounded-full">
        <span
          className={cn("block h-full rounded-full", n >= 70 ? "bg-mint" : n >= 45 ? "bg-lime" : "bg-destructive")}
          style={{ width: `${n}%` }}
        />
      </span>
      <span className="font-medium tabular-nums">{n}</span>
    </span>
  );
}

export function CellView({ cell }: { cell: Cell }) {
  if (cell.kind === "badge") return <Status word={cell.text} />;
  if (cell.kind === "score") return <ScoreBar n={cell.n} />;
  if (cell.kind === "chg")
    return <span className={cn("font-medium tabular-nums", cell.n >= 0 ? "text-mint" : "text-destructive")}>{cell.text}</span>;
  return <span>{cell.text}</span>;
}

export function SearchBar({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-9"
      />
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="well grid justify-items-center gap-2 rounded-xl px-5 py-10 text-center">
      <Inbox aria-hidden className="size-8 text-muted-foreground" />
      <p className="font-semibold">{title}</p>
      <p className="max-w-[46ch] text-sm text-muted-foreground">{children}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="glass grid justify-items-center gap-2 rounded-2xl px-5 py-12 text-center">
      <AlertTriangle aria-hidden className="size-8 text-destructive" />
      <p className="text-lg font-semibold">This screen could not be loaded</p>
      <p className="max-w-[46ch] text-sm text-muted-foreground">
        Nothing was lost. Try again, and if it keeps happening check System Health.
      </p>
      <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
        <RefreshCw aria-hidden /> Retry
      </Button>
    </div>
  );
}

export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 @3xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="shimmer h-28 rounded-2xl" />
        ))}
      </div>
      <div className="shimmer h-64 rounded-2xl" />
      <div className="shimmer h-40 rounded-2xl" />
    </div>
  );
}

export type Event = { text: string; who: string; when: string; result: string; ai: boolean };

export function Timeline({ events, onOpen }: { events: Event[]; onOpen?: (e: Event) => void }) {
  return (
    <ol className="grid">
      {events.map((e, i) => (
        <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
          <span className="flex flex-col items-center">
            <span className={cn("mt-1.5 size-2.5 rounded-full", e.ai ? "bg-mint" : "bg-iris")} />
            {i < events.length - 1 && <span className="w-px flex-1 bg-border" />}
          </span>
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 pb-4">
            <div className="min-w-0 flex-1 basis-48">
              <p className="text-sm font-medium break-words">{e.text}</p>
              <p className="text-xs text-muted-foreground">
                {e.who} · {e.when}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Status word={e.result} />
              {onOpen && (
                <Button variant="ghost" size="xs" onClick={() => onOpen(e)}>
                  View Details
                </Button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Label and value pairs, for detail panels. */
export function Facts({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-4 @2xl:grid-cols-3">
      {items.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{f.label}</dt>
          <dd className="mt-1 text-sm font-medium break-words">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
