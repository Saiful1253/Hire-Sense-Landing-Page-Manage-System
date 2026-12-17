import type { IncomingMessage, ServerResponse } from "node:http";
import { ensureDatabaseInitialized, pool } from "../db.js";
import { sendJson } from "../http.js";

// Public: only published sections, no auth
export async function handlePublicSectionsGet(_req: IncomingMessage, res: ServerResponse) {
  try {
    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "SELECT section_key, title, subtitle, content, is_published, updated_at FROM landing_sections WHERE is_published = TRUE ORDER BY id ASC"
    );
    return sendJson(res, 200, { sections: rows });
  } catch (err) {
    console.error("GET /api/public/sections error:", err);
    return sendJson(res, 500, { error: "Failed to fetch landing page sections." });
  }
}
