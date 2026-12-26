import { describe, expect, it } from "vitest";
import { ageConfirmed, rememberAge } from "@/lib/age-gate";

function memoryStore() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
}

describe("age confirmation", () => {
  it("is asked the first time", () => {
    expect(ageConfirmed(memoryStore())).toBe(false);
  });

  it("is not asked again once confirmed", () => {
    const store = memoryStore();
    rememberAge(store);
    expect(ageConfirmed(store)).toBe(true);
  });

  it("is asked when the device cannot remember", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    rememberAge(broken);
    expect(ageConfirmed(broken)).toBe(false);
  });
});
