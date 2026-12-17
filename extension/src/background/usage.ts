/**
 * When each item was last filled on this browser, so the login you use comes
 * first next time. Opaque item ids and times only, never names or sites; kept
 * in storage.local, the newest 500.
 */
import { getLocal, LOCAL, setLocal } from "./storage";

const KEEP = 500;
let memo: Record<string, number> | null = null;

// Signing out removes the stored copy (auth.ts); this drops the one held here.
globalThis.chrome?.storage?.onChanged.addListener((c, area) => { if (area === "local" && LOCAL.used in c && !c[LOCAL.used].newValue) memo = null; });

export async function usedAt(): Promise<Record<string, number>> {
  return (memo ??= (await getLocal<Record<string, number>>(LOCAL.used)) ?? {});
}

export async function noteUsed(id: string): Promise<void> {
  const next = Object.entries({ ...(await usedAt()), [id]: Date.now() }).sort((a, b) => b[1] - a[1]).slice(0, KEEP);
  memo = Object.fromEntries(next);
  await setLocal(LOCAL.used, memo);
}
