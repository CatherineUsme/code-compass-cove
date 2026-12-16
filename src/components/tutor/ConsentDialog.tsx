import { ShieldCheck } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function ConsentDialog({ open, onAccept }: { open: boolean; onAccept: () => void }) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="border-blue-100 bg-white sm:rounded-2xl" onEscapeKeyDown={(e) => e.preventDefault()}>
        <AlertDialogHeader>
          <div className="mb-1 flex size-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <ShieldCheck className="size-6" aria-hidden />
          </div>
          <AlertDialogTitle className="text-slate-900">
            Tratamiento de tus datos (Ley 1581 de 2012)
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-blue-900/80">
              <p>Antes de empezar tu tutoría, queremos que sepas cómo cuidamos tu información:</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Tu historial se guarda <strong>solo localmente</strong>, en este navegador.</li>
                <li>
                  Las preguntas técnicas protegidas y el contexto reciente se envían a <strong>OpenRouter y al proveedor del modelo elegido</strong> para obtener respuestas.
                  Se exige una política de proveedor sin recopilación de datos; si no está disponible, la petición falla.
                </li>
                <li>
                  Correos, teléfonos y documentos de identidad se ocultan automáticamente.
                </li>
                <li>No incluyas información sensible. Consulta la <a href="https://openrouter.ai/docs/guides/privacy/data-collection" target="_blank" rel="noreferrer" className="font-semibold underline">política de privacidad de OpenRouter</a> antes de aceptar.</li>
                <li>Puedes eliminar tus sesiones o revocar este consentimiento cuando quieras.</li>
              </ul>
              <p className="rounded-md border-l-4 border-sky-500 bg-sky-100 px-3 py-2 text-xs text-sky-950">
                Para usar el chat debes aceptar este aviso.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <button
            type="button"
            onClick={onAccept}
            autoFocus
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Acepto y quiero empezar
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
