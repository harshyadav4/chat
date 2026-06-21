import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import { MessageList } from "@/components/chat/MessageList";
import { makeMessage } from "./fixtures";

beforeAll(() => {
  // jsdom does not implement scrollIntoView.
  Element.prototype.scrollIntoView = vi.fn();
});

describe("MessageList", () => {
  it("shows an empty state when there are no messages", () => {
    render(
      <MessageList messages={[]} currentUserId="u1" isPeerTyping={false} />,
    );
    expect(screen.getByText(/Say hi/)).toBeInTheDocument();
  });

  it("renders messages with a day separator", () => {
    render(
      <MessageList
        messages={[
          makeMessage({
            id: "a",
            body: "hi there",
            created_at: new Date().toISOString(),
          }),
        ]}
        currentUserId="u1"
        isPeerTyping={false}
      />,
    );
    expect(screen.getByText("hi there")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
  });

  it("renders the typing indicator when the peer is typing", () => {
    render(<MessageList messages={[]} currentUserId="u1" isPeerTyping />);
    expect(screen.getByText("typing")).toBeInTheDocument();
  });
});
