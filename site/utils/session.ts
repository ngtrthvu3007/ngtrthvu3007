import { createHmac, timingSafeEqual } from "node:crypto";
import { sessionSeconds } from "@/constants/session";

export function sign(text: string, secret: string) {
  return createHmac("sha256", secret).update(text).digest("base64url");
}

export function isSameText(first: string, second: string) {
  const left = Buffer.from(first);
  const right = Buffer.from(second);

  return left.length === right.length && timingSafeEqual(left, right);
}

export function createSession(userId: number, secret: string, now = Date.now()) {
  const expires = now + sessionSeconds * 1000;
  const text = `${userId}.${expires}`;
  const signature = sign(text, secret);

  return `${text}.${signature}`;
}

export function isSession(value: string, userId: number, secret: string, now = Date.now()) {
  const [id = "", expires = "", signature = ""] = value.split(".");

  const isSigned = isSameText(signature, sign(`${id}.${expires}`, secret));
  const isUser = id === String(userId);
  const isFresh = Number(expires) > now;

  return isSigned && isUser && isFresh;
}
