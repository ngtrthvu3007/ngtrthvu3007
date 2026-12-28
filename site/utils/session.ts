import { createHmac, timingSafeEqual } from "node:crypto";
import { sessionSeconds } from "@/constants/session";

const sign = (text: string, secret: string) => createHmac("sha256", secret).update(text).digest("base64url");

export const isSameText = (first: string, second: string) => {
  const [left, right] = [Buffer.from(first), Buffer.from(second)];
  return left.length === right.length && timingSafeEqual(left, right);
};

export const createSession = (userId: number, secret: string, now = Date.now()) => {
  const text = `${userId}.${now + sessionSeconds * 1000}`;
  return `${text}.${sign(text, secret)}`;
};

export const isSession = (value: string, userId: number, secret: string, now = Date.now()) => {
  const [id = "", expires = "", signature = ""] = value.split(".");
  return isSameText(signature, sign(`${id}.${expires}`, secret)) && id === String(userId) && Number(expires) > now;
};
