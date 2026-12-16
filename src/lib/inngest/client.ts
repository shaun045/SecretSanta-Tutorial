import { Inngest } from "inngest";

// Signing keys are read per request from INNGEST_SIGNING_KEY (and
// INNGEST_SIGNING_KEY_FALLBACK during rotation) — see src/lib/inngest/env.ts
// for the rules that keep /api/inngest verifying signatures everywhere
// except local development.
export const inngest = new Inngest({
  id: "secret-santa",
  checkpointing: { maxRuntime: "200s" },
});
