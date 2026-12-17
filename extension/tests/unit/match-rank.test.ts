import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { installPsl, siteOf } from "../../src/shared/site";
import { exactHost, matchesFor, userMatches } from "../../src/shared/match";
import type { Item, LoginData } from "../../src/shared/items";

// Installed at import: `google` below is parsed before any hook runs.
installPsl(readFileSync(new URL("../../vendor/public_suffix_list.dat", import.meta.url), "utf8"));

const login = (id: string, url: string, username: string, updatedAt = "2026-01-01", pinned = false): Item =>
  ({ id, vaultId: "v", type: "login", createdAt: updatedAt, updatedAt, data: { t: "login", name: id, username, password: "pw", url, notes: "", pinned } });
const google = siteOf("https://accounts.google.com/v3/signin/challenge/pwd")!;
const ids = (xs: Item[]) => xs.map((x) => x.id);

describe("ranking for the account the page names", () => {
  const items = [
    login("new", "https://accounts.google.com", "someone@gmail.com", "2026-12-01", true),
    login("mine", "https://accounts.google.com", "Sobhi@Example.com", "2025-01-01"),
    login("yt", "https://www.youtube.com", "other@gmail.com", "2026-11-01"),
    login("gh", "https://github.com", "sobhi@example.com"),
  ];
  it("puts the page's account first, whatever pinned or updated say", () => {
    expect(ids(matchesFor(items, google, { user: "sobhi@example.com" }).logins)).toEqual(["mine", "new", "yt"]);
  });
  it("offers a family member (youtube on google) after the site's own logins", () => {
    expect(ids(matchesFor(items, google).logins)).toEqual(["new", "mine", "yt"]);
    expect(ids(matchesFor(items, siteOf("https://github.com")!).logins)).toEqual(["gh"]);
  });
  it("prefers the login filled most recently when nothing else separates them", () => {
    const used = { mine: 2000, new: 1000 };
    const plain = items.map((i) => ({ ...i, data: { ...i.data, pinned: false } }) as Item);
    expect(ids(matchesFor(plain, google, { used }).logins)).toEqual(["mine", "new", "yt"]);
  });
  it("matches usernames case-insensitively, and a bare name against the page's email", () => {
    expect(userMatches("Sobhi@Example.com", " sobhi@example.com ")).toBe(true);
    expect(userMatches("sobhi", "sobhi@example.com")).toBe(true);
    expect(userMatches("sobhi@other.com", "sobhi@example.com")).toBe(false);
    expect(userMatches("", "sobhi@example.com")).toBe(false);
    expect(userMatches("sobhi", undefined)).toBe(false);
  });
  it("treats only the very host (www. aside) as exact", () => {
    const d = (url: string) => login("x", url, "a").data as LoginData;
    expect(exactHost(d("accounts.google.com"), google)).toBe(true);
    expect(exactHost(d("https://google.com"), google)).toBe(false);
    expect(exactHost(d("https://www.example.com/login"), siteOf("https://example.com/")!)).toBe(true);
  });
});
