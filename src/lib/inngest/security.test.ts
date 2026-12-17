// @vitest-environment node
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";

// The route's import chain pulls in "server-only", which throws outside
// React Server Components; stub it so the real handlers can load.
vi.mock("server-only", () => ({}));

import { GET, POST } from "@/app/api/inngest/route";
import {
  getInngestRouteBlock,
  getInngestSecurityStatus,
  inngestIntegrationReady,
} from "@/lib/inngest/env";

// The served handlers carry the raw Inngest (req, res) signature; Next.js
// route handlers are invoked with just the request, which is all the tests
// exercise too.
type RouteHandler = (req: Request) => Promise<Response>;
const get = GET as unknown as RouteHandler;
const post = POST as unknown as RouteHandler;

/**
 * The Inngest SDK signs requests as `t=<unix seconds>&s=<hex>` where hex is
 * HMAC-SHA256(body + ts) keyed with the signing key minus its
 * `signkey-<env>-` prefix. Reproduced here so tests can act as Inngest.
 */
const SIGNING_KEY = "signkey-test-5f4dcc3b5aa765d61d8327deb882cf99";

function sign(body: string, key: string, ts: string): string {
  const unprefixed = key.replace(/^signkey-[\w]+-/, "");
  return createHmac("sha256", unprefixed).update(body).update(ts).digest("hex");
}

function signatureHeader(body: string, ts = Math.floor(Date.now() / 1000).toString()): string {
  return `t=${ts}&s=${sign(body, SIGNING_KEY, ts)}`;
}

const MANAGED_KEYS = ["NODE_ENV", "INNGEST_DEV", "INNGEST_SIGNING_KEY", "INNGEST_SIGNING_KEY_FALLBACK", "INNGEST_EVENT_KEY"];
const savedEnv = new Map<string, string | undefined>();

