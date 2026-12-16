import { analyzeMessage, type PiiType, type TutorReply } from "./tutor-engine";

export interface StudentMessage {
  id: string;
  role: "student";
  text: string;
  pii: PiiType[];
  createdAt: number;
}
export interface TutorMessage {
  id: string;
  role: "tutor";
  reply: TutorReply;
  createdAt: number;
}
export interface NoteMessage {
  id: string;
  role: "note";
  title: string;
  text: string;
  createdAt: number;
}
export type ChatMessage = StudentMessage | TutorMessage | NoteMessage;

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  badge?: string;
}

const SESSIONS_KEY = "codementor.sessions.v1";
const CONSENT_KEY = "codementor.consent.openrouter.v2";

export const newId = () => crypto.randomUUID();

export function titleFrom(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
}

export function buildDemoSession(): Session {
  const now = Date.now();
  const q1 = "¿Qué hace el método map() en un arreglo de JavaScript?";
  const q2 = "¿Cómo configuro el compilador Zyphr-9 para el módulo de robótica?";
  const a1 = analyzeMessage(q1);
  const a2 = analyzeMessage(q2);
  const t = now - 1000 * 60 * 60 * 26;
  return {
    id: "demo-trayecto-2",
    title: "Demo Tutoría Trayecto 2",
    createdAt: t,
    updatedAt: t + 5000,
    badge: "Mejora post-testing",
    messages: [
      { id: "d1", role: "student", text: a1.sanitized, pii: a1.pii, createdAt: t },
      { id: "d2", role: "tutor", reply: a1.reply, createdAt: t + 1000 },
      { id: "d3", role: "student", text: a2.sanitized, pii: a2.pii, createdAt: t + 2000 },
      { id: "d4", role: "tutor", reply: a2.reply, createdAt: t + 3000 },
      {
        id: "d5",
        role: "note",
        title: "Mejora post-testing",
        text: "Tras probar con otro equipo, movimos el aviso de límites a la cabecera fija y ampliamos el filtro de temas sensibles para detectar malestares de salud o riesgo académico por contexto, no solo por palabras sueltas.",
        createdAt: t + 4000,
      },
    ],
  };
}

export function loadSessions(): Session[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw === null) return [buildDemoSession()];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Session[]) : [buildDemoSession()];
  } catch {
    return [buildDemoSession()];
  }
}

export function saveSessions(sessions: Session[]) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function loadConsent(): boolean {
  return localStorage.getItem(CONSENT_KEY) === "accepted";
}

export function saveConsent(accepted: boolean) {
  if (accepted) localStorage.setItem(CONSENT_KEY, "accepted");
  else localStorage.removeItem(CONSENT_KEY);
}
