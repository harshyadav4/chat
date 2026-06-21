import { describe, it, expect } from "vitest";
import { validateImageFile } from "@/lib/storage";
import { MAX_ATTACHMENT_BYTES } from "@/lib/constants";

function makeFile(type: string, size: number): File {
  const file = new File(["x"], "photo", { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("validateImageFile", () => {
  it("accepts a small PNG", () => {
    expect(validateImageFile(makeFile("image/png", 1024))).toBeNull();
  });

  it("rejects an unsupported type", () => {
    expect(validateImageFile(makeFile("application/pdf", 1024))).toMatch(
      /supported/i,
    );
  });

  it("rejects a file over the size limit", () => {
    expect(
      validateImageFile(makeFile("image/png", MAX_ATTACHMENT_BYTES + 1)),
    ).toMatch(/too large/i);
  });
});
