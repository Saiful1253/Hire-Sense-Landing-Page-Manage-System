import http from "node:http";
import { ensureDatabaseInitialized, pool } from "./db.js";
import { getPath, sendJson, setCors } from "./http.js";
import { handleAuthLogin, handleAuthLogout, handleAuthMe } from "./routes/auth.js";
import { handleSectionsGet, handleSectionsPut } from "./routes/sections.js";
import { handleLeadsGet, handleLeadsPatch, handleLeadsPost } from "./routes/leads.js";
import { handlePublicSectionsGet } from "./routes/public.js";

const PORT = Number(process.env.PORT ?? 4000);

const server = http.createServer(async (req, res) => {
  setCors(res, req);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  const path = getPath(req);
  const method = req.method ?? "GET";

  try {
    if (path === "/api/health" && method === "GET") {
      await ensureDatabaseInitialized();
      await pool.query("SELECT 1");
      return sendJson(res, 200, { status: "ok", database: "postgresql" });
    }

    if (path === "/api/auth/login" && method === "POST") return handleAuthLogin(req, res);
    if (path === "/api/auth/logout" && method === "POST") return handleAuthLogout(req, res);
    if (path === "/api/auth/me" && method === "GET") return handleAuthMe(req, res);

    if (path === "/api/sections" && method === "GET") return handleSectionsGet(req, res);
    if (path === "/api/sections" && method === "PUT") return handleSectionsPut(req, res);

    if (path === "/api/public/sections" && method === "GET") return handlePublicSectionsGet(req, res);

    if (path === "/api/leads" && method === "GET") return handleLeadsGet(req, res);
    if (path === "/api/leads" && method === "POST") return handleLeadsPost(req, res);
    if (path === "/api/leads" && method === "PATCH") return handleLeadsPatch(req, res);

    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    console.error("Server error:", err);
    return sendJson(res, 500, { error: "Internal server error" });
  }
});

server.listen(PORT, () => {
  console.log(`HireSense Backend (TS) running on http://localhost:${PORT}`);
});
