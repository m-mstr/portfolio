/** [before, phrase, after], or null unless the phrase appears exactly once. */
export function splitHighlight(
  text: string,
  phrase: string,
): [string, string, string] | null {
  const parts = text.split(phrase);
  if (parts.length !== 2) return null;
  return [parts[0], phrase, parts[1]];
}
