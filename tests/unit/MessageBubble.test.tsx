import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { makeMessage } from "./fixtures";

describe("MessageBubble", () => {
  it("renders the message body", () => {
    render(<MessageBubble message={makeMessage()} isOwn />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("shows a 'sent' tick for own undelivered messages", () => {
    render(<MessageBubble message={makeMessage()} isOwn />);
    expect(screen.getByLabelText("sent")).toBeInTheDocument();
  });

  it("shows a 'delivered' tick when delivered but not read", () => {
    render(
      <MessageBubble
        message={makeMessage({ delivered_at: "2026-06-21T10:00:30Z" })}
        isOwn
      />,
    );
    expect(screen.getByLabelText("delivered")).toBeInTheDocument();
  });

  it("shows a 'read' tick for own read messages", () => {
    render(
      <MessageBubble
        message={makeMessage({
          delivered_at: "2026-06-21T10:00:30Z",
          read_at: "2026-06-21T10:01:00Z",
        })}
        isOwn
      />,
    );
    expect(screen.getByLabelText("read")).toBeInTheDocument();
  });

  it("shows no receipt for incoming messages", () => {
    render(<MessageBubble message={makeMessage()} isOwn={false} />);
    expect(screen.queryByLabelText("sent")).toBeNull();
    expect(screen.queryByLabelText("read")).toBeNull();
  });

  it("renders an image attachment", () => {
    const message = makeMessage({
      body: "",
      attachment_type: "image",
      attachment_path: "c1/photo.png",
      attachment_name: "photo.png",
      attachmentUrl: "https://example.com/photo.png",
    });
    render(<MessageBubble message={message} isOwn={false} />);
    expect(screen.getByAltText("photo.png")).toBeInTheDocument();
  });
});
