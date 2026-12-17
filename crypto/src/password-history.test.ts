import { describe, expect, it } from "vitest";
import { pushHistory } from "./password-history";

const at = new Date("2026-12-17T10:00:00Z");
describe("pushHistory", () => {
  it("pushes the old password when it changed", () => {
    expect(pushHistory({ password: "a", history: [{ password: "z", at: "x" }] }, { password: "b" }, at)).toEqual([{ password: "a", at: at.toISOString() }, { password: "z", at: "x" }]);
  });
  it("keeps the history as it was when the password did not change or was empty", () => {
    const h = [{ password: "z", at: "x" }];
    expect(pushHistory({ password: "a", history: h }, { password: "a" }, at)).toBe(h);
    expect(pushHistory({ password: "", history: h }, { password: "b" }, at)).toBe(h);
    expect(pushHistory(undefined, { password: "b" }, at)).toBeUndefined();
  });
  it("keeps at most 10", () => {
    const h = Array.from({ length: 10 }, (_, i) => ({ password: `p${i}`, at: "x" }));
    const out = pushHistory({ password: "a", history: h }, { password: "b" }, at)!;
    expect(out).toHaveLength(10);
    expect(out[0].password).toBe("a");
    expect(out[9].password).toBe("p8");
  });
});
