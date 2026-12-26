// The name a fan may choose to be shown by, instead of their number.
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 20;

/** Spaces tidied: none at the ends, one between words. */
export function cleanNickname(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/** Empty is allowed (it removes the name); otherwise 2 to 20 characters. */
export function nicknameOk(clean: string): boolean {
  const length = Array.from(clean).length;
  return length === 0 || (length >= NICKNAME_MIN && length <= NICKNAME_MAX);
}
