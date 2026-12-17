import { describe, it, expect } from "vitest";
import { sniffImageType, extensionFor } from "./image-type";

const bytes = (...values: number[]) => new Uint8Array(values);

function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const encoded = new TextEncoder().encode(text);
  const out = new Uint8Array(encoded.length);
  out.set(encoded);
  return out;
}

describe("sniffImageType", () => {
  it("detects JPEG from FF D8 FF", () => {
    expect(sniffImageType(bytes(0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10))).toBe("image/jpeg");
  });

  it("detects PNG from its 8-byte signature", () => {
    expect(sniffImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
  });

  it("detects GIF87a and GIF89a", () => {
    expect(sniffImageType(bytesOf("GIF87a"))).toBe("image/gif");
    expect(sniffImageType(bytesOf("GIF89a"))).toBe("image/gif");
  });

  it("detects WebP from RIFF....WEBP", () => {
    const riff = bytesOf("RIFF");
    const webp = bytesOf("WEBP");
    const head = new Uint8Array(16);
    head.set(riff, 0);
    head.set(webp, 8);
    expect(sniffImageType(head)).toBe("image/webp");
  });

  it("rejects an HTML payload even when labelled as an image", () => {
    expect(sniffImageType(bytesOf("<html><script>alert(1)</script></html>"))).toBeNull();
  });

  it("rejects SVG text", () => {
    expect(sniffImageType(bytesOf('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull();
  });

  it("rejects empty and truncated input", () => {
    expect(sniffImageType(new Uint8Array(0))).toBeNull();
    expect(sniffImageType(bytes(0x89, 0x50))).toBeNull();
    expect(sniffImageType(bytes(0xff, 0xd8))).toBeNull();
    expect(sniffImageType(bytesOf("GIF8"))).toBeNull();
  });

  it("rejects random bytes and plain text", () => {
    expect(sniffImageType(bytes(0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xde, 0xf0, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88))).toBeNull();
    expect(sniffImageType(bytesOf("hello world, not an image"))).toBeNull();
  });
});

describe("extensionFor", () => {
  it("maps each sniffed type to a safe extension", () => {
    expect(extensionFor("image/jpeg")).toBe("jpg");
    expect(extensionFor("image/png")).toBe("png");
    expect(extensionFor("image/webp")).toBe("webp");
    expect(extensionFor("image/gif")).toBe("gif");
  });
});
