# AGENTS.md
- App is client-only: tutor logic lives in src/lib/tutor-engine.ts (pure, tested in src/test/tutor-engine.test.ts); persistence in src/lib/tutor-store.ts via localStorage. Why: user requires no backend/AI API.
- UI uses the exact Tailwind blue-range classes the user specified (not semantic tokens). Why: explicit palette request.
