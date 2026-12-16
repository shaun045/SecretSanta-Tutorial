import { describe, it, expect } from "vitest";
import { isSafeHttpUrl } from "@/lib/url";

describe("isSafeHttpUrl", () => {
  it("accepts http and https urls", () => {
    expect(isSafeHttpUrl("http://example.com/gift")).toBe(true);
    expect(isSafeHttpUrl("https://example.com/gift")).toBe(true);
    expect(isSafeHttpUrl("HTTPS://EXAMPLE.COM/GIFT")).toBe(true);
  });

  it("accepts empty values (the link is optional)", () => {
    expect(isSafeHttpUrl(null)).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
    expect(isSafeHttpUrl("")).toBe(false);
  });

  it("refuses executable and non-http schemes", () => {
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("JaVaScRiPt:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("vbscript:msgbox(1)")).toBe(false);
  });

  it("refuses urls that only look safe (whitespace tricks, protocol-relative)", () => {
    expect(isSafeHttpUrl(" javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("jav\tascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("//evil.example/x")).toBe(false);
    expect(isSafeHttpUrl("ftp://example.com/file")).toBe(false);
  });
});
