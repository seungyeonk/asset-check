import { describe, expect, it, beforeAll } from "vitest";

let sign: typeof import("@/server/session");
beforeAll(async () => {
  process.env.SESSION_SECRET = "test-secret";
  sign = await import("@/server/session");
});

const ID = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

describe("workspace cookie signing", () => {
  it("accepts a value it signed", () => {
    expect(sign.verifyWorkspaceCookie(sign.signWorkspaceId(ID))).toBe(ID);
  });
  it("rejects a swapped id or a bad signature", () => {
    const sig = sign.signWorkspaceId(ID).split(".").pop();
    expect(sign.verifyWorkspaceCookie(`${OTHER}.${sig}`)).toBeNull();
    expect(sign.verifyWorkspaceCookie(`${ID}.bad`)).toBeNull();
    expect(sign.verifyWorkspaceCookie(undefined)).toBeNull();
  });
});
