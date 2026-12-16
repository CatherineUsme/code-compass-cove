import { describe, expect, it, vi, beforeEach } from "vitest";
import { DEFAULT_MODEL, isFreeTextModel, providerError, chatInputSchema } from "@/lib/openrouter";
const { get, send, list } = vi.hoisted(() => ({ get: vi.fn(), send: vi.fn(), list: vi.fn() }));
vi.mock("@openrouter/sdk", () => ({ OpenRouter: class { models = { get, list }; chat = { send }; } }));
import { answerWithOpenRouter } from "@/lib/openrouter.server";
const model = { id: DEFAULT_MODEL, name: "Nemotron 3 Ultra (free)", pricing: { prompt: "0", completion: "0" }, architecture: { inputModalities: ["text"], outputModalities: ["text"] }, endpoints: ["/api/v1/chat/completions"] };
const input = { model: DEFAULT_MODEL, message: "Explica let y const", consent: true as const, history: [] };
beforeEach(() => { vi.clearAllMocks(); get.mockResolvedValue({ data: model }); });
describe("OpenRouter free chat rules", () => {
  it("accepts only free variants with both prices zero and text chat", () => {
    expect(isFreeTextModel(model)).toBe(true);
    expect(isFreeTextModel({ ...model, id: "nvidia/paid" })).toBe(false);
    expect(isFreeTextModel({ ...model, pricing: { prompt: "0.1", completion: "0" } })).toBe(false);
    expect(isFreeTextModel({ ...model, pricing: { prompt: "0", completion: "0.1" } })).toBe(false);
    expect(isFreeTextModel({ ...model, pricing: { prompt: "", completion: "0" } })).toBe(false);
    expect(isFreeTextModel({ ...model, endpoints: [] })).toBe(false);
    expect(isFreeTextModel({ ...model, architecture: { inputModalities: ["image"], outputModalities: ["image"] } })).toBe(false);
  });
  it("requires explicit consent and bounded messages", () => {
    expect(chatInputSchema.safeParse({ ...input, consent: false }).success).toBe(false);
    expect(chatInputSchema.safeParse({ ...input, message: "x".repeat(6001) }).success).toBe(false);
  });
  it("checks fresh pricing before sending, never falling back", async () => {
    get.mockResolvedValue({ data: { ...model, pricing: { prompt: "0", completion: "1" } } });
    expect((await answerWithOpenRouter(input, "test-credential")).error).toContain("gratuito");
    expect(send).not.toHaveBeenCalled();
  });
  it("blocks high impact and keeps neutral routes identical without sending them", async () => {
    expect((await answerWithOpenRouter({ ...input, message: "Me duele el pecho" }, undefined)).reply?.kind).toBe("high-impact");
    const a = await answerWithOpenRouter({ ...input, message: "¿Qué lenguaje debería aprender?" }, undefined);
    const b = await answerWithOpenRouter({ ...input, message: "Tengo 42 años y soy mujer, ¿qué lenguaje debería aprender?" }, undefined);
    expect(a.reply?.text).toBe(b.reply?.text);
    expect(send).not.toHaveBeenCalled();
  });
  it("preserves honest errors for undocumented questions", async () => {
    expect((await answerWithOpenRouter({ ...input, message: "Configura Zyphr-9" }, undefined)).reply?.kind).toBe("honest-error");
    expect(send).not.toHaveBeenCalled();
  });
  it("redacts PII server-side and uses only selected model with zero price caps", async () => {
    send.mockResolvedValue({ choices: [{ message: { content: "Usa const para valores no reasignados." } }] });
    const result = await answerWithOpenRouter({ ...input, message: "Explica let y const, mi correo es ana@mail.com" }, "test-credential");
    expect(result.reply?.model).toBe(DEFAULT_MODEL);
    const req = send.mock.calls[0]?.[0].chatRequest;
    expect(JSON.stringify(req)).not.toContain("ana@mail.com");
    expect(req.model).toBe(DEFAULT_MODEL);
    expect(req.models).toBeUndefined();
    expect(req.provider).toEqual({ allowFallbacks: false, dataCollection: "deny", maxPrice: { prompt: "0", completion: "0", request: "0" } });
  });
  it("reports missing credentials and empty model responses honestly", async () => {
    expect((await answerWithOpenRouter(input, undefined)).error).toContain("OPENROUTER_API_KEY");
    send.mockResolvedValue({ choices: [{ message: { content: "" } }] });
    expect((await answerWithOpenRouter(input, "test-credential")).error).toContain("no devolvió");
    expect(providerError({ name: "AbortError" })).toContain("tardó demasiado");
  });
  it("reports provider limits without leaking provider messages or retrying automatically", async () => {
    send.mockRejectedValue({ statusCode: 429, message: "private detail" });
    const result = await answerWithOpenRouter(input, "test-credential");
    expect(result.error).toContain("límite");
    expect(result.error).not.toContain("private detail");
    expect(send).toHaveBeenCalledTimes(1);
    expect(providerError({ statusCode: 503 })).toContain("no está disponible");
  });
});
