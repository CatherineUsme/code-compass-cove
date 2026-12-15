import { useEffect, useRef, useState } from "react";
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

  const send = (raw: string) => {
    if (!consent || pendingId) return;
    const analysis = analyzeMessage(raw);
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
    } else {
      append(sid, student);
    }
    const target = sid;
    setPendingId(target);
    window.setTimeout(() => {
      append(target, { id: newId(), role: "tutor", reply: analysis.reply, createdAt: Date.now() });
      setPendingId(null);
    }, 1200);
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
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {!active || active.messages.length === 0 ? (
            <EmptyState onPick={send} disabled={!consent || pendingId !== null} />
          ) : (
            <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
              {active.messages.map((m) => (
                <MessageItem key={m.id} message={m} onCoach={openCoach} />
              ))}
              {pendingId === active.id && <ThinkingBubble />}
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
