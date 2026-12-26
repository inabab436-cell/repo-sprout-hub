/** Picks one of `count` colours for a fan, always the same one for the same seed. */
export function avatarTone(seed: string, count: number): number {
  let sum = 0;
  for (const char of seed) sum = (sum * 31 + (char.codePointAt(0) ?? 0)) % 9973;
  return count > 0 ? sum % count : 0;
}
