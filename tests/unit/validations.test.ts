import { describe, it, expect } from "vitest";
import {
  firstIssue,
  loginSchema,
  messageSchema,
  sendMessageSchema,
  signupSchema,
  usernameSchema,
} from "@/lib/validations";

const CONV_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

describe("usernameSchema", () => {
  it("lowercases and accepts a valid username", () => {
    expect(usernameSchema.parse("Ada_99")).toBe("ada_99");
  });

  it("rejects usernames shorter than 3 chars", () => {
    expect(usernameSchema.safeParse("ab").success).toBe(false);
  });

  it("rejects usernames with spaces or symbols", () => {
    expect(usernameSchema.safeParse("ada lovelace").success).toBe(false);
    expect(usernameSchema.safeParse("ada!").success).toBe(false);
  });
});

describe("signupSchema", () => {
  it("accepts a complete valid payload", () => {
    const result = signupSchema.safeParse({
      email: "ada@example.com",
      password: "supersecret",
      username: "ada",
      displayName: "Ada Lovelace",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a short password", () => {
    const result = signupSchema.safeParse({
      email: "ada@example.com",
      password: "short",
      username: "ada",
      displayName: "Ada",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires a valid email", () => {
    expect(
      loginSchema.safeParse({ email: "nope", password: "x" }).success,
    ).toBe(false);
  });
});

describe("messageSchema", () => {
  it("rejects an empty body", () => {
    expect(
      messageSchema.safeParse({ conversationId: CONV_ID, body: "   " }).success,
    ).toBe(false);
  });
});

describe("sendMessageSchema", () => {
  it("accepts text-only messages", () => {
    expect(
      sendMessageSchema.safeParse({ conversationId: CONV_ID, body: "hi" })
        .success,
    ).toBe(true);
  });

  it("rejects empty message with no attachment", () => {
    expect(
      sendMessageSchema.safeParse({ conversationId: CONV_ID, body: "" }).success,
    ).toBe(false);
  });

  it("accepts an attachment with empty body", () => {
    const result = sendMessageSchema.safeParse({
      conversationId: CONV_ID,
      body: "",
      attachment: {
        path: `${CONV_ID}/photo.png`,
        type: "image",
        name: "photo.png",
        width: 100,
        height: 80,
      },
    });
    expect(result.success).toBe(true);
  });

  it("rejects an attachment path outside the conversation folder", () => {
    const result = sendMessageSchema.safeParse({
      conversationId: CONV_ID,
      body: "",
      attachment: {
        path: "someone-else/photo.png",
        type: "image",
        name: "photo.png",
        width: null,
        height: null,
      },
    });
    expect(result.success).toBe(false);
  });
});

describe("firstIssue", () => {
  it("returns a human-readable message", () => {
    const result = loginSchema.safeParse({ email: "bad", password: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(typeof firstIssue(result.error)).toBe("string");
      expect(firstIssue(result.error).length).toBeGreaterThan(0);
    }
  });
});
