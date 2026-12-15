import { describe, it, expect } from "vitest";
import { makePairs } from "@/lib/draw";

describe("makePairs", () => {
  it("pairs each giver with a different receiver (no self-match)", () => {
    const ids = ["a", "b", "c"];
    const pairs = makePairs(ids);
    expect(pairs).toHaveLength(3);
    for (const p of pairs) {
      expect(p.giverId).not.toBe(p.receiverId);
    }
    expect(new Set(pairs.map((p) => p.receiverId)).size).toBe(3);
  });

  it("handles two people", () => {
    const pairs = makePairs(["x", "y"]);
    expect(pairs).toContainEqual({ giverId: "x", receiverId: "y" });
    expect(pairs).toContainEqual({ giverId: "y", receiverId: "x" });
  });

  it("throws for <2 members", () => {
    expect(() => makePairs([])).toThrow();
    expect(() => makePairs(["only"])).toThrow();
  });
});
