// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Runtime compatibility proof for issue #12: the npm `overrides` force zod
 * 4.6.7 underneath `inngest` (which imports the zod/v3 subpath expecting
 * ^3.25.0) and `@vercel/cli-config` (written against zod 4.1.11). These
 * tests exercise both libraries against the patched zod to prove the
 * security fix did not break them.
 */

// Inngest requires this to serve the dev-mode introspection endpoint.
process.env.INNGEST_DEV = "1";

const PATCHED_VERSION = "4.6.6";

function isAtLeast(version: string, minimum: string): boolean {
  const a = version.split(".").map(Number);
  const b = minimum.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return true;
}

function installedZodVersion(): string {
  const pkg = path.resolve(__dirname, "../../node_modules/zod/package.json");
  return JSON.parse(readFileSync(pkg, "utf8")).version as string;
}

describe("zod override compatibility", () => {
  it("resolves the hoisted zod to a patched version", () => {
    expect(isAtLeast(installedZodVersion(), PATCHED_VERSION)).toBe(true);
  });

  it("serves the zod/v3 subpath that inngest imports", async () => {
    // inngest's own modules do `import { z } from "zod/v3"` — this import is
    // what would break if the override handed it an incompatible zod.
    const { z, ZodError } = await import("zod/v3");

    const schema = z.object({
      name: z.string(),
      guests: z.array(z.string()).min(2),
    });
    expect(
      schema.parse({ name: "family", guests: ["a", "b"] }),
    ).toEqual({ name: "family", guests: ["a", "b"] });
    expect(() => schema.parse({ name: 42, guests: [] })).toThrow(ZodError);
  });

  it("runs an inngest serve() handshake against the overridden zod", async () => {
    const { Inngest } = await import("inngest");
    const { serve } = await import("inngest/next");

    const client = new Inngest({ id: "secret-santa-test" });
    const noop = client.createFunction(
      { id: "noop", triggers: [{ event: "test/noop" }] },
      async () => "ok",
    );
    // createFunction validates its config through inngest's zod schemas,
    // so a successful registration is itself an exercise of zod/v3.
    const { GET } = serve({ client, functions: [noop] });
    // inngest's Next types expect a NextRequest + route context; a plain
    // Request works at runtime (the handler only reads method/headers/url).
    const handler = GET as unknown as (req: Request) => Promise<Response>;

    const res = await handler(new Request("http://localhost:3000/api/inngest"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { function_count: number; mode: string };
    expect(body.function_count).toBe(1);
    expect(body.mode).toBe("dev");
  });

  it("rejects a malformed execution request instead of crashing", async () => {
    const { Inngest } = await import("inngest");
    const { serve } = await import("inngest/next");

    const client = new Inngest({ id: "secret-santa-test" });
    const noop = client.createFunction(
      { id: "noop", triggers: [{ event: "test/noop" }] },
      async () => "ok",
    );
    const { POST } = serve({ client, functions: [noop] });
    const handler = POST as unknown as (req: Request) => Promise<Response>;

    const res = await handler(
      new Request("http://localhost:3000/api/inngest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ garbage: true }),
      }),
    );
    expect(res.status).toBeGreaterThanOrEqual(400);
    // A structured JSON error means the request pipeline survived the
    // malformed payload — no unhandled crash from schema mismatches.
    expect(await res.json()).toBeTruthy();
  });

  it("validates @vercel/cli-config schemas against the patched zod", async () => {
    const { globalConfigSchema, credStorageSchema } = await import(
      "@vercel/cli-config"
    );

    const config = globalConfigSchema.parse({
      credStorage: "file",
      telemetry: { enabled: false },
    });
    expect(config.credStorage).toBe("file");
    expect(config.telemetry?.enabled).toBe(false);

    expect(credStorageSchema.parse("auto")).toBe("auto");
    expect(() => credStorageSchema.parse("bogus")).toThrow();
    expect(() =>
      globalConfigSchema.parse({ credStorage: "bogus" }),
    ).toThrow();
  });
});
