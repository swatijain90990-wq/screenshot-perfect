import { ArrowUp, Brain, Copy, Eraser, Hand, History, KeyRound, ListChecks, Mic, Paperclip, Play, Square, X, Zap } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import eyesClosed from "@/assets/ayra-eyes-closed.webp.asset.json";
import listening from "@/assets/ayra-listening.webp.asset.json";
import mouthAh from "@/assets/ayra-mouth-ah.webp.asset.json";
import mouthOh from "@/assets/ayra-mouth-oh.webp.asset.json";
import portrait from "@/assets/ayra-portrait.webp.asset.json";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { preview } from "./kit";

// Where each expression sits on the portrait, as a share of its width and height.
const EYES = { left: "30.816%", top: "33.691%", width: "38.628%", height: "7.812%" };
const MOUTH = { left: "38.194%", top: "45.166%", width: "23.438%", height: "10.01%" };

export type Mode = "idle" | "listening" | "thinking" | "speaking";
export type Mouth = "closed" | "ah" | "oh";

/** The mouth she makes for one letter of what she is saying. */
export function mouthFor(ch: string): Mouth {
  if (/[aei]/i.test(ch)) return "ah";
  if (/[\sbmp.,?!:;'"]/i.test(ch) || !ch) return "closed";
  return "oh";
}

const TOOLS = [
  { id: "key", name: "Key", use: "Logins & Accounts", Icon: KeyRound },
  { id: "brain", name: "Brain", use: "Rules & AI Choice", Icon: Brain },
  { id: "task", name: "Task", use: "Schedule & Auto Work", Icon: ListChecks },
  { id: "mic", name: "Mic", use: "Voice Control", Icon: Mic },
] as const;

const LOG = [
  ["Crawl finished on 4 sites", "Crawl Agent, 9 min ago"],
  ["38 prospects added to the review queue", "Prospect Extractor, 24 min ago"],
  ["Keyword scores refreshed for 12 countries", "Keyword Analyst, 1 h ago"],
  ["Search data provider is responding slowly", "System Health, 1 h ago"],
  ["Weekly SEO growth report is ready", "Attribution Analyst, 3 h ago"],
  ["214 email addresses verified", "Contact Enricher, 6 h ago"],
] as const;

function Tip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}

export function AyraFace({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative block overflow-hidden rounded-full bg-navy", className)}>
      <img src={portrait.url} alt="" className="absolute top-[-58%] left-[-40%] w-[180%] max-w-none" />
    </span>
  );
}

function AyraFigure({ mode, mouth }: { mode: Mode; mouth: Mouth }) {
  const [blink, setBlink] = useState(false);
  const figure = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const next = (delay: number) => {
      t = window.setTimeout(() => {
        setBlink(true);
        t = window.setTimeout(() => {
          setBlink(false);
          next(Math.random() < 0.18 ? 180 : 2200 + Math.random() * 3600);
        }, 130);
      }, delay);
    };
    next(1500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    const lean = (e: PointerEvent) => {
      const el = figure.current;
      if (!el || e.pointerType === "touch") return;
      el.style.setProperty("--px", `${((e.clientX / window.innerWidth - 0.5) * 9).toFixed(1)}px`);
      el.style.setProperty("--py", `${((e.clientY / window.innerHeight - 0.5) * 5).toFixed(1)}px`);
    };
    window.addEventListener("pointermove", lean, { passive: true });
    return () => window.removeEventListener("pointermove", lean);
  }, []);
  return (
    <div className="ayra-frame">
      <div
        ref={figure}
        data-mode={mode}
        data-mouth={mouth}
        className={cn("ayra-figure", mode === "thinking" && "ayra-think", mode === "speaking" && "ayra-talk")}
      >
        <div className="ayra-breath">
          <img src={portrait.url} alt="AYRA, the AI CEO" fetchPriority="high" className="inset-0 size-full" draggable={false} />
          <img
            src={mouthOh.url}
            alt=""
            style={MOUTH}
            className={cn("transition-opacity duration-75", mouth === "oh" ? "opacity-100" : "opacity-0")}
          />
          <img
            src={mouthAh.url}
            alt=""
            style={MOUTH}
            className={cn("transition-opacity duration-75", mouth === "ah" ? "opacity-100" : "opacity-0")}
          />
          <img
            src={listening.url}
            alt=""
            className={cn("inset-0 size-full transition-opacity duration-500", mode === "listening" ? "opacity-100" : "opacity-0")}
          />
          <img
            src={eyesClosed.url}
            alt=""
            style={EYES}
            className={cn("transition-opacity duration-75", blink ? "opacity-100" : "opacity-0")}
          />
        </div>
      </div>
    </div>
  );
}

type Line = { who: "boss" | "ayra"; text: string };
const NOT_YET = "I am not connected yet. This panel shows how I will look and answer once my brain is built.";

