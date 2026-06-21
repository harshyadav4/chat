import { describe, it, expect } from "vitest";
import { toConversationSummary } from "@/lib/mappers";

describe("toConversationSummary", () => {
  const row = {
    id: "c1",
    peer_id: "p1",
    peer_username: "ada",
    peer_display_name: "Ada Lovelace",
    peer_avatar_url: null,
    last_message_at: "2026-06-21T00:00:00Z",
    last_message_body: "hi",
    unread_count: 3,
  };

  it("maps a row to the UI summary shape", () => {
    expect(toConversationSummary(row)).toEqual({
      id: "c1",
      peer: {
        id: "p1",
        username: "ada",
        display_name: "Ada Lovelace",
        avatar_url: null,
      },
      lastMessageAt: "2026-06-21T00:00:00Z",
      lastMessageBody: "hi",
      unreadCount: 3,
    });
  });

  it("coerces a bigint-as-string unread_count to a number", () => {
    const summary = toConversationSummary({
      ...row,
      unread_count: "5" as unknown as number,
    });
    expect(summary.unreadCount).toBe(5);
  });
});
