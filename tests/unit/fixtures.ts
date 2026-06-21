import type { MessageWithUrl } from "@/lib/types";

export function makeMessage(
  overrides: Partial<MessageWithUrl> = {},
): MessageWithUrl {
  return {
    id: "m1",
    conversation_id: "c1",
    sender_id: "u1",
    body: "Hello",
    attachment_path: null,
    attachment_type: null,
    attachment_name: null,
    attachment_width: null,
    attachment_height: null,
    delivered_at: null,
    read_at: null,
    created_at: "2026-06-21T10:00:00Z",
    attachmentUrl: null,
    ...overrides,
  };
}
