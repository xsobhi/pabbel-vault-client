/**
 * The account a sign-in page already names. Google, Microsoft, Apple and many
 * banks ask for the email on one page and the password on the next, where the
 * email is only shown - and usually kept in a hidden field for password
 * managers. Knowing it puts the right login first, or fills it (next-step.ts).
 *
 * In order: a username field with a value (hidden ones included) around the
 * password field, then anywhere on the page; an element that carries the
 * identifier; the one email address written on the page. Two different
 * addresses on the page mean we do not know.
 */
import { allInputs } from "./fields";

const EMAIL = /^[^\s@<>()"',;:]{1,64}@[^\s@<>()"',;:]+\.[a-z]{2,24}$/i;
const NAMED = /^(identifier|username|user_?name|login|email|e-?mail|hiddenEmail|loginfmt|userid|user_?id|account)$/i;
const TEXT_SCAN_LIMIT = 3000;

function usernameInput(i: HTMLInputElement): boolean {
  if (i.type === "password" || i.type === "checkbox" || i.type === "radio" || !i.value.trim()) return false;
  const ac = (i.getAttribute("autocomplete") ?? "").toLowerCase();
  if (ac.split(/\s+/).includes("username")) return true;
  if (i.type === "hidden") return NAMED.test(i.name) && EMAIL.test(i.value.trim());
  return i.type === "email" || NAMED.test(i.name) || NAMED.test(i.id);
}

function fromInputs(near: HTMLInputElement | null): string {
  const scoped = near?.form ? Array.from(near.form.elements).filter((e): e is HTMLInputElement => e instanceof HTMLInputElement) : [];
  for (const list of [scoped, allInputs()]) {
    const hit = list.find(usernameInput);
    if (hit) return hit.value.trim();
  }
  return "";
}

function fromMarkers(): string {
  const el = document.querySelector<HTMLElement>("[data-email], [data-identifier], [data-profile-identifier], #profileIdentifier, #displayName");
  const value = (el?.getAttribute("data-email") || el?.getAttribute("data-identifier") || el?.textContent || "").trim();
  return EMAIL.test(value) ? value : "";
}

function fromText(): string {
  const seen = new Set<string>();
  const walk = document.createTreeWalker(document.body ?? document.documentElement, NodeFilter.SHOW_TEXT);
  for (let n = 0, node = walk.nextNode(); node && n < TEXT_SCAN_LIMIT; n++, node = walk.nextNode()) {
    const text = (node.nodeValue ?? "").trim();
    if (text.length < 6 || text.length > 120 || !EMAIL.test(text)) continue;
    const parent = node.parentElement;
    if (parent && visibleText(parent)) seen.add(text.toLowerCase());
    if (seen.size > 1) return "";
  }
  return seen.size === 1 ? [...seen][0] : "";
}

/** isVisible is for fields (it refuses read-only ones); text only needs to be drawn. */
function visibleText(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1 || el.closest("[hidden], [aria-hidden='true']")) return false;
  const cs = getComputedStyle(el);
  return cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) >= 0.1;
}

/** The account this page names, or "" when it names none (or more than one). */
export function pageUser(near: HTMLInputElement | null = null): string {
  try {
    return fromInputs(near) || fromMarkers() || fromText();
  } catch {
    return "";
  }
}
