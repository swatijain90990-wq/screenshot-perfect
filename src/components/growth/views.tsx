import { Link } from "@tanstack/react-router";
import { Bot, Download, Eye, FileBarChart, FileSearch } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { dataset, kpis, pick, rng, rows, series, WHEN, type DataSet, type Row } from "@/lib/growth/data";
import { saveCsv } from "@/lib/growth/export";
import { slug, type Found, type Kind } from "@/lib/growth/nav";
import { cn } from "@/lib/utils";

import {
  AreaChart,
  Bars,
  CellView,
  Donut,
  Empty,
  Facts,
  Glass,
  KpiCard,
  Pill,
  SearchBar,
  Status,
  Timeline,
  useKept,
  type Event,
} from "./kit";

type Props = { at: Found; from: "seo" | "leads" | undefined; record?: number | undefined };

/** How many sample records a page holds; every sub-page of a page reads the same ones. */
const RECORDS = 24;
const recordsOf = (at: Found) => rows(at.view.data, at.page.id, RECORDS);

/** Downloads records as a spreadsheet file and says so. */
function exportCsv(name: string, header: string[], lines: string[][]) {
  const file = `${slug(name)}.csv`;
  saveCsv(file, header, lines);
  toast.success("Export downloaded", { description: `${lines.length} rows saved as ${file}.` });
}

/** Downloads every record of the open sub-page. */
export function exportView(at: Found, name = `${at.page.name} ${at.view.name}`) {
  exportCsv(
    name,
    dataset(at.view.data).cols.map((c) => c.label),
    recordsOf(at).map((r) => r.cells.map((c) => c.text)),
  );
}

/** The first few values of a record as one sentence, so sample notes speak about the record they sit on. */
function gist(set: DataSet, row: Row) {
  return set.cols
    .slice(1, 4)
    .flatMap((c, i) => (row.cells[i + 1]?.text ? [`${c.label.toLowerCase()} ${row.cells[i + 1]!.text}`] : []))
    .join(", ");
}

