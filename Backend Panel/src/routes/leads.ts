import type { IncomingMessage, ServerResponse } from "node:http";
import { ensureDatabaseInitialized, pool } from "../db.js";
import { getSessionFromReq, readJsonBody, sendJson } from "../http.js";

const ALLOWED = ["new", "contacted", "qualified", "archived"] as const;

export async function handleLeadsGet(req: IncomingMessage, res: ServerResponse) {
  const session = await getSessionFromReq(req);
  if (!session) return sendJson(res, 401, { error: "Unauthorized" });
  try {
    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "SELECT id, name, email, company, message, status, created_at FROM landing_leads ORDER BY created_at DESC LIMIT 100"
    );
    return sendJson(res, 200, { leads: rows });
  } catch (err) {
    console.error("GET /api/leads error:", err);
    return sendJson(res, 500, { error: "Failed to fetch leads." });
  }
}

export async function handleLeadsPost(req: IncomingMessage, res: ServerResponse) {
  try {
    const body = await readJsonBody<any>(req);
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const company = body?.company ? String(body.company).trim() : null;
    const message = body?.message ? String(body.message).trim() : null;
    if (!name || !email) return sendJson(res, 400, { error: "Name and email are required." });

    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      `INSERT INTO landing_leads (name, email, company, message, status)
       VALUES ($1, $2, $3, $4, 'new')
       RETURNING id, name, email, company, status, created_at`,
      [name, email, company, message]
    );
    return sendJson(res, 201, { lead: rows[0] });
  } catch (err) {
    console.error("POST /api/leads error:", err);
    return sendJson(res, 500, { error: "Failed to submit request." });
  }
}

export async function handleLeadsPatch(req: IncomingMessage, res: ServerResponse) {
  const session = await getSessionFromReq(req);
  if (!session) return sendJson(res, 401, { error: "Unauthorized" });
  try {
    const body = await readJsonBody<any>(req);
    const id = Number(body?.id);
    const status = String(body?.status ?? "").trim();
    if (!id || !ALLOWED.includes(status as any)) {
      return sendJson(res, 400, { error: "Valid id and status are required." });
    }
    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "UPDATE landing_leads SET status = $1 WHERE id = $2 RETURNING id, name, email, company, message, status, created_at",
      [status, id]
    );
    if (rows.length === 0) return sendJson(res, 404, { error: "Lead not found." });
    return sendJson(res, 200, { lead: rows[0] });
  } catch (err) {
    console.error("PATCH /api/leads error:", err);
    return sendJson(res, 500, { error: "Failed to update lead." });
  }
}

