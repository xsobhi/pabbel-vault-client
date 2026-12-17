/**
 * The password step of a sign-in, without a click: the login picked on the
 * page before (next-step.ts), or the account this page names (page-user.ts)
 * when one saved login for this exact host fits. When the account is saved
 * but not for filling unasked, its dropdown opens with that login first.
 * Typed in, never submitted.
 */
import { t } from "../shared/i18n";
import { send } from "../shared/bridge";
import type { FillReply } from "../shared/messages";
import { allInputs, classOf, deepActive, isVisible } from "./fields";
import { afterPasswordFill } from "./code-step";
import { setValue } from "./fill-dom";
import { openFor } from "./menu-actions";
import { toast } from "./overlay";
import { pageUser } from "./page-user";

const asked = new WeakSet<HTMLInputElement>();
let suggestFor: HTMLInputElement | null = null;

export async function offerNextStep(): Promise<void> {
  const field = allInputs().find((i) => classOf(i) === "password" && !i.value && !asked.has(i) && isVisible(i));
  if (!field) return;
  asked.add(field);
  const res = await send<FillReply | null>({ type: "cs:nextStep", user: pageUser(field) || undefined }).catch(() => null);
  if (!res || field.value || !isVisible(field)) return;
  if (res.suggest) {
    if (deepActive() === field) void openFor(field, "login", true);
    else suggestFor = field; // opens when the person gets there (takeSuggestion)
    return;
  }
  if (!res.password) return;
  setValue(field, res.password);
  toast(t(res.codeCopied ? "toastPasswordFilledCode" : "toastPasswordFilled"), field.getBoundingClientRect());
  if (res.id) await afterPasswordFill(res.id);
}

/** The field the page's account was offered for got focus: its dropdown opens once, still empty only. */
export function takeSuggestion(el: HTMLInputElement): boolean {
  if (el !== suggestFor || el.value) return false;
  suggestFor = null;
  return true;
}
