import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { reason, voice } from "@/lib/growth/ayra.server";

const Body = z.object({ text: z.string().trim().min(1).max(1200) });

/** AYRA's voice for one answer, as audio the panel plays. */
export const Route = createFileRoute("/api/ayra/speech")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = Body.safeParse(await request.json().catch(() => null));
        if (!body.success) return Response.json({ error: "Nothing to say" }, { status: 400 });
        try {
          const audio = await voice(body.data.text);
          return audio.toResponse({ headers: { "Cache-Control": "no-store" } });
        } catch (err) {
          return Response.json({ error: reason(err) }, { status: 502 });
        }
      },
    },
  },
});
