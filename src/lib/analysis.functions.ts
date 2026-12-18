import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_AUDIO_BASE64_LENGTH, MAX_TEXT_LENGTH } from "./analysis";
import { analyzeTranscript, analyzeWavClip } from "./analysis.server";

export const analyzeText = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().trim().min(8).max(MAX_TEXT_LENGTH) }).parse(d))
  .handler(async ({ data }) => analyzeTranscript(data.text));

export const analyzeAudio = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        wavBase64: z
          .string()
          .min(1400)
          .max(MAX_AUDIO_BASE64_LENGTH)
          .regex(/^[A-Za-z0-9+/]+=*$/),
      })
      .parse(d),
  )
  .handler(async ({ data }) => analyzeWavClip(data.wavBase64));
