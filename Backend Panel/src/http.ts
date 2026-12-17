import type { IncomingMessage, ServerResponse } from "node:http";
import { parseCookies, SESSION_COOKIE_NAME, verifyAdminToken, type AdminSessionPayload } from "./auth.js";

export type JsonValue = unknown;

export function setCors(res: ServerResponse, req: IncomingMessage) {
  const origin = req.headers.origin ?? "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

export function sendJson(res: ServerResponse, status: number, data: JsonValue, extraHeaders: Record<string, string | string[]> = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

export async function readJsonBody<T = any>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}

export async function getSessionFromReq(req: IncomingMessage): Promise<AdminSessionPayload | null> {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  return verifyAdminToken(token);
}

export function getPath(req: IncomingMessage): string {
  const host = req.headers.host ?? "localhost";
  return new URL(req.url ?? "/", `http://${host}`).pathname;
}
