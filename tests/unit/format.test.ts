import { describe, it, expect } from "vitest";
import {
  avatarColor,
  formatDayLabel,
  formatListTime,
  formatTime,
  initials,
} from "@/lib/format";

describe("initials", () => {
  it("uses first and last word", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
  });
  it("uses first two letters of a single word", () => {
    expect(initials("ada")).toBe("AD");
  });
  it("falls back to ? for empty input", () => {
    expect(initials("   ")).toBe("?");
  });
});

describe("avatarColor", () => {
  it("is deterministic for the same seed", () => {
    expect(avatarColor("user-1")).toBe(avatarColor("user-1"));
  });
  it("returns a hex colour", () => {
    expect(avatarColor("user-1")).toMatch(/^#[0-9a-f]{6}$/i);
  });
});

describe("formatTime", () => {
  it("returns a non-empty time string", () => {
    expect(formatTime("2026-06-21T14:05:00Z").length).toBeGreaterThan(0);
  });
});

describe("formatDayLabel", () => {
  it("labels today", () => {
    expect(formatDayLabel(new Date().toISOString())).toBe("Today");
  });
  it("labels yesterday", () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    expect(formatDayLabel(d.toISOString())).toBe("Yesterday");
  });
  it("labels older dates with a date string", () => {
    const label = formatDayLabel("2000-01-01T00:00:00Z");
    expect(label).not.toBe("Today");
    expect(label).not.toBe("Yesterday");
    expect(label.length).toBeGreaterThan(0);
  });
});

describe("formatListTime", () => {
  it("shows a time for today", () => {
    expect(formatListTime(new Date().toISOString()).length).toBeGreaterThan(0);
  });
  it("shows a date for older messages", () => {
    expect(formatListTime("2000-01-01T00:00:00Z").length).toBeGreaterThan(0);
  });
});
