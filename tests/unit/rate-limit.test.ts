import { describe, it, expect } from "vitest";
import { checkRateLimit } from "@/lib/rate-limit";

describe("checkRateLimit", () => {
  it("allows up to max then blocks", () => {
    const key = `k-${Math.random()}`;
    expect(checkRateLimit(key, 3, 1000)).toBe(true);
    expect(checkRateLimit(key, 3, 1000)).toBe(true);
    expect(checkRateLimit(key, 3, 1000)).toBe(true);
    expect(checkRateLimit(key, 3, 1000)).toBe(false);
  });

  it("resets after the window passes", async () => {
    const key = `k-${Math.random()}`;
    expect(checkRateLimit(key, 1, 40)).toBe(true);
    expect(checkRateLimit(key, 1, 40)).toBe(false);
    await new Promise((r) => setTimeout(r, 60));
    expect(checkRateLimit(key, 1, 40)).toBe(true);
  });

  it("tracks keys independently", () => {
    const a = `a-${Math.random()}`;
    const b = `b-${Math.random()}`;
    expect(checkRateLimit(a, 1, 1000)).toBe(true);
    expect(checkRateLimit(a, 1, 1000)).toBe(false);
    expect(checkRateLimit(b, 1, 1000)).toBe(true);
  });
});
