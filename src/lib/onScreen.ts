/** A busy page can get several reports at once, oldest first: only the last one is current. */
export function isOnScreenNow(
  entries: readonly IntersectionObserverEntry[],
): boolean {
  return entries.at(-1)?.isIntersecting ?? false;
}
