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
      "SELECT id, name, email, company, message, status, created_at FROM landing_leads ORDER BY created_at DESC LIMIT 100"
    );

    return NextResponse.json({ leads: rows });
  } catch (error) {
    console.error("GET /api/leads error:", error);
    return NextResponse.json(
      { error: "Failed to fetch leads." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const id = Number(body?.id);
    const status = String(body?.status ?? "").trim();

    if (!id || !["new", "contacted", "qualified", "archived"].includes(status)) {
      return NextResponse.json(
        { error: "Valid id and status are required." },
        { status: 400 }
      );
    }

    await ensureDatabaseInitialized();
    const { rows } = await pool.query(
      "UPDATE landing_leads SET status = $1 WHERE id = $2 RETURNING id, name, email, company, message, status, created_at",
      [status, id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    return NextResponse.json({ lead: rows[0] });
  } catch (error) {
    console.error("PATCH /api/leads error:", error);
    return NextResponse.json(
      { error: "Failed to update lead." },
      { status: 500 }
    );
  }
}
