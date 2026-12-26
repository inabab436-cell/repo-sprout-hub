// Fanly is for people aged 18 or older. The fan confirms it once per device.
const AGE_KEY = "fanly:age18";

type Store = Pick<Storage, "getItem" | "setItem">;

export function ageConfirmed(store: Store): boolean {
  try {
    return store.getItem(AGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberAge(store: Store) {
  try {
    store.setItem(AGE_KEY, "1");
  } catch {
    // Storage unavailable: they will be asked again next visit.
  }
}
