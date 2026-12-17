/**
 * Two-page sign-ins (Google and many banks): a login picked on the email page
 * has nowhere to put its password yet. The worker remembers which login was
 * chosen - the id, never the password - and gives its password to the next
 * empty password field in that tab, on that site, within two minutes. Once.
 *
 * Nothing is ever submitted: the password is typed in and the person decides,
 * and can swap it or pick another login from the field's button.
 */
import { exactHost, matchesFor, userMatches } from "../shared/match";
import type { FillReply } from "../shared/messages";
import type { LoginData } from "../shared/items";
import type { SiteInfo } from "../shared/site";
import { allItems, ensureData, itemById, readyData } from "./data";
import { loginReply, senderSite } from "./fill";
import { getKeys } from "./session";
import { getSettings } from "./settings";
import { notePageUser } from "./page-users";
import { usedAt } from "./usage";
import { SESSION } from "./storage";
import { stepFits, tabSteps } from "./tab-steps";

const steps = tabSteps(SESSION.nextStep);

export const rememberStep = (tabId: number, site: string, id: string) => steps.remember(tabId, { id, site, at: Date.now() });
export const forgetStep = (tabId: number) => steps.forget(tabId);

/** The content script filled the identifier and found no password field to go with it. */
export async function awaitPassword(sender: chrome.runtime.MessageSender, id: string): Promise<void> {
  const site = senderSite(sender);
  const tabId = sender.tab?.id;
  if (!site || tabId === undefined || !(await getKeys())) return;
  await ensureData();
  if (matchesFor(allItems(), site).logins.some((l) => l.id === id)) await rememberStep(tabId, site.site, id);
}

/**
 * An empty password field appeared. A login picked on the step before comes
 * first (only the frame's own site can collect it, and only once); otherwise
 * the account the page names decides (byPageUser).
 */
export async function nextStep(sender: chrome.runtime.MessageSender, pageUser?: string): Promise<FillReply | null> {
  const site = senderSite(sender);
  const tabId = sender.tab?.id;
  if (!site || tabId === undefined) return null;
  const step = await steps.take(tabId);
  const user = notePageUser(sender, pageUser);
  if (!(await getKeys())) return null;
  if (!step || !stepFits(step, site.site)) return user ? byPageUser(site, user) : null;
  await ensureData();
  const it = itemById(step.id);
  const m = matchesFor(allItems(), site);
  if (!it || !m.logins.some((l) => l.id === it.id)) return null;
  const { password, codeCopied } = await loginReply(it, m);
  // The id lets the page say once the password is in, which is what a code step waits for.
  return { id: it.id, password, codeCopied };
}

/**
 * The page already shows which account it wants (Google's password page after
 * a sign-out). Filled unasked only when every login with exactly that username
 * saved for this very host holds the same password - Chrome's rule of exact
 * hosts for fills on load. Any other login of that account: the dropdown
 * opens with it first, one click away.
 */
async function byPageUser(site: SiteInfo, user: string): Promise<FillReply | null> {
  await readyData();
  const m = matchesFor(allItems(), site, { user, used: await usedAt() });
  const mine = m.logins.filter((l) => userMatches((l.data as LoginData).username, user));
  if (!mine.length) return null;
  const exact = mine.filter((l) => exactHost(l.data as LoginData, site) && (l.data as LoginData).username.trim().toLowerCase() === user.toLowerCase());
  const one = exact.length && new Set(exact.map((l) => (l.data as LoginData).password)).size === 1 ? exact[0] : null;
  if (!one || !(await getSettings()).autoFill) return { suggest: true };
  const { password, codeCopied } = await loginReply(one, m);
  return { id: one.id, password, codeCopied };
}
