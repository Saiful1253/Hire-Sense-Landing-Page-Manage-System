import type { IncomingMessage, ServerResponse } from "node:http";
import { ensureDatabaseInitialized, pool } from "../db.js";
import { getSessionFromReq, readJsonBody, sendJson } from "../http.js";

export async function handleSectionsGet(req: IncomingMessage, res: ServerResponse) {
  const session = await getSessionFromReq(req);
  if (!session) return sendJson(res, 401, { error: "Unauthorized" });
  try {
    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "SELECT id, section_key, title, subtitle, content, is_published, updated_at FROM landing_sections ORDER BY id ASC"
    );
    return sendJson(res, 200, { sections: rows });
  } catch (err) {
    console.error("GET /api/sections error:", err);
    return sendJson(res, 500, { error: "Failed to fetch landing page sections." });
  }
}

export async function handleSectionsPut(req: IncomingMessage, res: ServerResponse) {
  const session = await getSessionFromReq(req);
  if (!session) return sendJson(res, 401, { error: "Unauthorized" });
  try {
    const body = await readJsonBody<any>(req);
    const sectionKey = String(body?.section_key ?? "").trim();
    const title = String(body?.title ?? "").trim();
    const subtitle = body?.subtitle !== undefined ? String(body.subtitle) : null;
    const content = body?.content ?? {};
    const isPublished = typeof body?.is_published === "boolean" ? body.is_published : true;
    if (!sectionKey || !title) return sendJson(res, 400, { error: "section_key and title are required." });

    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      `UPDATE landing_sections
       SET title = $1, subtitle = $2, content = $3::jsonb, is_published = $4, updated_at = NOW(), updated_by = $5
       WHERE section_key = $6
       RETURNING id, section_key, title, subtitle, content, is_published, updated_at`,
      [title, subtitle, JSON.stringify(content), isPublished, session.id, sectionKey]
    );
    if (rows.length === 0) return sendJson(res, 404, { error: "Section not found." });
    return sendJson(res, 200, { section: rows[0] });
  } catch (err) {
    console.error("PUT /api/sections error:", err);
    return sendJson(res, 500, { error: "Failed to update section." });
  }
}

