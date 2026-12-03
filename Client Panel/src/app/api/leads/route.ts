import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const company = body?.company ? String(body.company).trim() : null;
    const message = body?.message ? String(body.message).trim() : null;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const { rows } = await pool.query(
      `INSERT INTO landing_leads (name, email, company, message, status)
       VALUES ($1, $2, $3, $4, 'new')
       RETURNING id, name, email, company, status, created_at`,
      [name, email, company, message]
    );

    return NextResponse.json({ lead: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json(
      { error: "Failed to submit request." },
      { status: 500 }
    );
  }
}
