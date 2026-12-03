import { NextResponse } from "next/server";
import { ensureDatabaseInitialized, pool } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "SELECT id, section_key, title, subtitle, content, is_published, updated_at FROM landing_sections ORDER BY id ASC"
    );

    return NextResponse.json({ sections: rows });
  } catch (error) {
    console.error("GET /api/sections error:", error);
    return NextResponse.json(
      { error: "Failed to fetch landing page sections." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const sectionKey = String(body?.section_key ?? "").trim();
    const title = String(body?.title ?? "").trim();
    const subtitle = body?.subtitle !== undefined ? String(body.subtitle) : null;
    const content = body?.content ?? {};
    const isPublished =
      typeof body?.is_published === "boolean" ? body.is_published : true;

    if (!sectionKey || !title) {
      return NextResponse.json(
        { error: "section_key and title are required." },
        { status: 400 }
      );
    }

    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      `UPDATE landing_sections
       SET title = $1,
           subtitle = $2,
           content = $3::jsonb,
           is_published = $4,
           updated_at = NOW(),
           updated_by = $5
       WHERE section_key = $6
       RETURNING id, section_key, title, subtitle, content, is_published, updated_at`,
      [title, subtitle, JSON.stringify(content), isPublished, session.id, sectionKey]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Section not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ section: rows[0] });
  } catch (error) {
    console.error("PUT /api/sections error:", error);
    return NextResponse.json(
      { error: "Failed to update section." },
      { status: 500 }
    );
  }
}
