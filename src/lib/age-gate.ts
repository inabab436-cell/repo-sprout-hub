/** Fanly is for adults: the fan confirms they are 18 or older once, and the device remembers it. */
export const AGE_KEY = "fanly:age18";

type AgeStore = Pick<Storage, "getItem" | "setItem">;

export function ageConfirmed(store: AgeStore): boolean {
  try {
    return store.getItem(AGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberAge(store: AgeStore) {
  try {
    store.setItem(AGE_KEY, "1");
  } catch {
    // Storage unavailable: the confirmation lasts for this visit only.
  }
}
