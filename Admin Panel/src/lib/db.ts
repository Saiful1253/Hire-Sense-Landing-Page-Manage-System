import { Pool } from "pg";
import bcrypt from "bcryptjs";

const globalForPg = globalThis as unknown as {
  pgPool: Pool | undefined;
  dbInitialized: boolean | undefined;
};

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/hire_sense",
  });

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export async function ensureDatabaseInitialized(): Promise<void> {
  if (globalForPg.dbInitialized) return;

  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name VARCHAR(120) NOT NULL DEFAULT 'Admin',
        role VARCHAR(50) NOT NULL DEFAULT 'super_admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS landing_sections (
        id SERIAL PRIMARY KEY,
        section_key VARCHAR(64) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        subtitle TEXT,
        content JSONB NOT NULL DEFAULT '{}'::jsonb,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_by INTEGER REFERENCES admins(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS landing_leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(255) NOT NULL,
        company VARCHAR(160),
        message TEXT,
        status VARCHAR(32) NOT NULL DEFAULT 'new',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Seed default admin if none exists
    const { rows: adminRows } = await client.query(
      "SELECT COUNT(*)::int AS count FROM admins"
    );
    if (adminRows[0].count === 0) {
      const email = process.env.ADMIN_EMAIL ?? "admin@hiresense.io";
      const password = process.env.ADMIN_PASSWORD ?? "Admin@123";
      const hash = await bcrypt.hash(password, 10);
      await client.query(
        "INSERT INTO admins (email, password_hash, name, role) VALUES ($1, $2, $3, $4)",
        [email, hash, "Hire Sense Admin", "super_admin"]
      );
    }

    globalForPg.dbInitialized = true;
  } finally {
    client.release();
  }
}
