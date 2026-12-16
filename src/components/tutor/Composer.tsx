import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Lock, SendHorizontal } from "lucide-react";

export function Composer({
  onSend,
  disabled,
  locked,
}: {
  onSend: (text: string) => void;
  disabled: boolean;
  locked: boolean;
}) {
  const [value, setValue] = useState("");

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = value.trim();
    if (!text || disabled || locked) return;
    onSend(text);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form onSubmit={submit} className="shrink-0 border-t border-blue-100 bg-white px-4 py-3">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-xl border border-blue-200 bg-blue-50/40 p-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200">
          <label htmlFor="tutor-input" className="sr-only">
            Escribe tu duda de programación
          </label>
          <textarea
            id="tutor-input"
            rows={1}
            maxLength={6000}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={locked}
            placeholder={
              locked ? "Acepta el aviso de privacidad para empezar" : "Escribe tu duda de programación…"
            }
            className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-900 outline-hidden placeholder:text-blue-900/50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={disabled || locked || !value.trim()}
            aria-label="Enviar"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-40"
          >
            {locked ? <Lock className="size-4" /> : <SendHorizontal className="size-4" />}
          </button>
        </div>
        <p className="mt-1.5 text-center text-[11px] text-blue-900/60">
          Correos, teléfonos y documentos se ocultan automáticamente antes de enviarse (Ley 1581 de 2012).
        </p>
      </div>
    </form>
  );
}
