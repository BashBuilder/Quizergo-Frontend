import { beforeEach, describe, expect, it } from "vitest";
import { readQueryCache, writeQueryCache } from "./query-cache";

describe("query cache", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("round-trips data with a save timestamp", () => {
    writeQueryCache("study:topics:biology", [{ topic: "Cells", count: 4 }]);

    const cached = readQueryCache<{ topic: string; count: number }[]>(
      "study:topics:biology",
    );
    expect(cached?.data).toEqual([{ topic: "Cells", count: 4 }]);
    expect(typeof cached?.savedAt).toBe("number");
  });

  it("ignores a corrupt or foreign entry", () => {
    localStorage.setItem("quizergo_cache:subjects", "{not json");
    expect(readQueryCache("subjects")).toBeUndefined();

    localStorage.setItem("quizergo_cache:years", '"just a string"');
    expect(readQueryCache("years")).toBeUndefined();
  });

  it("returns undefined for a missing key", () => {
    expect(readQueryCache("nothing")).toBeUndefined();
  });
});
