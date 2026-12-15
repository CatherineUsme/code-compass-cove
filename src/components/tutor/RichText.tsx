/** Renders plain text with `inline code` spans, keeping line breaks. */
export function RichText({ text, invert = false }: { text: string; invert?: boolean }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <p className="whitespace-pre-line leading-relaxed">
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code
            key={i}
            className={
              invert
                ? "rounded bg-blue-500/60 px-1 py-0.5 font-mono text-[0.85em]"
                : "rounded bg-blue-50 px-1 py-0.5 font-mono text-[0.85em] text-blue-800"
            }
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}
