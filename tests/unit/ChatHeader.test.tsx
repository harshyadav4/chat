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

import { ChatHeader } from "@/components/chat/ChatHeader";
import type { PeerProfile } from "@/lib/types";

const peer: PeerProfile = {
  id: "p1",
  username: "ada",
  display_name: "Ada Lovelace",
  avatar_url: null,
};

describe("ChatHeader", () => {
  it("shows the peer name", () => {
    render(<ChatHeader peer={peer} online isPeerTyping={false} />);
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });

  it("shows 'online' when online and not typing", () => {
    render(<ChatHeader peer={peer} online isPeerTyping={false} />);
    expect(screen.getByText("online")).toBeInTheDocument();
  });

  it("shows 'typing…' when the peer is typing", () => {
    render(<ChatHeader peer={peer} online isPeerTyping />);
    expect(screen.getByText("typing…")).toBeInTheDocument();
  });

  it("shows 'last seen recently' when offline", () => {
    render(<ChatHeader peer={peer} online={false} isPeerTyping={false} />);
    expect(screen.getByText("last seen recently")).toBeInTheDocument();
  });
});
