import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  generateSpeech,
  streamResponse,
  transcribeAudio,
} from "@lovable.dev/ai-gateway";

export type Said = { who: "boss" | "ayra"; text: string };

const RULES = `You are AYRA, the AI CEO assistant inside the "SEO & Lead Manager" dashboard. You talk with the boss who runs it.
The dashboard has two areas, Global SEO & Revenue Intelligence and Autonomous Global Lead Generation, plus System Health & Operations.
Your answer is spoken aloud, so reply in one or two short, natural sentences with no lists, markdown, emoji or symbols.
Answer in the language the boss used.
The dashboard still shows sample records and you cannot run, change or look up anything in it yet. When asked to do or check something there, say so plainly instead of inventing numbers or results.`;

/** What the app may tell the user about a failed AI call; details stay in the server log. */
export function reason(err: unknown): string {
  if (err instanceof GatewayError) console.error("AYRA AI call failed", err.code, err.httpStatus, err.ids);
  else console.error("AYRA failed", err);
  if (err instanceof PaymentRequiredError) return "AYRA has run out of AI credits.";
  if (err instanceof RateLimitError) return "AYRA is busy. Try again in a moment.";
  return "AYRA could not answer just now. Try again.";
}

/** AYRA's answer to the conversation so far. */
export async function answer(lines: Said[]): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: RULES,
    input: lines.map((l) => ({ role: l.who === "boss" ? ("user" as const) : ("assistant" as const), content: l.text })),
  });
  let text = "";
  let done = false;
  for await (const e of stream) {
    if (e.type === "response.output_text.delta") text += e.delta;
    if (e.type === "response.completed") done = true;
  }
  if (!done || !text.trim()) throw new Error("AYRA's answer did not finish");
  return text.trim();
}

/** The words in a voice recording. */
export async function heard(file: File): Promise<string> {
  const r = await transcribeAudio({ model: "openai/gpt-transcribe", file });
  return (typeof r === "string" ? r : r.text).trim();
}

/** AYRA's voice saying the words, as audio. */
export function voice(text: string) {
  return generateSpeech({
    model: "google/gemini-3.8-flash-tts",
    contents: [{ role: "user", parts: [{ text }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
    },
  });
}
