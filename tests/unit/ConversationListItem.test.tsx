import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

import { ConversationListItem } from "@/components/conversations/ConversationListItem";
import type { ConversationSummary } from "@/lib/types";

const summary: ConversationSummary = {
  id: "c1",
  peer: {
    id: "p1",
    username: "ada",
    display_name: "Ada Lovelace",
    avatar_url: null,
  },
  lastMessageAt: "2026-06-21T10:00:00Z",
  lastMessageBody: "see you soon",
  unreadCount: 4,
};

describe("ConversationListItem", () => {
  it("renders the peer name and last message", () => {
    render(
      <ConversationListItem summary={summary} active={false} online={false} />,
    );
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("see you soon")).toBeInTheDocument();
  });

  it("shows the unread badge when not active", () => {
    render(
      <ConversationListItem summary={summary} active={false} online={false} />,
    );
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("hides the unread badge when the conversation is active", () => {
    render(
      <ConversationListItem summary={summary} active online={false} />,
    );
    expect(screen.queryByText("4")).toBeNull();
  });

  it("falls back to a placeholder when there are no messages", () => {
    render(
      <ConversationListItem
        summary={{ ...summary, lastMessageBody: null, unreadCount: 0 }}
        active={false}
        online={false}
      />,
    );
    expect(screen.getByText("No messages yet")).toBeInTheDocument();
  });
});
