import { Info, Menu } from "lucide-react";
import { CoachButton } from "./MessageItem";

export function TopHeader({ onCoach, onMenu }: { onCoach: () => void; onMenu: () => void }) {
  return (
    <header className="shrink-0 border-b border-blue-100 bg-white/90 px-4 py-3 backdrop-blur">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <button
            type="button"
            onClick={onMenu}
            aria-label="Abrir historial"
            className="mt-1 shrink-0 rounded-md p-1.5 text-blue-900/70 hover:bg-blue-50 md:hidden"
          >
            <Menu className="size-5" />
          </button>
          <div
            role="note"
            aria-label="Límites del tutor"
            className="flex min-w-0 flex-1 gap-2 rounded-md border-l-4 border-sky-500 bg-sky-100 px-3 py-2 text-xs leading-relaxed text-sky-950 sm:text-sm"
          >
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              Soy un tutor con IA. Puedo cometer errores en código o conceptos. Verifica siempre la
              documentación citada. No tomo decisiones sobre tus notas, becas ni temas de salud.
            </p>
          </div>
        </div>
        <div className="shrink-0 self-end lg:self-auto">
          <CoachButton onClick={onCoach} />
        </div>
      </div>
    </header>
  );
}
