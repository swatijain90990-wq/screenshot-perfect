import { ArrowUp, Brain, Copy, Eraser, Hand, History, KeyRound, ListChecks, Mic, Paperclip, Play, Square, X, Zap } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import eyesClosed from "@/assets/ayra-eyes-closed.webp.asset.json";
import listening from "@/assets/ayra-listening.webp.asset.json";
import mouthAh from "@/assets/ayra-mouth-ah.webp.asset.json";
import mouthOh from "@/assets/ayra-mouth-oh.webp.asset.json";
import portrait from "@/assets/ayra-portrait.webp.asset.json";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { askAyra, hearAyra } from "@/lib/growth/ayra.functions";
import { cn } from "@/lib/utils";

import { preview, useKept } from "./kit";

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

/** note: something the panel says about itself, such as a failure; it is never sent to the AI as her own words. */
type Line = { who: "boss" | "ayra"; text: string; note?: true };
const HELLO: Line[] = [{ who: "ayra", text: "38 prospects are waiting for your review, and the weekly SEO growth report is ready." }];
const STOPPED = "I am stopped. Press Start AYRA and I will answer.";
const FAILED = "AYRA could not answer just now. Try again.";
/** The longest voice message she listens to in one go. */
const LISTEN_MS = 60_000;

/** AYRA's zone, top to bottom: name, her picture, four tools, her output, mode and start, message box. */
export function AyraPanel({ corner }: { corner?: ReactNode }) {
  const ask = useServerFn(askAyra);
  const hear = useServerFn(hearAyra);
  const [tool, setTool] = useState<string | null>(null);
  const [tab, setTab] = useState<"updates" | "log">("updates");
  const [lines, setLines] = useKept<Line[]>("ayra:lines", HELLO);
  const [past, setPast] = useKept<Line[]>("ayra:past", []);
  const [cleared, setCleared] = useKept("ayra:log-cleared", false);
  const [auto, setAuto] = useKept("ayra:auto", true);
  const [running, setRunning] = useKept("ayra:running", true);
  const [aloud, setAloud] = useKept("ayra:aloud", true);
  const [history, setHistory] = useState(false);
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("idle");
  const [mouth, setMouth] = useState<Mouth>("closed");
  const timer = useRef(0);
  /** Goes up whenever she is interrupted, so an answer that arrives late is dropped. */
  const turn = useRef(0);
  const player = useRef<{ audio: HTMLAudioElement; url: string } | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const open = TOOLS.find((t) => t.id === tool);
  const updates = tab === "updates";
  useEffect(() => {
    box.current?.scrollTo({ top: updates ? box.current.scrollHeight : 0 });
  }, [lines.length, updates, mode]);
  /** Stops her voice, the microphone and anything still on its way. */
  const quiet = () => {
    turn.current++;
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
    if (player.current) {
      player.current.audio.pause();
      URL.revokeObjectURL(player.current.url);
      player.current = null;
    }
    const r = rec.current;
    rec.current = null;
    if (r) {
      r.onstop = null;
      if (r.state !== "inactive") r.stop();
      r.stream.getTracks().forEach((t) => t.stop());
    }
  };
  /** Back to her resting face. */
  const rest = () => {
    quiet();
    setMode("idle");
    setMouth("closed");
  };
  // Leaving the panel hushes her.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => quiet, []);
  const add = (line: Line) => setLines((l) => [...l, line]);
  /** Shows her answer and says it: her mouth follows her voice, or the words alone when she is silent. */
  const speak = async (words: string) => {
    const mine = turn.current;
    const silently = () => {
      add({ who: "ayra", text: words });
      setMode("speaking");
      const from = performance.now();
      timer.current = window.setInterval(() => {
        const pos = Math.floor(((performance.now() - from) / 1000) * 15);
        if (pos > words.length) return rest();
        setMouth(mouthFor(words.charAt(pos)));
      }, 80);
    };
    if (!aloud) return silently();
    try {
      const res = await fetch("/api/ayra/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: words.slice(0, 1200) }),
      });
      if (!res.ok) throw new Error("no voice");
      const url = URL.createObjectURL(await res.blob());
      if (mine !== turn.current) return URL.revokeObjectURL(url);
      const audio = new Audio(url);
      player.current = { audio, url };
      audio.onended = () => mine === turn.current && rest();
      await audio.play();
      if (mine !== turn.current) return;
      add({ who: "ayra", text: words });
      setMode("speaking");
      timer.current = window.setInterval(() => {
        if (!audio.duration) return;
        setMouth(mouthFor(words.charAt(Math.floor((audio.currentTime / audio.duration) * words.length))));
      }, 80);
    } catch {
      if (mine !== turn.current) return;
      quiet();
      turn.current = mine;
      toast("AYRA's voice is not available right now", { description: "Her answer is shown as text." });
      silently();
    }
  };
  /** Sends what the Boss said and brings back her answer. */
  const tell = async (said: string) => {
    rest();
    setTool(null);
    setTab("updates");
    const next: Line[] = [...lines, { who: "boss", text: said }];
    setLines(next);
    if (!running) return add({ who: "ayra", text: STOPPED, note: true });
    const mine = turn.current;
    setMode("thinking");
    const talk = next.filter((l) => !l.note).slice(-12).map((l) => ({ who: l.who, text: l.text.slice(0, 2000) }));
    const r: { text: string; error?: string } = await ask({ data: { lines: talk } }).catch(() => ({ text: "", error: FAILED }));
    if (mine !== turn.current) return;
    if (r.error || !r.text) {
      rest();
      return add({ who: "ayra", text: r.error ?? FAILED, note: true });
    }
    await speak(r.text);
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    const said = text.trim();
    if (!said) return;
    setText("");
    void tell(said);
  };
  /** Turns the recording into words and sends them as a message. */
  const heard = async (take: Blob) => {
    const mine = turn.current;
    if (take.size < 1024) {
      rest();
      return void toast("I did not catch that", { description: "Press the microphone, speak, then press it again." });
    }
    const form = new FormData();
    form.set("audio", new File([take], "voice.webm", { type: take.type || "audio/webm" }));
    const r: { text: string; error?: string } = await hear({ data: form }).catch(() => ({ text: "", error: "AYRA could not hear that. Try again." }));
    if (mine !== turn.current) return;
    if (r.error || !r.text) {
      rest();
      return void toast(r.error ?? "I did not catch any words", { description: "Try again, a little closer to the microphone." });
    }
    void tell(r.text);
  };
  /** Ends the recording; what was said is on its way to her. */
  const stopListening = () => {
    window.clearTimeout(timer.current);
    const r = rec.current;
    rec.current = null;
    if (!r) return rest();
    setMode("thinking");
    if (r.state !== "inactive") r.stop();
    r.stream.getTracks().forEach((t) => t.stop());
  };
  const listen = async () => {
    rest();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
      return void toast.error("This browser cannot record your voice", { description: "Type your message instead." });
    const mine = turn.current;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return void toast.error("The microphone is blocked", { description: "Allow the microphone for this site, then try again." });
    }
    if (mine !== turn.current) return stream.getTracks().forEach((t) => t.stop());
    const r = new MediaRecorder(stream);
    const parts: Blob[] = [];
    r.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    r.onstop = () => void heard(new Blob(parts, { type: r.mimeType || "audio/webm" }));
    rec.current = r;
    r.start();
    setMode("listening");
    timer.current = window.setTimeout(stopListening, LISTEN_MS);
  };
  const copy = async () => {
    const all = updates
      ? lines.map((l) => `${l.who === "boss" ? "Boss" : "AYRA"}: ${l.text}`)
      : LOG.map(([t, who]) => `${t} (${who})`);
    try {
      await navigator.clipboard.writeText(all.join("\n"));
      toast.success("Copied", { description: `${all.length} ${all.length === 1 ? "line" : "lines"} copied.` });
    } catch {
      toast.error("Could not copy", { description: "This browser blocked the clipboard." });
    }
  };
  const everything = [...past, ...lines];
  const state = running ? (auto ? "Ready, working in Auto" : "Ready") : "Stopped";
  const say = mode === "thinking" ? "Working on it" : mode === "listening" ? "Listening" : mode === "speaking" ? "Speaking" : state;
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
            {open.id === "mic" ? (
              <div className="well flex items-center gap-4 rounded-lg p-3">
                <label htmlFor="ayra-aloud" className="min-w-0 flex-1 cursor-pointer">
                  <span className="block text-sm font-medium">Speak answers aloud</span>
                  <span className="block text-sm text-muted-foreground">Off: her answers appear as text only.</span>
                </label>
                <Switch id="ayra-aloud" checked={aloud} onCheckedChange={setAloud} />
              </div>
            ) : (
              <p className="well rounded-lg p-3 text-sm text-muted-foreground">
                {open.name} is designed but not connected yet. Its controls for {open.use.toLowerCase()} will appear here.
              </p>
            )}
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
              <Button size="icon-sm" variant="ghost" className="rounded-lg" aria-label="Copy" disabled={empty} onClick={() => void copy()}>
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
                onClick={() => {
                  if (!updates) return setCleared(true);
                  rest();
                  setPast((p) => [...p, ...lines]);
                  setLines([]);
                }}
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
                        l.note && "text-muted-foreground",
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
            <Button type="button" size="icon" variant="ghost" className={icon} aria-label="History" onClick={() => setHistory(true)}>
              <History />
            </Button>
          </Tip>
          <Tip
            text={
              mode === "speaking"
                ? "Stop speaking"
                : mode === "listening"
                  ? "Stop listening: send what you said"
                  : mode === "thinking"
                    ? "Stop"
                    : "Voice: say it instead of typing"
            }
          >
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn(icon, mode === "listening" && "bg-lime text-ink hover:bg-lime")}
              aria-label={mode === "listening" ? "Stop listening" : mode === "speaking" ? "Stop speaking" : mode === "thinking" ? "Stop" : "Voice"}
              aria-pressed={mode === "listening"}
              onClick={() => {
                if (mode === "idle") void listen();
                else if (mode === "listening") stopListening();
                else rest();
              }}
            >
              {mode === "speaking" || mode === "thinking" ? <Square /> : <Mic />}
            </Button>
          </Tip>
          <Button type="submit" size="icon" className={cn(icon, "ml-1")} aria-label="Send" disabled={!text.trim()}>
            <ArrowUp />
          </Button>
        </form>
      </div>
      <Dialog open={history} onOpenChange={setHistory}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl">History</DialogTitle>
            <DialogDescription>Everything you and AYRA said since this tab was opened, cleared messages included.</DialogDescription>
          </DialogHeader>
          {everything.length ? (
            <ol className="max-h-[50dvh] space-y-3 overflow-y-auto">
              {everything.map((l, i) => (
                <li key={i} className="text-sm leading-relaxed">
                  <p className="text-xs text-muted-foreground">{l.who === "boss" ? "You" : "AYRA"}</p>
                  <p className="break-words whitespace-pre-wrap">{l.text}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing has been said yet.</p>
          )}
        </DialogContent>
      </Dialog>
    </aside>
  );
}
