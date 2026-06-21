import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// next/link and the server actions pull in server-only modules; mock them.
vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));
vi.mock("@/app/actions/auth", () => ({
  loginAction: vi.fn(),
  signupAction: vi.fn(),
}));

import { AuthForm } from "@/components/auth/AuthForm";

describe("AuthForm", () => {
  it("login mode shows email + password but no username", () => {
    render(<AuthForm mode="login" />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.queryByLabelText("Username")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Log in" }),
    ).toBeInTheDocument();
  });

  it("signup mode shows username and display name fields", () => {
    render(<AuthForm mode="signup" />);
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
    expect(screen.getByLabelText("Display name")).toBeInTheDocument();
  });

  it("offers SSO providers", () => {
    render(<AuthForm mode="login" />);
    expect(
      screen.getByRole("button", { name: /google/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /github/i }),
    ).toBeInTheDocument();
  });
});
