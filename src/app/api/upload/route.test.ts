// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

const getSession = vi.fn();
const saveFile = vi.fn();

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: (...args: unknown[]) => getSession(...args) } },
}));
vi.mock("@/lib/storage", () => ({
  saveFile: (...args: unknown[]) => saveFile(...args),
}));

import { POST } from "./route";

const PNG_MAGIC = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);

function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const encoded = new TextEncoder().encode(text);
  const out = new Uint8Array(encoded.length);
  out.set(encoded);
  return out;
}

const HTML_BYTES = bytesOf("<html><script>alert(1)</script></html>");
const SVG_BYTES = bytesOf('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');

function postWith(bytes: Uint8Array<ArrayBuffer>, declaredType: string, name: string) {
  const form = new FormData();
  form.set("file", new File([bytes], name, { type: declaredType }));
  return POST(new Request("http://localhost/api/upload", { method: "POST", body: form }));
}

beforeEach(() => {
  getSession.mockReset().mockResolvedValue({ user: { id: "u1" } });
  saveFile.mockReset().mockResolvedValue({ url: "/x", pathname: "wishlist/x" });
});

describe("POST /api/upload", () => {
  it("rejects an HTML payload even when the client labels it image/png", async () => {
    const response = await postWith(HTML_BYTES, "image/png", "payload.html");
    expect(response.status).toBe(415);
    expect(saveFile).not.toHaveBeenCalled();
  });

  it("rejects an SVG payload even when the client labels it image/png", async () => {
    const response = await postWith(SVG_BYTES, "image/png", "payload.svg");
    expect(response.status).toBe(415);
    expect(saveFile).not.toHaveBeenCalled();
  });

  it("accepts real image bytes regardless of the declared type and client filename", async () => {
    const response = await postWith(PNG_MAGIC, "text/html", "payload.html");
    expect(response.status).toBe(200);
    expect(saveFile).toHaveBeenCalledTimes(1);
    const [file, folder, type] = saveFile.mock.calls[0] as [File, string, string];
    expect(folder).toBe("wishlist");
    expect(type).toBe("image/png");
    expect(new Uint8Array(await file.slice(0, 8).arrayBuffer())).toEqual(PNG_MAGIC);
  });

  it("sniffs each allowlisted format", async () => {
    await postWith(JPEG_MAGIC, "application/octet-stream", "mystery.bin");
    expect(saveFile.mock.calls[0]?.[2]).toBe("image/jpeg");
  });

  it("still rejects unauthenticated requests", async () => {
    getSession.mockResolvedValue(null);
    const response = await postWith(PNG_MAGIC, "image/png", "photo.png");
    expect(response.status).toBe(401);
    expect(saveFile).not.toHaveBeenCalled();
  });

  it("still rejects files larger than 4 MB", async () => {
    const big = new Uint8Array(4 * 1024 * 1024 + 1);
    big.set(PNG_MAGIC);
    const response = await postWith(big, "image/png", "big.png");
    expect(response.status).toBe(413);
    expect(saveFile).not.toHaveBeenCalled();
  });

  it("rejects a request without a file part", async () => {
    const response = await POST(new Request("http://localhost/api/upload", { method: "POST", body: new FormData() }));
    expect(response.status).toBe(400);
    expect(saveFile).not.toHaveBeenCalled();
  });
});
