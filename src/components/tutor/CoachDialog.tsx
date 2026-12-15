import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, UserRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { redactPii } from "@/lib/tutor-engine";
import type { CoachTopic } from "./MessageItem";

const TOPICS: { value: CoachTopic; label: string }[] = [
  { value: "technical", label: "Duda técnica de programación" },
  { value: "health", label: "Bienestar o salud" },
  { value: "academic", label: "Notas, aprobación o becas" },
];

export function CoachDialog({
  open,
  onOpenChange,
  topic,
  context,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: CoachTopic;
  context: string;
}) {
  const [selected, setSelected] = useState<CoachTopic>(topic);
  const [detail, setDetail] = useState(context);
  const [channel, setChannel] = useState("chat");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected(topic);
      setDetail(context);
      setSent(false);
    }
  }, [open, topic, context]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDetail(redactPii(detail).sanitized);
    setSent(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-blue-100 bg-white sm:rounded-2xl">
        <DialogHeader>
          <div className="mb-1 flex size-11 items-center justify-center rounded-xl bg-blue-800 text-white">
            <UserRound className="size-6" aria-hidden />
          </div>
          <DialogTitle className="text-slate-900">Hablar con un coach</DialogTitle>
          <DialogDescription className="text-blue-900/70">
            Un mentor humano revisa tu caso. La IA no participa en esta decisión.
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div className="space-y-3 text-sm text-slate-900" role="status">
            <p className="flex items-center gap-2 font-semibold text-blue-800">
              <CheckCircle2 className="size-5" aria-hidden /> Solicitud enviada a tu coach
            </p>
            <p className="text-blue-900/80">
              Un coach te contactará por {channel === "chat" ? "el chat del programa" : "videollamada"}.
              Esta es una simulación: en esta versión la solicitud no sale de tu navegador.
            </p>
            {selected === "health" && (
              <p className="rounded-md border-l-4 border-indigo-600 bg-indigo-100 px-3 py-2 text-xs text-indigo-950">
                Si sientes que estás en peligro, no esperes: llama a la Línea 123 o a la Línea 192, opción 4.
              </p>
            )}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Volver a la tutoría
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-slate-900">¿Sobre qué quieres hablar?</legend>
              <div className="grid gap-2">
                {TOPICS.map((t) => (
                  <label
                    key={t.value}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                      selected === t.value ? "border-blue-500 bg-blue-50" : "border-blue-100"
                    }`}
                  >
                    <input
                      type="radio"
                      name="topic"
                      value={t.value}
                      checked={selected === t.value}
                      onChange={() => setSelected(t.value)}
                      className="accent-blue-600"
                    />
                    {t.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="coach-detail" className="mb-1 block text-sm font-semibold text-slate-900">
                Cuéntale brevemente tu situación
              </label>
              <textarea
                id="coach-detail"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm text-slate-900 outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
              <p className="mt-1 text-xs text-blue-900/60">
                Ocultamos datos personales antes de compartirlo (Ley 1581).
              </p>
            </div>
            <div>
              <label htmlFor="coach-channel" className="mb-1 block text-sm font-semibold text-slate-900">
                ¿Cómo prefieres que te contacten?
              </label>
              <select
                id="coach-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="chat">Chat del programa</option>
                <option value="video">Videollamada</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900"
            >
              Enviar solicitud al coach
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
