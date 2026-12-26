import { describe, expect, it } from "vitest";
import { cleanNickname, nicknameOk } from "@/lib/nickname";

describe("nickname", () => {
  it("tidies spaces", () => {
    expect(cleanNickname("  نور   القمر ")).toBe("نور القمر");
  });

  it("accepts 2 to 20 characters", () => {
    expect(nicknameOk("نو")).toBe(true);
    expect(nicknameOk("a".repeat(20))).toBe(true);
  });

  it("refuses one character or more than 20", () => {
    expect(nicknameOk("ن")).toBe(false);
    expect(nicknameOk("a".repeat(21))).toBe(false);
  });

  it("accepts an empty name, which removes it", () => {
    expect(nicknameOk(cleanNickname("   "))).toBe(true);
  });
});
