import { describe, expect, it } from "vitest";
import { ageConfirmed, rememberAge } from "@/lib/age-gate";

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe("age confirmation", () => {
  it("is asked the first time", () => {
    expect(ageConfirmed(memory())).toBe(false);
  });

  it("is not asked again once confirmed on this device", () => {
    const store = memory();
    rememberAge(store);
    expect(ageConfirmed(store)).toBe(true);
  });
});
