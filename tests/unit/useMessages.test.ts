import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { makeMessage } from "./fixtures";

// Capture the realtime handlers registered by the hook so we can simulate events.
const handlers: Record<string, (payload: { new: unknown }) => void> = {};

const fakeChannel = {
  on: vi.fn(
    (
      _type: string,
      filter: { event: string },
      cb: (payload: { new: unknown }) => void,
    ) => {
      handlers[filter.event] = cb;
      return fakeChannel;
    },
  ),
  subscribe: vi.fn(() => fakeChannel),
};

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    channel: () => fakeChannel,
    removeChannel: vi.fn(),
  }),
}));

vi.mock("@/lib/storage", () => ({
  signAttachmentUrl: vi.fn().mockResolvedValue("https://signed/url"),
}));

import { useMessages } from "@/hooks/useMessages";

describe("useMessages", () => {
  beforeEach(() => {
    for (const key of Object.keys(handlers)) delete handlers[key];
  });

  it("seeds and sorts initial messages by time", () => {
    const later = makeMessage({ id: "a", created_at: "2026-06-21T10:00:00Z" });
    const earlier = makeMessage({ id: "b", created_at: "2026-06-21T09:00:00Z" });
    const { result } = renderHook(() => useMessages("c1", [later, earlier]));
    expect(result.current.messages.map((m) => m.id)).toEqual(["b", "a"]);
  });

  it("addOptimistic appends and dedupes by id", () => {
    const { result } = renderHook(() => useMessages("c1", []));
    act(() => result.current.addOptimistic(makeMessage({ id: "x" })));
    act(() => result.current.addOptimistic(makeMessage({ id: "x" })));
    expect(result.current.messages).toHaveLength(1);
  });

  it("removeMessage removes by id (used on send failure)", () => {
    const { result } = renderHook(() =>
      useMessages("c1", [makeMessage({ id: "x" })]),
    );
    act(() => result.current.removeMessage("x"));
    expect(result.current.messages).toHaveLength(0);
  });

  it("realtime INSERT replaces the optimistic message of the same id", () => {
    const { result } = renderHook(() => useMessages("c1", []));
    act(() => result.current.addOptimistic(makeMessage({ id: "x", body: "optimistic" })));
    act(() => handlers.INSERT!({ new: makeMessage({ id: "x", body: "confirmed" }) }));
    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0]!.body).toBe("confirmed");
  });

  it("realtime UPDATE applies a read receipt", () => {
    const { result } = renderHook(() =>
      useMessages("c1", [makeMessage({ id: "x", read_at: null })]),
    );
    act(() =>
      handlers.UPDATE!({
        new: makeMessage({ id: "x", read_at: "2026-06-21T11:00:00Z" }),
      }),
    );
    expect(result.current.messages[0]!.read_at).toBe("2026-06-21T11:00:00Z");
  });
});
