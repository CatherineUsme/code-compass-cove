import { useState } from "react";
import { Code2, MessageSquareText, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import type { Session } from "@/lib/tutor-store";

interface Props {
  sessions: Session[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRevokeConsent: () => void;
  onClose?: () => void;
}

export function Sidebar({ sessions, activeId, onSelect, onNew, onDelete, onRevokeConsent, onClose }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <aside className="flex h-full w-72 flex-col border-r border-blue-100 bg-white">
      <div className="flex items-center gap-2 px-4 pb-3 pt-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Code2 className="size-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight text-slate-900">CodeMentor IA</p>
          <p className="text-xs text-blue-900/70">Tutor académico en programación</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar historial"
            className="rounded-md p-1.5 text-blue-900/70 hover:bg-blue-50 md:hidden"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNew}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          <Plus className="size-4" aria-hidden /> Nueva tutoría
        </button>
      </div>

      <nav aria-label="Historial de tutorías" className="mt-4 flex-1 overflow-y-auto px-3">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-blue-900/60">
          Sesiones guardadas
        </p>
        {sorted.length === 0 && (
          <p className="px-2 text-sm text-blue-900/60">Aún no tienes sesiones guardadas.</p>
        )}
        <ul className="space-y-1">
          {sorted.map((s) => {
            const active = s.id === activeId;
            return (
              <li key={s.id}>
                {confirmId === s.id ? (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-2 text-sm text-indigo-950">
                    <p className="font-medium">¿Eliminar esta tutoría?</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(s.id);
                          setConfirmId(null);
                        }}
                        className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Eliminar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="rounded-md px-2.5 py-1 text-xs font-semibold hover:bg-indigo-100"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`group flex items-center gap-1 rounded-lg pr-1 ${
                      active ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-blue-50/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(s.id)}
                      aria-current={active ? "page" : undefined}
                      className="flex min-w-0 flex-1 items-start gap-2 px-2 py-2 text-left"
                    >
                      <MessageSquareText className="mt-0.5 size-4 shrink-0 text-blue-600" aria-hidden />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-slate-900">{s.title}</span>
                        {s.badge && (
                          <span className="mt-1 inline-block rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {s.badge}
                          </span>
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(s.id)}
                      aria-label={`Eliminar ${s.title}`}
                      className="shrink-0 rounded-md p-1.5 text-blue-900/50 hover:bg-indigo-100 hover:text-indigo-700"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-blue-100 p-3 text-xs text-blue-900/70">
        <p className="flex items-start gap-1.5">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-blue-600" aria-hidden />
          Tu historial vive solo en este navegador.
        </p>
        <button
          type="button"
          onClick={onRevokeConsent}
          className="mt-1.5 font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900"
        >
          Revocar consentimiento
        </button>
      </div>
    </aside>
  );
}
