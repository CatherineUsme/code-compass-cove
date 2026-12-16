import { useEffect, useRef, useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { sendChat } from "@/lib/openrouter.functions";
import { freeModelsOptions } from "@/lib/openrouter-query";
import { DEFAULT_MODEL, chatInputSchema, type ChatInput } from "@/lib/openrouter";
import { analyzeMessage } from "@/lib/tutor-engine";
import {
  loadConsent, loadSessions, newId, saveConsent, saveSessions, titleFrom,
  type ChatMessage, type Session,
} from "@/lib/tutor-store";
import { Sidebar } from "./Sidebar";
import { TopHeader } from "./TopHeader";
import { EmptyState } from "./EmptyState";
import { Composer } from "./Composer";
import { ConsentDialog } from "./ConsentDialog";
import { CoachDialog } from "./CoachDialog";
import { MessageItem, ThinkingBubble, type CoachTopic } from "./MessageItem";

export function TutorApp() {
  const catalog = useSuspenseQuery(freeModelsOptions);
  const chat = useMutation({ mutationFn: useServerFn(sendChat) });
  const [modelId, setModelId] = useState(DEFAULT_MODEL);
  const [chatError, setChatError] = useState<{ sessionId: string; text: string; question: string } | null>(null);
  const sending = useRef(false);
  const selectedModel = catalog.data.models.find(m => m.id === modelId);
  const [loaded, setLoaded] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [coach, setCoach] = useState<{ open: boolean; topic: CoachTopic; context: string }>({
    open: false, topic: "technical", context: "",
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSessions(loadSessions());
    setConsent(loadConsent());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveSessions(sessions);
  }, [sessions, loaded]);

  const active = sessions.find((s) => s.id === activeId) ?? null;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages.length, pendingId]);

  const append = (id: string, msg: ChatMessage) =>
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, messages: [...s.messages, msg], updatedAt: Date.now() } : s)),
    );

  const send = async (raw: string, retry = false) => {
    if (!consent || sending.current || !raw.trim()) return;
    const analysis = analyzeMessage(raw);
    const localReply = ["high-impact", "neutral-route", "honest-error"].includes(analysis.reply.kind);
    if (raw.length > 6000) return;
    sending.current = true;
    setChatError(null);
    const student: ChatMessage = {
      id: newId(), role: "student", text: analysis.sanitized, pii: analysis.pii, createdAt: Date.now(),
    };
    let sid = activeId;
    if (!sid || !active) {
      sid = newId();
      const session: Session = {
        id: sid, title: titleFrom(analysis.sanitized), createdAt: Date.now(), updatedAt: Date.now(), messages: [student],
      };
      setSessions((prev) => [session, ...prev]);
      setActiveId(sid);
    } else if (!retry) {
      append(sid, student);
    }
    const target = sid;
    setPendingId(target);
    const minimumLoading = new Promise<void>(resolve => window.setTimeout(resolve, 1200));
    try {
      const history = (active?.messages ?? []).flatMap<ChatInput["history"][number]>(m => {
        if (m.role === "student" && ["answer", "info"].includes(analyzeMessage(m.text).reply.kind)) return [{ role: "user" as const, content: m.text }];
        if (m.role === "tutor" && m.reply.model) return [{ role: "assistant" as const, content: m.reply.text }];
        return [];
      }).slice(-12);
      const result = localReply ? { reply: analysis.reply, error: null } : !selectedModel ? { reply: null, error: "Elige un modelo gratuito disponible o actualiza el catálogo para enviar esta pregunta a OpenRouter." } : await chat.mutateAsync({ data: chatInputSchema.parse({ model: modelId, message: analysis.sanitized, history, consent: true }) });
      await minimumLoading;
      if (result.reply) append(target, { id: newId(), role: "tutor", reply: result.reply, createdAt: Date.now() });
      if (result.error) setChatError({ sessionId: target, text: result.error, question: analysis.sanitized });
    } catch {
      await minimumLoading;
      setChatError({ sessionId: target, text: "No se pudo conectar con OpenRouter. Intenta nuevamente; no se usó otro modelo.", question: analysis.sanitized });
    } finally {
      sending.current = false;
      setPendingId(null);
    }
  };

  const lastQuestion = () => {
    const msgs = active?.messages ?? [];
    for (let i = msgs.length - 1; i >= 0; i--) {
      const m = msgs[i];
      if (m && m.role === "student") return m.text;
    }
    return "";
  };

  const openCoach = (topic: CoachTopic) => setCoach({ open: true, topic, context: lastQuestion() });

  const sidebarProps = {
    sessions, activeId,
    onSelect: (id: string) => { setActiveId(id); setMenuOpen(false); },
    onNew: () => { setActiveId(null); setMenuOpen(false); },
    onDelete: (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeId === id) setActiveId(null);
    },
    onRevokeConsent: () => { saveConsent(false); setConsent(false); },
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-blue-50/60 font-sans text-slate-900">
      <div className="hidden md:block">
        <Sidebar {...sidebarProps} />
      </div>
      {menuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <Sidebar {...sidebarProps} onClose={() => setMenuOpen(false)} />
          <button type="button" aria-label="Cerrar historial" className="flex-1 bg-blue-950/40" onClick={() => setMenuOpen(false)} />
        </div>
      )}
      <main className="flex min-w-0 flex-1 flex-col">
        <TopHeader onCoach={() => openCoach("technical")} onMenu={() => setMenuOpen(true)} />
        <div className="shrink-0 border-b border-blue-100 bg-white px-4 py-3">
          <div className="mx-auto max-w-3xl space-y-2">
            <label htmlFor="free-model" className="block text-xs font-semibold text-blue-900">Modelo gratuito de OpenRouter</label>
            <div className="flex min-w-0 items-center gap-2">
              <select id="free-model" value={selectedModel ? modelId : ""} onChange={e => setModelId(e.target.value)} disabled={pendingId !== null || catalog.isFetching} className="min-w-0 flex-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-slate-900">
                {!selectedModel && <option value="" disabled>Elige un modelo gratuito disponible</option>}
                {catalog.data.models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <button type="button" onClick={() => void catalog.refetch()} disabled={catalog.isFetching || pendingId !== null} className="shrink-0 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-800 disabled:opacity-50">{catalog.isFetching ? "Actualizando…" : "Actualizar modelos"}</button>
            </div>
            <p className="text-[11px] text-blue-900/70">Solo :free · Entrada: $0 · Salida: $0 · Sin alternativas automáticas de pago.</p>
            {(catalog.data.error || !selectedModel) && <p role="status" className="text-xs text-indigo-950">{catalog.data.error ?? "El modelo seleccionado no figura en el catálogo gratuito. Elige otro manualmente."}</p>}
          </div>
        </div>
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {!active || active.messages.length === 0 ? (
            <EmptyState onPick={send} disabled={!consent || pendingId !== null} />
          ) : (
            <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
              {active.messages.map((m) => (
                <MessageItem key={m.id} message={m} onCoach={openCoach} />
              ))}
              {pendingId === active.id && <ThinkingBubble />}
              {chatError?.sessionId === active.id && <div role="alert" className="space-y-2 rounded-lg border-l-4 border-indigo-600 bg-indigo-100 p-4 text-sm text-indigo-950"><p>{chatError.text}</p><button type="button" disabled={pendingId !== null || !consent || !selectedModel} onClick={() => void send(chatError.question, true)} className="rounded-lg bg-blue-800 px-3 py-2 font-semibold text-white disabled:opacity-50">Reintentar pregunta</button></div>}
            </div>
          )}
        </div>
        <Composer onSend={send} disabled={pendingId !== null} locked={!consent} />
      </main>
      <ConsentDialog open={loaded && !consent} onAccept={() => { saveConsent(true); setConsent(true); }} />
      <CoachDialog
        open={coach.open}
        onOpenChange={(open) => setCoach((c) => ({ ...c, open }))}
        topic={coach.topic}
        context={coach.context}
      />
    </div>
  );
}
