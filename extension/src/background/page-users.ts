/**
 * The account each tab's sign-in page names (content/page-user.ts), held in
 * memory only, so the popup can put that login first too.
 */
const byTab = new Map<number, string>();

export function notePageUser(sender: chrome.runtime.MessageSender, user: string | undefined): string | undefined {
  const tabId = sender.tab?.id;
  const u = (user ?? "").trim().slice(0, 256);
  if (tabId !== undefined && u) byTab.set(tabId, u);
  return u || undefined;
}

export const pageUserOf = (tabId: number | undefined) => (tabId === undefined ? undefined : byTab.get(tabId));
export const forgetPageUser = (tabId: number) => { byTab.delete(tabId); };
