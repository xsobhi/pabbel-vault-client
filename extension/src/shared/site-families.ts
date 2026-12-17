/**
 * Sites that share one sign-in: a Google account saved on youtube.com is the
 * one accounts.google.com asks for, an Outlook login is a Microsoft login.
 * Only well-known single-owner families - never a hosting domain where
 * strangers share a name.
 */
const FAMILIES: string[][] = [
  ["google.com", "youtube.com", "gmail.com", "googlemail.com", "blogger.com", "android.com"],
  ["microsoft.com", "microsoftonline.com", "live.com", "outlook.com", "hotmail.com", "office.com", "office365.com", "xbox.com", "skype.com", "bing.com", "msn.com", "azure.com", "onedrive.com"],
  ["apple.com", "icloud.com"],
  ["facebook.com", "messenger.com"],
  ["twitter.com", "x.com"],
  ["steampowered.com", "steamcommunity.com"],
];

const familyOf = new Map(FAMILIES.flatMap((f, i) => f.map((d) => [d, i] as const)));

/** Same registrable domain, or two members of one family. */
export function sameSignIn(a: string, b: string): boolean {
  if (a === b) return true;
  const fa = familyOf.get(a);
  return fa !== undefined && fa === familyOf.get(b);
}
