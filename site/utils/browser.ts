import type { MouseEvent } from "react";
import { adminPath } from "@/constants/adminPath";

// Only for the admin: whatever imports this file also carries the address of the admin, which visitors must not get

export async function readSvgCode(file: string) {
  const response = await fetch(file);

  if (!response.ok) throw new Error(`${file}: ${response.status}`);

  return response.text();
}

// The clipboard gets the promise, not the result: Safari only allows a copy that starts inside the click
export function copySvgCode(file: string) {
  const code = new ClipboardItem({ "text/plain": readSvgCode(file) });

  return navigator.clipboard.write([code]);
}

// The part of the admin that changes with the address
export const screenId = "screen";

// Next follows the address without asking the server, so edits that are not saved yet survive
export function openScreen(href: string) {
  history.pushState(null, "", href);
  scrollTo(0, 0);
}

export function followLink(event: MouseEvent, href: string) {
  // The browser opens these in a new tab or window
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;

  event.preventDefault();
  openScreen(href);

  // The link can be gone with its screen, and the keyboard goes on from here
  document.getElementById(screenId)?.focus({ preventScroll: true });
}

export async function readAdminData<Data>(address: string): Promise<Data> {
  const response = await fetch(address);

  if (response.status === 401) {
    location.assign(`${adminPath}login/`);
  }

  if (!response.ok) throw new Error(`${address}: ${response.status}`);

  return response.json();
}
