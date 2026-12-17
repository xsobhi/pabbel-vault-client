import { describe, expect, it } from "vitest";
import { keepUnknown } from "../../src/background/writes";
import type { LoginData } from "../../src/shared/items";

const login = (over: Partial<LoginData> = {}): LoginData => ({ t: "login", name: "n", username: "u", password: "old", url: "", notes: "", ...over });

describe("keepUnknown", () => {
  it("pushes the old password and keeps pinned/history the caller did not send", () => {
    const cur = login({ pinned: true, history: [{ password: "older", at: "x" }] });
    const out = keepUnknown(login({ password: "new" }), cur) as LoginData;
    expect(out.pinned).toBe(true);
    expect(out.history?.map((h) => h.password)).toEqual(["old", "older"]);
  });
  it("does not touch history when the password is unchanged", () => {
    const cur = login({ history: [{ password: "older", at: "x" }] });
    expect((keepUnknown(login({ name: "renamed" }), cur) as LoginData).history).toEqual(cur.history);
  });
});
