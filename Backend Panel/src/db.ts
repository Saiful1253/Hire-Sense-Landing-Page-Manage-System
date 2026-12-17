import { Pool } from "pg";
import bcrypt from "bcryptjs";

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/hire_sense",
});

let dbInitialized = false;

export async function ensureDatabaseInitialized(): Promise<void> {
  if (dbInitialized) return;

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

    const { rows: adminRows } = await client.query<{ count: number }>(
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

    // Seed default landing sections (idempotent). Keeps admin-editable content/style in DB.
    const defaults: Array<{ key: string; title: string; subtitle: string | null; content: unknown }> = [
      {
        key: "theme",
        title: "Site Theme",
        subtitle: "Global colors and style tokens for the client landing page.",
        content: {
          primaryColor: "#4f46e5",
          accentColor: "#7c3aed",
          backgroundColor: "#eef2ff",
          surfaceColor: "#ffffff",
          textColor: "#0f172a",
          mutedTextColor: "#64748b",
          navTextColor: "#334155",
          heroGradientFrom: "#eef2ff",
          heroGradientTo: "#e0e7ff",
          buttonRadius: "9999px",
          cardRadius: "16px",
          fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        },
      },
      {
        key: "hero",
        title: "Find the right talent, faster.",
        subtitle: "HireSense helps you attract, screen, and hire top candidates with an intelligent ATS that saves time and removes guesswork.",
        content: {
          badge: "Trusted by 500+ hiring teams worldwide",
          ctaPrimary: "Get Started Free",
          ctaSecondary: "Book a Demo",
          ctaPrimaryHref: "#pricing",
          ctaSecondaryHref: "#contact",
          heroImageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80",
          stats: [
            { label: "Faster Hiring", value: "10x" },
            { label: "Qualified Candidates", value: "95%" },
            { label: "Platform Uptime", value: "99%" },
          ],
        },
      },
      {
        key: "features",
        title: "Everything you need to hire smarter",
        subtitle: "Powerful features that streamline your entire hiring workflow from job posting to offer letter.",
        content: {
          items: [
            { title: "AI-Powered Screening", description: "Automatically rank and shortlist candidates based on skills, experience, and fit.", icon: "Brain" },
            { title: "Smart Job Posting", description: "Create and distribute job listings across multiple platforms in one click.", icon: "Briefcase" },
            { title: "Team Collaboration", description: "Share feedback, score candidates, and make hiring decisions together.", icon: "Users" },
            { title: "Analytics Dashboard", description: "Track your hiring pipeline with real-time insights and reporting.", icon: "BarChart3" },
          ],
        },
      },
      {
        key: "pricing",
        title: "Simple, transparent pricing",
        subtitle: "Choose the plan that fits your hiring needs. No hidden fees.",
        content: {
          plans: [
            { name: "Starter", monthlyPrice: 29, yearlyPrice: 23, description: "For small teams getting started", features: ["Up to 3 active jobs", "Basic AI screening", "Email support", "Candidate pipeline"], highlighted: false, cta: "Get Started" },
            { name: "Professional", monthlyPrice: 79, yearlyPrice: 63, description: "For growing companies", features: ["Unlimited active jobs", "Advanced AI screening", "Team collaboration", "Analytics dashboard", "Priority support"], highlighted: true, cta: "Get Started" },
            { name: "Enterprise", monthlyPrice: 199, yearlyPrice: 159, description: "For large organizations", features: ["Everything in Professional", "Custom integrations", "Dedicated account manager", "SSO & advanced security", "SLA guarantee"], highlighted: false, cta: "Contact Sales" },
          ],
        },
      },
      {
        key: "testimonials",
        title: "Loved by hiring teams everywhere",
        subtitle: "See what our customers say about HireSense.",
        content: {
          items: [
            { quote: "HireSense cut our time-to-hire in half. The AI screening is incredibly accurate.", author: "Nadia Rahman", role: "Head of People, FinPulse", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80" },
            { quote: "The best ATS we've used. Simple, fast, and our whole team adopted it in a day.", author: "Tariq Hasan", role: "CTO, CloudCraft", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80" },
            { quote: "From posting jobs to sending offers, everything is in one place. A game changer.", author: "Sarah Chen", role: "Talent Lead, NovaTech", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80" },
          ],
        },
      },
      {
        key: "faq",
        title: "Frequently asked questions",
        subtitle: "Everything you need to know about HireSense.",
        content: {
          items: [
            { q: "How does AI screening work?", a: "HireSense analyzes resumes against your job requirements and ranks candidates by fit, saving your team hours of manual review." },
            { q: "Can I integrate with my existing tools?", a: "Yes. HireSense supports integrations with popular HR tools, calendars, and communication platforms." },
            { q: "Is there a free trial?", a: "Yes, you can start with a free trial and explore all core features before choosing a plan." },
            { q: "Is my data secure?", a: "We use industry-standard encryption and secure infrastructure to protect your data." },
          ],
        },
      },
      {
        key: "contact",
        title: "Get in touch",
        subtitle: "Have questions? We'd love to hear from you.",
        content: {
          email: "hello@hiresense.io",
          phone: "+1 (555) 123-4567",
          address: "San Francisco, CA",
          cta: "Send Message",
        },
      },
      {
        key: "footer",
        title: "HireSense",
        subtitle: "Modern recruiting software for high-performing teams.",
        content: {
          copyright: "© 2026 HireSense. All rights reserved.",
          tagline: "Hire smarter, grow faster.",
          social: { twitter: "https://twitter.com/hiresense", linkedin: "https://linkedin.com/company/hiresense" },
        },
      },
    ];

    for (const s of defaults) {
      await client.query(
        `INSERT INTO landing_sections (section_key, title, subtitle, content, is_published)
         VALUES ($1, $2, $3, $4::jsonb, TRUE)
         ON CONFLICT (section_key) DO NOTHING`,
        [s.key, s.title, s.subtitle, JSON.stringify(s.content)]
      );
    }

    dbInitialized = true;
  } finally {
    client.release();
  }
}
