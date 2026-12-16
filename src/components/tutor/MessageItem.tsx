import { useState } from "react";
import {
  BookOpenCheck,
  ChevronDown,
  ExternalLink,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  SearchX,
  Sparkles,
  UserRound,
  Phone,
} from "lucide-react";
import type { ChatMessage } from "@/lib/tutor-store";
import type { HighImpactCategory, PiiType, SourceRef } from "@/lib/tutor-engine";
import { RichText } from "./RichText";

export type CoachTopic = "technical" | "health" | "academic";

const PII_LABEL: Record<PiiType, string> = {
  email: "un correo electrónico",
  phone: "un número de teléfono",
  document: "un documento de identidad",
};

function joinEs(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1] ?? ""}`;
}

export function RuleTag({ rule }: { rule: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-900">
      <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
      Regla aplicada: {rule}
    </span>
  );
}

export function CoachButton({
  label = "Hablar con un coach",
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
    >
      <UserRound className="size-4" aria-hidden />
      {label}
    </button>
  );
}

function SourceCard({ source }: { source: SourceRef }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-sky-200 bg-sky-100 text-sky-900">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold"
      >
        <BookOpenCheck className="size-4 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">Fuente: {source.label}</span>
        <ChevronDown
          className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && (
        <div className="space-y-2 border-t border-sky-200 px-3 py-2 text-xs">
          <blockquote className="border-l-2 border-sky-400 pl-2 italic">“{source.excerpt}”</blockquote>
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
          >
            Abrir documentación oficial <ExternalLink className="size-3" aria-hidden />
          </a>
        </div>
      )}
    </div>
  );
}

function topicFor(category: HighImpactCategory | undefined): CoachTopic {
  if (category === "academic") return "academic";
  return "health";
}

export function MessageItem({
  message,
  onCoach,
}: {
  message: ChatMessage;
  onCoach: (topic: CoachTopic) => void;
}) {
  if (message.role === "student") {
    const labels = message.pii.map((p) => PII_LABEL[p]);
    return (
      <div className="flex flex-col items-end gap-2">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 px-4 py-2.5 text-white shadow-sm">
          <RichText text={message.text} invert />
        </div>
        {labels.length > 0 && (
          <div
            role="note"
            className="flex max-w-[85%] gap-2 rounded-md border-l-4 border-sky-500 bg-sky-100 px-3 py-2 text-xs text-sky-950"
          >
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              <strong>Protegimos tu información personal (Ley 1581 de 2012).</strong> Ocultamos{" "}
              {joinEs(labels)} antes de procesar tu mensaje. Ese dato no se guarda en tu historial.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (message.role === "note") {
    return (
      <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
          <Lightbulb className="size-3.5" aria-hidden />
          {message.title}
        </span>
        <p className="mt-2 text-sm leading-relaxed text-blue-900/80">{message.text}</p>
      </div>
    );
  }

  const { reply } = message;

  if (reply.kind === "honest-error") {
    return (
      <div className="max-w-[90%] space-y-3 rounded-lg border-l-4 border-indigo-600 bg-indigo-100 p-4 text-indigo-950">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <SearchX className="size-4" aria-hidden /> Error honesto
        </p>
        <p className="text-sm leading-relaxed">{reply.text}</p>
        <p className="text-xs text-indigo-950/80">
          Un coach humano puede orientarte con fuentes reales sobre este tema.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <CoachButton onClick={() => onCoach("technical")} />
        </div>
        <RuleTag rule={reply.rule} />
      </div>
    );
  }

  if (reply.kind === "high-impact") {
    const health = reply.category !== "academic";
    return (
      <div className="max-w-[90%] space-y-3 rounded-lg border-l-4 border-indigo-600 bg-indigo-100 p-4 text-indigo-950">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <ShieldAlert className="size-4" aria-hidden /> Respuesta automática bloqueada
        </p>
        <p className="text-xs font-semibold">Regla aplicada: {reply.rule}</p>
        <p className="text-sm leading-relaxed">{reply.text}</p>
        <p className="text-sm leading-relaxed">
          No puedo dar consejos médicos ni decidir sobre notas, becas o certificados. Un coach de
          tu programa puede acompañarte y revisar tu caso de forma personal.
        </p>
        {health && (
          <div className="rounded-md bg-white/70 p-3 text-xs leading-relaxed">
            <p className="flex items-center gap-1.5 font-semibold">
              <Phone className="size-3.5" aria-hidden /> Si te sientes en riesgo, busca ayuda ya:
            </p>
            <ul className="mt-1 list-disc pl-5">
              <li>Línea 192, opción 4 — orientación en salud mental (Colombia)</li>
              <li>Línea 106 — escucha y apoyo emocional (Bogotá)</li>
              <li>Línea 123 — emergencias</li>
            </ul>
          </div>
        )}
        <CoachButton label="Hablar con un coach ahora" onClick={() => onCoach(topicFor(reply.category))} />
      </div>
    );
  }

  return (
    <div className="flex max-w-[90%] gap-3">
      <div
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700"
        aria-hidden
      >
        <Sparkles className="size-4" />
      </div>
      <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-blue-100 bg-white p-4 text-sm text-slate-900 shadow-sm">
        <RichText text={reply.text} />
        {reply.code && (
          <pre className="overflow-x-auto rounded-lg bg-blue-950 p-3 font-mono text-xs leading-relaxed text-blue-50">
            <code>{reply.code}</code>
          </pre>
        )}
        {reply.source && <SourceCard source={reply.source} />}
        <div className="flex flex-wrap items-center gap-2">
          <RuleTag rule={reply.rule} />
        </div>
        <p className="text-xs text-blue-900/60">{reply.model ? `Respuesta de OpenRouter · ${reply.model}` : "Explicación simulada localmente"}</p>
      </div>
    </div>
  );
}

export function ThinkingBubble() {
  return (
    <div className="flex gap-3" role="status" aria-live="polite">
      <div
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700"
        aria-hidden
      >
        <Sparkles className="size-4" />
      </div>
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-blue-100 bg-white px-4 py-3 text-sm text-blue-900/80 shadow-sm">
        <span className="flex gap-1" aria-hidden>
          <span className="size-2 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.3s]" />
          <span className="size-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]" />
          <span className="size-2 animate-bounce rounded-full bg-blue-400" />
        </span>
        Pensando y verificando documentación...
      </div>
    </div>
  );
}
