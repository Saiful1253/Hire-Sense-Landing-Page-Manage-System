import type { IncomingMessage, ServerResponse } from "node:http";
import bcrypt from "bcryptjs";
import { ensureDatabaseInitialized, pool } from "../db.js";
import { getSessionFromReq, readJsonBody, sendJson } from "../http.js";
import { SESSION_COOKIE_NAME, serializeCookie, signAdminToken } from "../auth.js";

const isProd = process.env.NODE_ENV === "production";

export async function handleAuthLogin(req: IncomingMessage, res: ServerResponse) {
  try {
    const body = await readJsonBody<{ email?: string; password?: string }>(req);
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!email || !password) return sendJson(res, 400, { error: "Email and password are required." });

    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "SELECT id, email, password_hash, name, role FROM admins WHERE LOWER(email) = $1 LIMIT 1",
      [email]
    );
    if (rows.length === 0) return sendJson(res, 401, { error: "Invalid email or password." });

    const admin = rows[0];
    const ok = await bcrypt.compare(password, admin.password_hash);
    if (!ok) return sendJson(res, 401, { error: "Invalid email or password." });

    const token = await signAdminToken({ id: admin.id, email: admin.email, name: admin.name, role: admin.role });
    const cookie = serializeCookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "Lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return sendJson(res, 200, { admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } }, { "Set-Cookie": cookie });
  } catch (err) {
    console.error("Login error:", err);
    return sendJson(res, 500, { error: "Database connection failed. Check PostgreSQL configuration." });
  }
}

export async function handleAuthLogout(_req: IncomingMessage, res: ServerResponse) {
  const cookie = serializeCookie(SESSION_COOKIE_NAME, "", { httpOnly: true, sameSite: "Lax", secure: isProd, path: "/", maxAge: 0 });
  return sendJson(res, 200, { ok: true }, { "Set-Cookie": cookie });
}

export async function handleAuthMe(req: IncomingMessage, res: ServerResponse) {
  const session = await getSessionFromReq(req);
  if (!session) return sendJson(res, 401, { error: "Unauthorized" });
  return sendJson(res, 200, { admin: session });
}

