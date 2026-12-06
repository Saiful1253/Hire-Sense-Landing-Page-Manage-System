const http = require("http");
const { pool } = require("./db");

const PORT = process.env.PORT || 4000;

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 204, {});
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  try {
    if (url.pathname === "/api/health" && req.method === "GET") {
      await pool.query("SELECT 1");
      return sendJson(res, 200, { status: "ok", database: "postgresql" });
    }

    if (url.pathname === "/api/sections" && req.method === "GET") {
      const { rows } = await pool.query(
        "SELECT id, section_key, title, subtitle, content, is_published, updated_at FROM landing_sections ORDER BY id ASC"
      );
      return sendJson(res, 200, { sections: rows });
    }

    if (url.pathname === "/api/leads" && req.method === "GET") {
      const { rows } = await pool.query(
        "SELECT id, name, email, company, message, status, created_at FROM landing_leads ORDER BY created_at DESC LIMIT 100"
      );
      return sendJson(res, 200, { leads: rows });
    }

    if (url.pathname === "/api/leads" && req.method === "POST") {
      const body = await parseBody(req);
      if (!body.name || !body.email) {
        return sendJson(res, 400, { error: "Name and email are required." });
      }
      const { rows } = await pool.query(
        "INSERT INTO landing_leads (name, email, company, message, status) VALUES ($1, $2, $3, $4, 'new') RETURNING *",
        [body.name, body.email, body.company || null, body.message || null]
      );
      return sendJson(res, 201, { lead: rows[0] });
    }

    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    console.error("Server error:", err);
    return sendJson(res, 500, { error: "Internal server error" });
  }
});

server.listen(PORT, () => {
  console.log(`HireSense Backend running on http://localhost:${PORT}`);
});
