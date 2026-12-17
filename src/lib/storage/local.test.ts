// @vitest-environment node
import { describe, it, expect, afterEach } from "vitest";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { saveLocal } from "./local";

function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const encoded = new TextEncoder().encode(text);
  const out = new Uint8Array(encoded.length);
  out.set(encoded);
  return out;
}

const originalCwd = process.cwd();
let tempDir: string | null = null;

afterEach(async () => {
  process.chdir(originalCwd);
  if (tempDir) {
    await rm(tempDir, { recursive: true, force: true });
    tempDir = null;
  }
});

describe("saveLocal", () => {
  it("stores the file under a UUID name with the sniffed extension, ignoring the client filename", async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), "santa-storage-"));
    process.chdir(tempDir);

    const bytes = bytesOf("pretend png bytes");
    const file = new File([bytes], "payload.html", { type: "image/png" });
    const stored = await saveLocal(file, "wishlist", "image/png");

    // The URL is served from the app's own origin under public/ — the name must
    // be server-generated and carry the sniffed extension, never the client's.
    expect(stored.pathname).toMatch(/^wishlist\/[0-9a-f-]{36}\.png$/);
    expect(stored.url).toBe(`/${stored.pathname}`);
    expect(stored.pathname).not.toContain("payload");
    expect(stored.pathname).not.toContain("html");

    const written = await readFile(path.join(tempDir, "public", stored.pathname));
    expect(new Uint8Array(written)).toEqual(bytes);
    const folder = await readdir(path.join(tempDir, "public", "wishlist"));
    expect(folder).toEqual([path.basename(stored.pathname)]);
  });
});
