import { describe, expect, it } from "vitest";

import { demoQuestions } from "./demo-questions";

describe("demoQuestions", () => {
  it("gives every question four options and a matching answer key", () => {
    for (const question of demoQuestions) {
      expect(Object.keys(question.options)).toEqual(["a", "b", "c", "d"]);
      expect(question.options[question.answer]).toBeTruthy();
      expect(question.solution.length).toBeGreaterThan(0);
    }
  });
});
