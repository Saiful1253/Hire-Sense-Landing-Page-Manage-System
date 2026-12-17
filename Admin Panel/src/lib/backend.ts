export type AdminSessionPayload = {
  id: number;
  email: string;
  name: string;
  role: string;
};

export const SESSION_COOKIE_NAME = "hs_admin_session";

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

export async function backendFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    cache: "no-store",
  });
  return res;
}