/** AYRA's zone, top to bottom: name, her picture, four tools, her output, mode and start, message box. */
export function AyraPanel({ corner }: { corner?: ReactNode }) {
  const [tool, setTool] = useState<string | null>(null);
  const [tab, setTab] = useState<"updates" | "log">("updates");
  const [lines, setLines] = useState<Line[]>([
    { who: "ayra", text: "38 prospects are waiting for your review, and the weekly SEO growth report is ready." },
  ]);
  const [cleared, setCleared] = useState(false);
  const [auto, setAuto] = useState(true);
  const [running, setRunning] = useState(true);
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("idle");
  const [mouth, setMouth] = useState<Mouth>("closed");
  const timer = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const open = TOOLS.find((t) => t.id === tool);
  const updates = tab === "updates";
  useEffect(() => {
    box.current?.scrollTo({ top: updates ? box.current.scrollHeight : 0 });
  }, [lines.length, updates, mode]);
  /** Back to her resting face, dropping any reaction still on its way. */
  const rest = () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
    setMode("idle");
    setMouth("closed");
  };
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearInterval(timer.current);
    },
    [],
  );
  /** Her mouth follows the words, letter by letter, then closes. */
  const speak = (words: string) => {
    setMode("speaking");
    const from = performance.now();
    timer.current = window.setInterval(() => {
      const pos = Math.floor(((performance.now() - from) / 1000) * 15);
      if (pos > words.length) return rest();
      setMouth(mouthFor(words.charAt(pos)));
    }, 80);
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    rest();
    setTool(null);
    setTab("updates");
    setLines((l) => [...l, { who: "boss", text: text.trim() }]);
    setText("");
    if (!running) return setLines((l) => [...l, { who: "ayra", text: NOT_YET }]);
    setMode("thinking");
    timer.current = window.setTimeout(() => {
      setLines((l) => [...l, { who: "ayra", text: NOT_YET }]);
      speak(NOT_YET);
    }, 1400);
  };
  const state = running ? (auto ? "Ready, working in Auto" : "Ready") : "Stopped";
  const say = mode === "thinking" ? "Working on it" : mode === "listening" ? "Listening" : state;
  const empty = updates ? !lines.length : cleared;
  const icon = "size-9 shrink-0 rounded-lg pointer-coarse:size-9";
  return (
    <aside aria-label="AYRA" data-tool={tool ?? undefined} className="ayra-panel h-full w-full overflow-hidden bg-navy-deep">
      <div className="flex h-11 items-center gap-2 border-b px-4">
        <h2 className="text-lg leading-none font-semibold tracking-tight">AYRA</h2>
        <Tip text={say}>
          <span
            role="status"
            aria-label={say}
            className={cn("size-2 rounded-full", running ? "bg-mint" : "bg-destructive")}
          />
        </Tip>
        {corner && <span className="ml-auto">{corner}</span>}
      </div>
      <AyraFigure mode={mode} mouth={mouth} />
      <div role="group" aria-label="AYRA's tools" className="grid h-13 grid-cols-4 items-center gap-2 border-y px-2">
        {TOOLS.map(({ id, name, use, Icon }) => (
          <Tip key={id} text={`${name}: ${use}`}>
            <button
              type="button"
              aria-label={`${name}: ${use}`}
              aria-pressed={tool === id}
              onClick={() => setTool(tool === id ? null : id)}
              className="grid h-10 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/8 hover:text-foreground aria-pressed:bg-mint aria-pressed:text-ink"
            >
              <Icon className="size-5" />
            </button>
          </Tip>
        ))}
      </div>
      {open ? (
        <section aria-label={open.name} className="flex min-h-0 flex-col">
          <div className="flex shrink-0 items-center gap-2 py-2 pr-2 pl-4">
            <h3 className="min-w-0 flex-1 truncate text-sm">
              <b className="font-semibold">{open.name}</b> <span className="text-muted-foreground">{open.use}</span>
            </h3>
            <Button size="icon-sm" variant="ghost" className="rounded-lg" aria-label="Back to updates" onClick={() => setTool(null)}>
              <X />
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            <p className="well rounded-lg p-3 text-sm text-muted-foreground">
              {open.name} is designed but not connected yet. Its controls for {open.use.toLowerCase()} will appear here.
            </p>
          </div>
        </section>
      ) : (
        <section aria-label="Output" className="flex min-h-0 flex-col">
          <div className="flex shrink-0 items-center gap-2 border-b pr-2 pl-4">
            <div role="tablist" aria-label="Output" className="flex min-w-0 flex-1 gap-4">
              {(
                [
                  ["updates", "AYRA Updates"],
                  ["log", "Activity Log"],
                ] as const
              ).map(([id, name]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className="-mb-px h-10 cursor-pointer truncate border-b-2 border-transparent text-sm font-medium text-muted-foreground aria-selected:border-mint aria-selected:text-foreground"
                >
                  {name}
                </button>
              ))}
            </div>
            <Tip text="Copy: take this text with you">
              <Button size="icon-sm" variant="ghost" className="rounded-lg" aria-label="Copy" disabled={empty} onClick={() => preview("Copy")}>
                <Copy />
              </Button>
            </Tip>
            <Tip text="Clear: empty this list">
              <Button
                size="icon-sm"
                variant="ghost"
                className="rounded-lg"
                aria-label="Clear"
                disabled={empty}
                onClick={() => (updates ? setLines([]) : setCleared(true))}
              >
                <Eraser />
              </Button>
            </Tip>
          </div>
          <div
            ref={box}
            role={updates ? "log" : "region"}
            aria-label={updates ? "AYRA Updates" : "Activity Log"}
            tabIndex={0}
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-3"
          >
            {updates ? (
              <ol className="space-y-4">
                {lines.map((l, i) => (
                  <li key={i} className={cn("flex flex-col gap-2", l.who === "boss" && "items-end")}>
                    <p
                      className={cn(
                        "max-w-full text-sm leading-relaxed break-words whitespace-pre-wrap",
                        l.who === "boss" && "max-w-[88%] rounded-lg bg-foreground/10 px-3 py-2",
                      )}
                    >
                      {l.text}
                    </p>
                  </li>
                ))}
                {mode === "thinking" && (
                  <li aria-label="AYRA is working" className="level flex h-4 items-center gap-1">
                    {[0, 140, 280].map((d) => (
                      <span key={d} className="h-full w-1 rounded-full bg-mint" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </li>
                )}
              </ol>
            ) : (
              !cleared && (
                <ol className="space-y-3">
                  {LOG.map(([t, who]) => (
                    <li key={t} className="text-sm leading-snug">
                      <p className="break-words">{t}</p>
                      <p className="text-xs text-muted-foreground">{who}</p>
                    </li>
                  ))}
                </ol>
              )
            )}
            {empty && (
              <p className="text-sm text-muted-foreground">{updates ? "Send a message below to start." : "Nothing new yet."}</p>
            )}
          </div>
        </section>
      )}
      <div className="ayra-foot border-t px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2">
          <div role="group" aria-label="How AYRA works" className="flex rounded-lg border p-0.5">
            {(
              [
                [true, "Auto", Zap, "Auto: works without asking"],
                [false, "Manual", Hand, "Manual: asks you before each action"],
              ] as const
            ).map(([a, name, Icon, use]) => (
              <Tip key={name} text={use}>
                <button
                  type="button"
                  aria-pressed={auto === a}
                  onClick={() => setAuto(a)}
                  className="flex h-8 cursor-pointer items-center gap-1 rounded-[10px] px-2 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-foreground/14 aria-pressed:text-foreground"
                >
                  <Icon className="size-3.5" /> {name}
                </button>
              </Tip>
            ))}
          </div>
          <Button
            variant={running ? "secondary" : "default"}
            className="h-9 min-w-0 flex-1 rounded-lg px-2 pointer-coarse:h-9"
            onClick={() => {
              rest();
              setRunning(!running);
            }}
          >
            {running ? <Square className="size-3.5!" /> : <Play />}
            {running ? "Stop AYRA" : "Start AYRA"}
          </Button>
        </div>
        <form onSubmit={send} className="well mt-3 flex items-center rounded-lg p-1">
          <Tip text="Attach: add a photo or file">
            <Button type="button" size="icon" variant="ghost" className={icon} aria-label="Attach" onClick={() => preview("Attach")}>
              <Paperclip />
            </Button>
          </Tip>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message AYRA..."
            aria-label="Message to AYRA"
            autoComplete="off"
            className="h-9 min-w-0 flex-1 bg-transparent px-1 text-base outline-hidden placeholder:text-muted-foreground md:text-sm"
          />
          <Tip text="History: see everything from before">
            <Button type="button" size="icon" variant="ghost" className={icon} aria-label="History" onClick={() => preview("History")}>
              <History />
            </Button>
          </Tip>
          <Tip text={mode === "speaking" ? "Stop speaking" : mode === "listening" ? "Stop listening" : "Voice: say it instead of typing"}>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn(icon, mode === "listening" && "bg-lime text-ink hover:bg-lime")}
              aria-label={mode === "listening" ? "Stop listening" : mode === "speaking" ? "Stop speaking" : "Voice"}
              aria-pressed={mode === "listening"}
              onClick={() => {
                const idle = mode === "idle";
                rest();
                if (idle) setMode("listening");
              }}
            >
              {mode === "speaking" ? <Square /> : <Mic />}
            </Button>
          </Tip>
          <Button type="submit" size="icon" className={cn(icon, "ml-1")} aria-label="Send" disabled={!text.trim()}>
            <ArrowUp />
          </Button>
        </form>
      </div>
    </aside>
  );
}