function setEnv(key: string, value: string | undefined) {
  if (!savedEnv.has(key)) savedEnv.set(key, process.env[key]);
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

function deployEnv() {
  setEnv("NODE_ENV", "production");
  setEnv("INNGEST_SIGNING_KEY", SIGNING_KEY);
  setEnv("INNGEST_EVENT_KEY", "eventkey-test-00000000000000000000000000000000");
  setEnv("INNGEST_DEV", undefined);
}

function localDevEnv() {
  setEnv("NODE_ENV", "development");
  setEnv("INNGEST_DEV", "1");
  setEnv("INNGEST_SIGNING_KEY", undefined);
  setEnv("INNGEST_EVENT_KEY", undefined);
}

afterEach(() => {
  for (const key of MANAGED_KEYS) {
    const value = savedEnv.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
    savedEnv.delete(key);
  }
});

afterAll(() => {
  for (const key of MANAGED_KEYS) delete process.env[key];
});

describe("Inngest environment resolution", () => {
  it("enforces verification when a signing key is set outside dev mode", () => {
    const status = getInngestSecurityStatus({ NODE_ENV: "production", INNGEST_SIGNING_KEY: "signkey-prod-x" });
    expect(status).toMatchObject({ devMode: false, deployed: true, signingKeyConfigured: true, verificationEnforced: true });
  });

  it("does not enforce verification in local dev mode", () => {
    const status = getInngestSecurityStatus({ NODE_ENV: "development", INNGEST_DEV: "1" });
    expect(status).toMatchObject({ devMode: true, deployed: false, signingKeyConfigured: false, verificationEnforced: false });
  });

  it("reports integration ready with both keys in a deployment", () => {
    expect(inngestIntegrationReady({ NODE_ENV: "production", INNGEST_EVENT_KEY: "k", INNGEST_SIGNING_KEY: "s" })).toBe(true);
  });

  it("rejects INNGEST_DEV=1 as the ready state for a deployment", () => {
    expect(inngestIntegrationReady({ NODE_ENV: "production", INNGEST_DEV: "1", INNGEST_EVENT_KEY: "k" })).toBe(false);
  });

  it("accepts INNGEST_DEV=1 as the ready state locally", () => {
    expect(inngestIntegrationReady({ NODE_ENV: "development", INNGEST_DEV: "1" })).toBe(true);
  });
});

describe("Inngest route guard", () => {
  it("blocks a deployment without INNGEST_SIGNING_KEY", () => {
    const block = getInngestRouteBlock({ NODE_ENV: "production", INNGEST_EVENT_KEY: "k" });
    expect(block?.status).toBe(503);
    expect(block?.reason).toContain("INNGEST_SIGNING_KEY");
  });

  it("blocks INNGEST_DEV=1 in a deployment (verification would be skipped)", () => {
    const block = getInngestRouteBlock({ NODE_ENV: "production", INNGEST_DEV: "1", INNGEST_SIGNING_KEY: "s" });
    expect(block?.status).toBe(503);
    expect(block?.reason).toContain("INNGEST_DEV");
  });

  it("allows a deployed environment with a signing key", () => {
    expect(getInngestRouteBlock({ NODE_ENV: "production", INNGEST_SIGNING_KEY: "s" })).toBeNull();
  });

  it("allows local dev mode without a signing key", () => {
    expect(getInngestRouteBlock({ NODE_ENV: "development", INNGEST_DEV: "1" })).toBeNull();
  });
});

describe("/api/inngest signature enforcement", () => {
  it("serves a signed introspection request in a deployed environment", async () => {
    deployEnv();
    const res = await get(new Request("http://localhost:3000/api/inngest", { headers: { "x-inngest-signature": signatureHeader("") } }));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { mode?: string; has_signing_key?: boolean };
    expect(body.mode).toBe("cloud");
    expect(body.has_signing_key).toBe(true);
  });

  it("rejects an unsigned introspection request in a deployed environment", async () => {
    deployEnv();
    const res = await get(new Request("http://localhost:3000/api/inngest"));
    expect(res.status).toBe(401);
  });

  it("rejects a function request signed with the wrong key", async () => {
    deployEnv();
    const body = "{}";
    const ts = Math.floor(Date.now() / 1000).toString();
    const res = await post(
      new Request("http://localhost:3000/api/inngest", {
        method: "POST",
        headers: { "x-inngest-signature": `t=${ts}&s=${sign(body, "signkey-test-not-the-real-key", ts)}` },
        body,
      }),
    );
    expect(res.status).toBe(401);
  });

  it("rejects a function request whose body was tampered with after signing", async () => {
    deployEnv();
    const res = await post(
      new Request("http://localhost:3000/api/inngest", {
        method: "POST",
        headers: { "x-inngest-signature": signatureHeader("{}") },
        body: '{"eventId":"injected"}',
      }),
    );
    expect(res.status).toBe(401);
  });

  it("rejects a function request with no signature in a deployed environment", async () => {
    deployEnv();
    const res = await post(new Request("http://localhost:3000/api/inngest", { method: "POST", body: "{}" }));
    expect(res.status).toBe(401);
  });

  it("rejects an expired signature in a deployed environment", async () => {
    deployEnv();
    const stale = Math.floor(Date.now() / 1000) - 6 * 60;
    const res = await post(
      new Request("http://localhost:3000/api/inngest", {
        method: "POST",
        headers: { "x-inngest-signature": signatureHeader("{}", stale.toString()) },
        body: "{}",
      }),
    );
    expect(res.status).toBe(401);
  });

  it("accepts a validly signed request past signature verification", async () => {
    deployEnv();
    const body = "{}";
    const res = await post(
      new Request("http://localhost:3000/api/inngest", {
        method: "POST",
        headers: { "x-inngest-signature": signatureHeader(body) },
        body,
      }),
    );
    // Signature verification is the gate under test: a valid signature gets
    // past it (into function handling, which fails later on the dummy body).
    expect(res.status).not.toBe(401);
    expect(res.status).not.toBe(503);
  });

  it("fails closed with 503 when a deployment has no signing key", async () => {
    deployEnv();
    setEnv("INNGEST_SIGNING_KEY", undefined);
    const res = await get(new Request("http://localhost:3000/api/inngest"));
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toContain("INNGEST_SIGNING_KEY");
  });

  it("fails closed with 503 when INNGEST_DEV=1 leaks into a deployment", async () => {
    deployEnv();
    setEnv("INNGEST_DEV", "1");
    const res = await post(new Request("http://localhost:3000/api/inngest", { method: "POST", body: "{}" }));
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toContain("INNGEST_DEV");
  });

  it("serves unsigned requests in local dev mode without a signing key", async () => {
    localDevEnv();
    const res = await get(new Request("http://localhost:3000/api/inngest"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { mode?: string };
    expect(body.mode).toBe("dev");
  });
});
