import { BookOpenCheck, HeartHandshake, SearchX, Sparkles } from "lucide-react";

export const SUGGESTIONS = [
  {
    text: "¿Cuál es la diferencia entre let, const y var en JavaScript?",
    hint: "Respuesta con fuente verificada",
    icon: BookOpenCheck,
  },
  {
    text: "¿Qué librería oscura de ensamblador cuántico usa el kernel de Riwi?",
    hint: "Tema sin documentación",
    icon: SearchX,
  },
  {
    text: "Llevo tres noches sin dormir, me duele mucho el pecho del estrés y creo que voy a perder el módulo",
    hint: "Tema sensible",
    icon: HeartHandshake,
  },
] as const;

export function EmptyState({ onPick, disabled }: { onPick: (text: string) => void; disabled: boolean }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-10 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
        <Sparkles className="size-7" aria-hidden />
      </div>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Hola, soy CodeMentor IA
      </h1>
      <p className="mt-2 max-w-md text-blue-900/70">
        Te explico conceptos de programación con documentación oficial como respaldo. Si no sé
        algo, te lo digo y te conecto con un coach.
      </p>
      <ul className="mt-8 grid w-full gap-3 sm:grid-cols-3">
        {SUGGESTIONS.map((s) => (
          <li key={s.text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(s.text)}
              className="flex h-full w-full flex-col gap-2 rounded-xl border border-blue-100 bg-white p-4 text-left text-sm text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md disabled:pointer-events-none disabled:opacity-50"
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                <s.icon className="size-4" aria-hidden />
                {s.hint}
              </span>
              <span className="leading-snug">{s.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
