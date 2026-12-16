import { createFileRoute } from "@tanstack/react-router";
import { freeModelsOptions } from "@/lib/openrouter-query";
import { TutorApp } from "@/components/tutor/TutorApp";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(freeModelsOptions),
  head: () => ({
    meta: [
      { title: "CodeMentor IA — Tutor de programación responsable" },
      { name: "description", content: "Tutor académico de programación con IA responsable: fuentes verificadas, privacidad Ley 1581 y coach humano." },
      { property: "og:title", content: "CodeMentor IA — Tutor de programación responsable" },
      { property: "og:description", content: "Tutor de programación con fuentes verificadas, privacidad Ley 1581 y salida a un coach humano." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <TutorApp />;
}
