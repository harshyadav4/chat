import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Avatar } from "@/components/ui/Avatar";
import { PresenceDot } from "@/components/ui/PresenceDot";
import { TypingIndicator } from "@/components/chat/TypingIndicator";

describe("Avatar", () => {
  it("renders initials when no image is provided", () => {
    render(<Avatar name="Ada Lovelace" seed="u1" />);
    expect(screen.getByText("AL")).toBeInTheDocument();
  });

  it("renders an image when a src is provided", () => {
    render(
      <Avatar name="Ada" seed="u1" src="https://example.com/a.png" />,
    );
    expect(screen.getByAltText("Ada")).toBeInTheDocument();
  });
});

describe("PresenceDot", () => {
  it("labels online state", () => {
    render(<PresenceDot online />);
    expect(screen.getByLabelText("online")).toBeInTheDocument();
  });
  it("labels offline state", () => {
    render(<PresenceDot online={false} />);
    expect(screen.getByLabelText("offline")).toBeInTheDocument();
  });
});

describe("TypingIndicator", () => {
  it("renders an accessible typing label", () => {
    render(<TypingIndicator />);
    expect(screen.getByText("typing")).toBeInTheDocument();
  });
});
