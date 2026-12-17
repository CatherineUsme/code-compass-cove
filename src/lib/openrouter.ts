import { z } from "zod";
import type { TutorReply } from "./tutor-engine";

/** Only safety blocks and deterministic, unbiased study routes bypass the model.
 * A missing entry in the demo knowledge base is not a safety block. */
export function requiresLocalReply(reply: TutorReply): boolean {
  return reply.kind === "high-impact" || reply.kind === "neutral-route";
}

export const DEFAULT_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";
export interface FreeModel { id: string; name: string }
export const chatInputSchema = z.object({
  model: z.string().min(1).max(200),
  message: z.string().trim().min(1).max(6000),
  consent: z.literal(true),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(12000) })).max(12),
});
export type ChatInput = z.infer<typeof chatInputSchema>;
export const catalogModelSchema = z.object({
  id: z.string(), name: z.string(),
  pricing: z.object({ prompt: z.string(), completion: z.string() }),
  architecture: z.object({ inputModalities: z.array(z.string()), outputModalities: z.array(z.string()) }),
  endpoints: z.array(z.string()),
});
export function isFreeTextModel(value: unknown): boolean {
  const parsed = catalogModelSchema.safeParse(value);
  if (!parsed.success) return false;
  const m = parsed.data;
  const zero = (v: string) => v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) === 0;
  return m.id.endsWith(":free") && zero(m.pricing.prompt) && zero(m.pricing.completion)
    && m.architecture.inputModalities.includes("text") && m.architecture.outputModalities.includes("text")
    && m.endpoints.includes("/api/v1/chat/completions");
}
export function providerError(error: unknown): string {
  const e = error as { statusCode?: number; status?: number; name?: string } | null;
  const status = e?.statusCode ?? e?.status;
  if (status === 429 || status === 402) return "OpenRouter alcanzó un límite de uso o cuota. Intenta más tarde; no se usarán modelos de pago.";
  if (status === 401 || status === 403) return "OpenRouter rechazó la conexión. Revisa la API key y los permisos de tu cuenta.";
  if (status === 404 || status === 503 || status === 502) return "El modelo gratuito no está disponible o no cumple la política de privacidad. Elige otro modelo gratuito o intenta más tarde.";
  if (e?.name?.includes("Timeout") || e?.name === "AbortError") return "La conexión con OpenRouter tardó demasiado. Intenta nuevamente.";
  return "No se pudo conectar con OpenRouter. Comprueba tu conexión e intenta nuevamente. No se usó otro modelo.";
}
