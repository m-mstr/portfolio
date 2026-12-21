import { describe, expect, test } from "vitest";

import { splitHighlight } from "./highlight";

describe("splitHighlight", () => {
  test("splits around a phrase that appears once", () => {
    expect(
      splitHighlight("Data analyst building toward data.", "building toward"),
    ).toEqual(["Data analyst ", "building toward", " data."]);
  });

  test("returns null when the phrase is missing", () => {
    expect(
      splitHighlight("Data analyst moving into data.", "building toward"),
    ).toBeNull();
  });

  test("returns null when the phrase appears more than once", () => {
    expect(splitHighlight("a b a", "a")).toBeNull();
  });
});
