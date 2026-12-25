import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { answer, heard, reason } from "./ayra.server";

const Lines = z.object({
  lines: z
    .array(z.object({ who: z.enum(["boss", "ayra"]), text: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(12),
});

/** AYRA's answer to the last few lines of the conversation. */
export const askAyra = createServerFn({ method: "POST" })
  .inputValidator((d) => Lines.parse(d))
  .handler(async ({ data }): Promise<{ text: string; error?: string }> => {
    try {
      return { text: await answer(data.lines) };
    } catch (err) {
      return { text: "", error: reason(err) };
    }
  });

/** The words in a voice recording: 1 KB (an empty take) to 8 MB. */
export const hearAyra = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Expected a recording");
    const audio = d.get("audio");
    if (!(audio instanceof File) || audio.size < 1024 || audio.size > 8_000_000) throw new Error("Recording is empty or too long");
    return { audio };
  })
  .handler(async ({ data }): Promise<{ text: string; error?: string }> => {
    try {
      return { text: await heard(data.audio) };
    } catch (err) {
      return { text: "", error: reason(err) };
    }
  });
