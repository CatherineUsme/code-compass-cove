# AGENTS.md
- Keep local history in tutor-store.ts and ethical analysis in tutor-engine.ts; repeat safeguards server-side before OpenRouter. Why: real AI must preserve the existing privacy and high-impact rules.
- OpenRouter SDK and credentials belong only in openrouter.server.ts, called through openrouter.functions.ts; validate live :free text-chat pricing before every completion, with zero-price provider caps and no fallback. Why: never expose credentials or incur paid-model charges.
- UI uses the exact Tailwind blue-range classes the user specified (not semantic tokens). Why: explicit palette request.