const RANGES = [
  { id: "7", name: "7 days", labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  { id: "30", name: "30 days", labels: ["Week 1", "Week 2", "Week 3", "Week 4"] },
  { id: "90", name: "90 days", labels: ["Oct", "Nov", "Dec"] },
];

/** A row of joined keys for choosing one of a few things. */
export function Choice({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="well strip flex max-w-full gap-1 rounded-xl p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={cn(
            "h-7 cursor-pointer rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors pointer-coarse:h-9",
            o.id === value
              ? "bg-linear-to-b from-foreground/25 to-foreground/12 text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/30%),0_2px_4px_oklch(0_0_0/40%)]"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}

function events(at: Found, count: number): Event[] {
  const set = dataset(at.view.data);
  const r = rng(`events:${at.page.id}:${at.view.id}`);
  const agents = pick("agent", at.page.id, 4);
  const people = pick("person", at.page.id, 3);
  const ai = ["Refreshed", "Scored", "Added", "Re-checked", "Flagged"];
  const human = ["Approved", "Rejected", "Exported", "Reviewed", "Changed the rules for"];
  return Array.from({ length: count }, (_, i) => {
    const byAi = r() > 0.35;
    const n = Math.round(3 + r() * 240);
    const verb = (byAi ? ai : human)[Math.floor(r() * 5)] ?? "Updated";
    return {
      text: `${verb} ${n} ${n === 1 ? set.one : set.many}`,
      who: (byAi ? agents : people)[i % (byAi ? agents.length : people.length)] ?? "System",
      when: WHEN[Math.min(i, WHEN.length - 1)] ?? "",
      result: r() > 0.12 ? "Success" : byAi ? "Partial" : "Pending",
      ai: byAi,
    };
  });
}

/** The first sub-page of a kind on this page, so a button can lead there. */
function target(at: Found, kind: Kind) {
  const v = at.page.subs.find((s) => s.kind === kind);
  return v ? { m: at.module.id, s: at.sub.id, p: at.page.id, v: v.id } : undefined;
}

function Jump({ at, from, kind, record, children }: Props & { kind: Kind; children: ReactNode }) {
  const to = target(at, kind);
  if (!to) return null;
  return (
    <Button asChild variant="outline" size="sm">
      <Link to="/$m/$s/$p/$v" params={to} search={{ ...(from ? { from } : {}), ...(record === undefined ? {} : { r: record }) }}>
        {children}
      </Link>
    </Button>
  );
}

function DataTable({
  cols,
  list,
  onOpen,
  extra,
  compact,
}: {
  compact?: boolean;
  cols: { label: string; i: number }[];
  list: Row[];
  onOpen?: (r: Row) => void;
  extra?: { label: string; render: (r: Row) => ReactNode };
}) {
  return (
    <div className="strip -mx-5 px-5">
      <table className={cn("w-full text-left text-sm", compact ? "min-w-[30rem]" : "min-w-[44rem]")}>
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            {cols.map((c) => (
              <th key={c.label} scope="col" className="py-2.5 pr-4 font-medium whitespace-nowrap">
                {c.label}
              </th>
            ))}
            {extra && (
              <th scope="col" className="py-2.5 text-right font-medium">
                {extra.label}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.id} className="border-b last:border-0 hover:bg-accent/50">
              {cols.map((c, ci) => {
                const cell = r.cells[c.i];
                if (!cell) return <td key={c.label} />;
                return (
                  <td key={c.label} className="max-w-[18rem] py-3 pr-4 align-middle">
                    {ci === 0 && onOpen ? (
                      <button
                        type="button"
                        onClick={() => onOpen(r)}
                        className="cursor-pointer text-left font-medium underline-offset-4 hover:underline"
                      >
                        {cell.text}
                      </button>
                    ) : (
                      <CellView cell={cell} />
                    )}
                  </td>
                );
              })}
              {extra && <td className="py-2 text-right whitespace-nowrap">{extra.render(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The side panel that opens for one record. */
function RecordPanel({ row, at, from, onClose }: Props & { row: Row | undefined; onClose: () => void }) {
  const set = dataset(at.view.data);
  // The details sub-page opens on this same record when it reads the same records.
  const same = at.page.subs.find((s) => s.kind === "detail")?.data === at.view.data;
  return (
    <Sheet open={!!row} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-xl">{row?.cells[0]?.text}</SheetTitle>
          <SheetDescription>
            {set.one.charAt(0).toUpperCase() + set.one.slice(1)} in {at.page.name}
          </SheetDescription>
        </SheetHeader>
        {row && (
          <div className="mt-6 grid gap-6 @container">
            <Facts
              items={set.cols.slice(1).map((c, i) => ({
                label: c.label,
                value: row.cells[i + 1] ? <CellView cell={row.cells[i + 1]!} /> : "",
              }))}
            />
            <div className="well rounded-xl p-4 text-sm">
              <p className="mb-1 flex items-center gap-2 font-semibold">
                <Bot aria-hidden className="size-4 text-mint" /> AI summary
              </p>
              <p className="text-muted-foreground">
                {row.cells[0]?.text}: {gist(set, row)}. This is a sample note; AI-written advice needs live data.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Jump at={at} from={from} kind="detail" record={same ? row.id : undefined}>
                <Eye aria-hidden /> View Details
              </Jump>
              <Jump at={at} from={from} kind="evidence">
                <FileSearch aria-hidden /> View Evidence
              </Jump>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Overview({ at, from }: Props) {
  const [range, setRange] = useState("30");
  const seed = `${at.page.id}:${at.view.id}`;
  const set = dataset(at.view.data);
  const top = useMemo(() => recordsOf(at).slice(0, 5), [at]);
  const labels = RANGES.find((r) => r.id === range)?.labels ?? [];
  const [open, setOpen] = useState<Row>();
  const split = set.cols.find((c) => c.type === "b" || c.type === "p");
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 @3xl:grid-cols-4">
        {kpis(at.view.data, seed).map((k) => (
          <KpiCard key={k.label} kpi={k} />
        ))}
      </div>
      <div className="grid gap-4 @4xl:grid-cols-3">
        <Glass
          title={`${set.many.charAt(0).toUpperCase() + set.many.slice(1)} over time`}
          className="@4xl:col-span-2"
          action={<Choice label="Time range" options={RANGES} value={range} onChange={setRange} />}
        >
          <AreaChart values={series(`${seed}:${range}`, 28)} labels={labels} />
        </Glass>
        {split && (
          <Glass title={`By ${split.label.toLowerCase()}`}>
            <Donut
              items={split.args
                .split("/")
                .slice(0, 5)
                .map((name, i) => ({ name, value: series(`${seed}:${name}`, 1)[0]! + (5 - i) * 6 }))}
            />
          </Glass>
        )}
      </div>
      <div className="grid gap-4 @4xl:grid-cols-3">
        <Glass
          title={`Top ${set.many}`}
          className="@4xl:col-span-2"
          action={
            <Jump at={at} from={from} kind="table">
              View all
            </Jump>
          }
        >
          <DataTable cols={set.cols.slice(0, 4).map((c, i) => ({ label: c.label, i }))} list={top} onOpen={setOpen} compact />
        </Glass>
        <Glass title="Recent activity">
          <Timeline events={events(at, 5)} />
        </Glass>
      </div>
      <RecordPanel row={open} at={at} from={from} onClose={() => setOpen(undefined)} />
    </div>
  );
}

const PER_PAGE = 8;

function TableView({ at, from, queue }: Props & { queue?: boolean }) {
  const set = dataset(at.view.data);
  const seed = `${at.page.id}:${at.view.id}`;
  const all = useMemo(() => recordsOf(at), [at]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<Row>();
  const [decided, setDecided] = useKept<Record<number, string>>(`decided:${seed}`, {});
  const [rejecting, setRejecting] = useState<Row>();

  // In a queue the decision column replaces the record's own approval status.
  const cols = set.cols
    .map((c, i) => ({ label: c.label, i, c }))
    .filter(({ c }) => !(queue && c.type === "b" && /Pending|Approved/.test(c.args)));
  const fi = cols.find(({ c }) => c.type === "b" || c.type === "p");
  const options = queue ? ["Pending", "Approved", "Rejected"] : (fi?.c.args.split("/") ?? []);
  const state = (r: Row) => decided[r.id] ?? "Pending";

  const shown = all.filter((r) => {
    const text = r.cells.map((c) => c.text).join(" ").toLowerCase();
    const value = queue ? state(r) : fi ? r.cells[fi.i]?.text : "";
    return text.includes(q.trim().toLowerCase()) && (filter === "all" || value === filter);
  });
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages - 1);
  const slice = shown.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE);
  const pending = all.filter((r) => state(r) === "Pending").length;

  return (
    <Glass
      title={at.view.name}
      note={
        queue
          ? `${pending} of ${all.length} ${set.many} are waiting for a decision.`
          : `${shown.length} ${shown.length === 1 ? set.one : set.many}`
      }
      action={
        <Button
          variant="outline"
          size="sm"
          disabled={shown.length === 0}
          onClick={() =>
            exportCsv(
              `${at.page.name} ${at.view.name}`,
              [...cols.map((c) => c.label), ...(queue ? ["Decision"] : [])],
              shown.map((r) => [...cols.map((c) => r.cells[c.i]?.text ?? ""), ...(queue ? [state(r)] : [])]),
            )
          }
        >
          <Download aria-hidden /> Export
        </Button>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBar
          label={`Search ${set.many}`}
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(0);
          }}
        />
        {options.length > 0 && (
          <Select
            value={filter}
            onValueChange={(v) => {
              setFilter(v);
              setPage(0);
            }}
          >
            <SelectTrigger className="w-auto min-w-40" aria-label={`Filter by ${queue ? "decision" : fi?.label}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All {queue ? "decisions" : fi?.label.toLowerCase()}</SelectItem>
              {options.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {slice.length === 0 ? (
        <Empty
          title={`No ${set.many} match`}
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQ("");
                setFilter("all");
              }}
            >
              Clear search and filter
            </Button>
          }
        >
          Nothing fits the search and filter you chose. Clear them to see everything again.
        </Empty>
      ) : (
        <DataTable
          cols={cols}
          list={slice}
          onOpen={setOpen}
          {...(queue
            ? {
                extra: {
                  label: "Decision",
                  render: (r: Row) =>
                    state(r) === "Pending" ? (
                      <span className="inline-flex gap-2">
                        <Button size="xs" onClick={() => setDecided((d) => ({ ...d, [r.id]: "Approved" }))}>
                          Approve
                        </Button>
                        <Button size="xs" variant="outline" onClick={() => setRejecting(r)}>
                          Reject
                        </Button>
                      </span>
                    ) : (
                      <Status word={state(r)} />
                    ),
                },
              }
            : {})}
        />
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Page {current + 1} of {pages}
        </span>
        <span className="flex gap-2">
          <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            Next
          </Button>
        </span>
      </div>
      <RecordPanel row={open} at={at} from={from} onClose={() => setOpen(undefined)} />
      <AlertDialog open={!!rejecting} onOpenChange={(o) => !o && setRejecting(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject {rejecting?.cells[0]?.text}?</AlertDialogTitle>
            <AlertDialogDescription>
              It leaves the queue and is recorded in the review history. You can find it again under Rejected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep in queue</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (rejecting) setDecided((d) => ({ ...d, [rejecting.id]: "Rejected" }));
                setRejecting(undefined);
              }}
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Glass>
  );
}

function Detail({ at, from, record }: Props) {
  const set = dataset(at.view.data);
  const seed = `${at.page.id}:${at.view.id}`;
  const list = useMemo(() => recordsOf(at), [at]);
  const [id, setId] = useState(String(record ?? 0));
  const row = list.find((r) => String(r.id) === id) ?? list[0]!;
  const r = rng(`${seed}:${id}`);
  const factors = ["Demand", "Fit", "Confidence", "Freshness"].map((name) => ({
    name,
    value: Math.round(40 + r() * 58),
  }));
  return (
    <div className="grid gap-4 @4xl:grid-cols-3">
      <div className="grid content-start gap-4 @4xl:col-span-2">
        <Glass>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs tracking-wide text-muted-foreground uppercase">{set.one}</p>
              <h3 className="mt-1 text-2xl font-semibold break-words">{row.cells[0]?.text}</h3>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="record" className="text-xs text-muted-foreground">
                Viewing
              </Label>
              <Select value={String(row.id)} onValueChange={setId}>
                <SelectTrigger id="record" className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {list.map((x) => (
                    <SelectItem key={x.id} value={String(x.id)}>
                      {x.cells[0]?.text}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="@container">
            <Facts
              items={set.cols.slice(1).map((c, i) => ({
                label: c.label,
                value: row.cells[i + 1] ? <CellView cell={row.cells[i + 1]!} /> : "",
              }))}
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
            <Jump at={at} from={from} kind="evidence">
              <FileSearch aria-hidden /> View Evidence
            </Jump>
            <Jump at={at} from={from} kind="history">
              History
            </Jump>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                exportCsv(
                  `${at.page.name} ${row.cells[0]?.text ?? set.one}`,
                  set.cols.map((c) => c.label),
                  [row.cells.map((c) => c.text)],
                )
              }
            >
              <Download aria-hidden /> Export
            </Button>
          </div>
        </Glass>
        <Glass title="Trend, last 90 days">
          <AreaChart values={series(`${seed}:${id}:trend`, 28)} labels={["Oct", "Nov", "Dec"]} />
        </Glass>
      </div>
      <div className="grid content-start gap-4">
        <Glass title="AI summary">
          <p className="text-sm text-muted-foreground">
            {row.cells[0]?.text}: {gist(set, row)}. This is a sample note; AI-written advice needs live data.
          </p>
        </Glass>
        <Glass title="What drives the score">
          <Bars items={factors} />
        </Glass>
        <Glass title="Activity">
          <Timeline events={events(at, 4)} />
        </Glass>
      </div>
    </div>
  );
}

function Analytics({ at }: Props) {
  const [range, setRange] = useState("30");
  const set = dataset(at.view.data);
  const seed = `${at.page.id}:${at.view.id}:${range}`;
  const list = useMemo(() => rows(at.view.data, seed, 6), [at.view.data, seed]);
  const split = set.cols.find((c) => c.type === "b" || c.type === "p");
  const mi = set.cols.findIndex((c, i) => i > 0 && ["n", "money", "score", "pct"].includes(c.type));
  const metric = set.cols[mi];
  const r = rng(seed);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{at.view.name}</h3>
        <Choice label="Time range" options={RANGES} value={range} onChange={setRange} />
      </div>
      <div className="grid gap-4 @4xl:grid-cols-2">
        <Glass title={`${set.many.charAt(0).toUpperCase() + set.many.slice(1)} over time`} className="@4xl:col-span-2">
          <AreaChart values={series(seed, 28)} labels={RANGES.find((x) => x.id === range)?.labels ?? []} />
        </Glass>
        <Glass title="By country">
          <Bars
            items={pick("country", seed, 6).map((name) => {
              const value = Math.round(20 + r() * 80);
              return { name, value, text: `${value}%` };
            })}
          />
        </Glass>
        {split && (
          <Glass title={`By ${split.label.toLowerCase()}`}>
            <Donut
              items={split.args
                .split("/")
                .slice(0, 5)
                .map((name) => ({ name, value: Math.round(10 + r() * 50) }))}
            />
          </Glass>
        )}
        {metric && (
          <Glass title={`Highest ${metric.label.toLowerCase()}`} className={split ? "@4xl:col-span-2" : ""}>
            <Bars
              items={[...list]
                .sort((a, b) => (b.cells[mi]?.n ?? 0) - (a.cells[mi]?.n ?? 0))
                .map((x) => ({ name: x.cells[0]?.text ?? "", value: x.cells[mi]?.n ?? 0, text: x.cells[mi]?.text ?? "" }))}
            />
          </Glass>
        )}
      </div>
    </div>
  );
}

function History({ at }: Props) {
  const [who, setWho] = useState("all");
  const [open, setOpen] = useState<Event>();
  const all = events(at, 12);
  const shown = all.filter((e) => who === "all" || (who === "ai") === e.ai);
  const groups = [
    { name: "Today", list: shown.filter((e) => /min|h ago/.test(e.when)) },
    { name: "Earlier", list: shown.filter((e) => !/min|h ago/.test(e.when)) },
  ].filter((g) => g.list.length);
  return (
    <Glass
      title={at.view.name}
      note="Every change, newest first, with who or what made it."
      action={
        <Choice
          label="Who made the change"
          value={who}
          onChange={setWho}
          options={[
            { id: "all", name: "Everything" },
            { id: "ai", name: "AI agents" },
            { id: "people", name: "People" },
          ]}
        />
      }
    >
      {groups.length === 0 ? (
        <Empty title="Nothing here yet">No activity of this kind has been recorded.</Empty>
      ) : (
        groups.map((g) => (
          <div key={g.name} className="mb-2">
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.name}</p>
            <Timeline events={g.list} onOpen={setOpen} />
          </div>
        ))
      )}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl">{open?.text}</DialogTitle>
            <DialogDescription>
              {open?.who} · {open?.when}
            </DialogDescription>
          </DialogHeader>
          {open && (
            <div className="@container">
              <Facts
                items={[
                  { label: "Made by", value: open.ai ? "AI agent" : "Person" },
                  { label: "Result", value: <Status word={open.result} /> },
                  { label: "Area", value: at.page.name },
                ]}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Glass>
  );
}

type Prefs = {
  country: string;
  language: string;
  schedule: string;
  score: number;
  confidence: number;
  auto: boolean;
  ask: boolean;
  notify: boolean;
};
const DEFAULTS: Prefs = {
  country: "All countries",
  language: "All languages",
  schedule: "Every hour",
  score: 55,
  confidence: 70,
  auto: true,
  ask: true,
  notify: false,
};

function Settings({ at }: Props) {
  const set = dataset(at.view.data);
  const seed = `${at.page.id}:${at.view.id}`;
  const [saved, setSaved] = useKept<Prefs>(`settings:${seed}`, DEFAULTS);
  const [draft, setDraft] = useState(saved);
  const put = (change: Partial<Prefs>) => setDraft((d) => ({ ...d, ...change }));
  const differs = (a: Prefs, b: Prefs) => JSON.stringify(a) !== JSON.stringify(b);
  const selects = [
    ["country", "Countries", ["All countries", ...pick("country", seed, 5)]],
    ["language", "Languages", ["All languages", ...pick("lang", seed, 5)]],
    ["schedule", "Schedule", ["Every hour", "Every 6 hours", "Every day", "Every week"]],
  ] as const;
  const sliders = [
    ["score", "Minimum score to show"],
    ["confidence", "Minimum confidence to act"],
  ] as const;
  const toggles = [
    ["auto", "Run automatically", `The AI keeps ${set.many} up to date without being asked.`],
    ["ask", "Ask before changes go live", "Anything that changes a public page waits for approval."],
    ["notify", "Notify me about important changes", "A note appears in AYRA Updates."],
  ] as const;
  return (
    <div className="grid gap-4 @4xl:grid-cols-2">
      <Glass title="Scope" note={`Which ${set.many} this page covers.`}>
        <div className="grid gap-4">
          {selects.map(([key, name, list]) => (
            <div key={key} className="grid gap-1.5">
              <Label htmlFor={`set-${key}`}>{name}</Label>
              <Select value={draft[key]} onValueChange={(v) => put({ [key]: v })}>
                <SelectTrigger id={`set-${key}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {list.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </Glass>
      <div className="grid content-start gap-4">
        <Glass title="Thresholds">
          <div className="grid gap-6">
            {sliders.map(([key, label]) => (
              <div key={key} className="grid gap-3">
                <Label className="flex justify-between">
                  {label} <span className="tabular-nums text-muted-foreground">{draft[key]}</span>
                </Label>
                <Slider aria-label={label} value={[draft[key]]} onValueChange={([v]) => put({ [key]: v ?? draft[key] })} max={100} step={5} />
              </div>
            ))}
          </div>
        </Glass>
        <Glass title="Behaviour">
          <ul className="grid gap-4">
            {toggles.map(([key, title, detail]) => (
              <li key={key} className="flex items-center gap-4">
                <label htmlFor={`sw-${key}`} className="min-w-0 flex-1 cursor-pointer">
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="block text-sm text-muted-foreground">{detail}</span>
                </label>
                <Switch id={`sw-${key}`} checked={draft[key]} onCheckedChange={(on) => put({ [key]: on })} />
              </li>
            ))}
          </ul>
        </Glass>
      </div>
      <div className="flex flex-wrap items-center gap-2 @4xl:col-span-2">
        <Button
          disabled={!differs(draft, saved)}
          onClick={() => {
            setSaved(draft);
            toast.success("Settings saved", { description: "They are kept until this tab is reloaded." });
          }}
        >
          Save settings
        </Button>
        <Button variant="ghost" disabled={!differs(draft, DEFAULTS)} onClick={() => setDraft(DEFAULTS)}>
          Reset to defaults
        </Button>
        {differs(draft, saved) && <span className="text-sm text-muted-foreground">You have changes that are not saved.</span>}
      </div>
    </div>
  );
}

function Evidence({ at }: Props) {
  const set = dataset(at.view.data);
  const seed = `${at.page.id}:${at.view.id}`;
  const list = useMemo(() => recordsOf(at).slice(0, 6), [at]);
  const domains = pick("domain", seed, 6);
  const types = ["Web page", "Results page snapshot", "Business registry", "News article", "Job post", "Data provider"];
  const r = rng(seed);
  const confs = list.map(() => Math.round(62 + r() * 36));
  const [open, setOpen] = useState<number>();
  const shown = open === undefined ? undefined : list[open];
  return (
    <div className="grid gap-4 @3xl:grid-cols-2 @6xl:grid-cols-3">
      {list.map((row, i) => {
        const conf = confs[i] ?? 0;
        return (
          <Glass key={row.id} className="grid content-start gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Pill tone="iris">{types[i % types.length]}</Pill>
              <span className="text-xs text-muted-foreground">Captured {WHEN[i + 2]}</span>
            </div>
            <h3 className="font-semibold break-words">{row.cells[0]?.text}</h3>
            <p className="well rounded-lg p-3 text-sm text-muted-foreground">
              "{row.cells[0]?.text}: {gist(set, row)}." Sample quote for this {set.one}.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="truncate text-muted-foreground">{domains[i]}</span>
              <Pill tone={conf >= 80 ? "mint" : "lime"}>{conf}% confidence</Pill>
            </div>
            <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setOpen(i)}>
              <Eye aria-hidden /> Preview
            </Button>
          </Glass>
        );
      })}
      <Dialog open={!!shown} onOpenChange={(o) => !o && setOpen(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl">{shown?.cells[0]?.text}</DialogTitle>
            <DialogDescription>Evidence snapshot from {domains[open ?? 0]}</DialogDescription>
          </DialogHeader>
          {shown && open !== undefined && (
            <div className="grid gap-4 @container">
              <Facts
                items={[
                  { label: "Source", value: domains[open] ?? "" },
                  { label: "Type", value: types[open % types.length] ?? "" },
                  { label: "Captured", value: WHEN[open + 2] ?? "" },
                  { label: "Confidence", value: `${confs[open] ?? 0}%` },
                ]}
              />
              <p className="well rounded-xl p-4 text-sm text-muted-foreground">
                "{shown.cells[0]?.text}: {gist(set, shown)}." Sample quote; saved copies of real sources need live data.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** The first rows of the file an export would produce, with the export itself one press away. */
export function ExportPreview({ at, title, open, onClose }: { at: Found; title: string; open: boolean; onClose: () => void }) {
  const set = dataset(at.view.data);
  const list = useMemo(() => recordsOf(at), [at]);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription>
            The first 6 of {list.length} {set.many} in this file.
          </DialogDescription>
        </DialogHeader>
        <div className="well overflow-hidden rounded-xl px-5 py-1">
          <DataTable cols={set.cols.map((c, i) => ({ label: c.label, i }))} list={list.slice(0, 6)} />
        </div>
        <Button
          className="justify-self-end"
          onClick={() => {
            exportView(at, title);
            onClose();
          }}
        >
          <Download aria-hidden /> Export
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function Reports({ at }: Props) {
  const names = ["Weekly summary", "Monthly performance", "Country comparison", "Executive overview", "Full data export"];
  const [open, setOpen] = useState<string>();
  return (
    <Glass title={at.view.name} note="Ready-made reports. Preview one on screen or export it as a file.">
      <ul>
        {names.map((n, i) => (
          <li key={n} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b py-3.5 first:pt-0 last:border-0 last:pb-0">
            <span className="well grid size-10 shrink-0 place-items-center rounded-xl">
              <FileBarChart aria-hidden className="size-5 text-mint" />
            </span>
            <div className="min-w-[10rem] flex-1">
              <p className="font-medium">
                {at.page.name}: {n}
              </p>
              <p className="text-sm text-muted-foreground">CSV · Last generated {WHEN[i + 3]}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" aria-label={`Preview ${n}`} onClick={() => setOpen(n)}>
                <Eye aria-hidden /> Preview
              </Button>
              <Button variant="outline" size="sm" aria-label={`Export ${n}`} onClick={() => exportView(at, `${at.page.name} ${n}`)}>
                <Download aria-hidden /> Export
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <ExportPreview at={at} title={`${at.page.name}: ${open ?? ""}`} open={!!open} onClose={() => setOpen(undefined)} />
    </Glass>
  );
}

export function Workspace(props: Props) {
  switch (props.at.view.kind) {
    case "overview":
      return <Overview {...props} />;
    case "table":
      return <TableView {...props} />;
    case "queue":
      return <TableView {...props} queue />;
    case "detail":
      return <Detail {...props} />;
    case "analytics":
      return <Analytics {...props} />;
    case "history":
      return <History {...props} />;
    case "settings":
      return <Settings {...props} />;
    case "evidence":
      return <Evidence {...props} />;
    case "reports":
      return <Reports {...props} />;
  }
}

