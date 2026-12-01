import { describe, expect, it } from "vitest";
import {
  allowedBasePriorities,
  categorySlugFor,
  clampBasePriority,
} from "./category-priority";

describe("bulk-mail categories", () => {
  it("sends the newsletters slug so the service ignores dates in newsletter copy", () => {
    expect(categorySlugFor(" Newsletters ")).toBe("newsletters");
    expect(categorySlugFor("Promotions")).toBe("promotions");
    expect(categorySlugFor("Work")).toBeNull();
  });

  it("caps newsletters at P2 like promotions", () => {
    expect(allowedBasePriorities("Newsletters")).toEqual([2, 1]);
    expect(clampBasePriority("Newsletters", 5)).toBe(2);
    expect(clampBasePriority("Work", 5)).toBe(5);
  });
});
