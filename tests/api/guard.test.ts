import { describe, expect, it } from "vitest";
import { parsePage, pageOffset } from "@/server/guard";
import { allowedFor } from "@/server/findings";

describe("paging", () => {
  it("falls back to page 1 for bad input", () => {
    expect(parsePage(null)).toBe(1);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("-3")).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("4")).toBe(4);
  });
  it("uses pageSize 20", () => {
    expect(pageOffset(1)).toBe(0);
    expect(pageOffset(3)).toBe(40);
  });
});

describe("allowedFor (SPEC 5장)", () => {
  it("APPLY only for holder/location/unregistered, not for leaver holding", () => {
    expect(allowedFor("HOLDER_MISMATCH", "OPEN")).toContain("APPLY");
    expect(allowedFor("UNREGISTERED", "OPEN")).toContain("APPLY");
    expect(allowedFor("LEAVER_UNRETURNED", "OPEN")).toEqual(expect.arrayContaining(["RETURN", "HOLD", "DISMISS"]));
    expect(allowedFor("LEAVER_UNRETURNED", "OPEN")).not.toContain("APPLY");
  });
  it("no actions once resolved", () => {
    expect(allowedFor("HOLDER_MISMATCH", "APPLIED")).toEqual([]);
    expect(allowedFor("NOT_FOUND", "CLEARED")).toEqual([]);
  });
});
