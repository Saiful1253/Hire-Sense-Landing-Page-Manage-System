-- Hire Sense Landing Page Management System - PostgreSQL Schema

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

-- Seed default landing page sections
INSERT INTO landing_sections (section_key, title, subtitle, content, is_published)
VALUES
  (
    'hero',
    'Hire Smarter, Faster with Hire Sense',
    'AI-powered applicant tracking, automated screening, and collaborative hiring built for modern teams.',
    '{"badge":"New: AI Interview Copilot","ctaPrimary":"Start Free Trial","ctaSecondary":"Book a Demo","stats":[{"label":"Faster Hiring","value":"3.4x"},{"label":"Teams Trust Us","value":"1,200+"},{"label":"Time Saved","value":"18 hrs/wk"}]}'::jsonb,
    TRUE
  ),
  (
    'features',
    'Everything You Need to Scale Your Team',
    'Streamline every stage from job posting to signed offer.',
    '{"items":[{"title":"AI Resume Screening","description":"Automatically rank candidates against role requirements in seconds.","icon":"Sparkles"},{"title":"Collaborative Scorecards","description":"Structured interview feedback that keeps hiring managers aligned.","icon":"Users"},{"title":"Automated Scheduling","description":"Eliminate back-and-forth emails with instant calendar sync.","icon":"Calendar"}]}'::jsonb,
    TRUE
  ),
  (
    'pricing',
    'Simple, Transparent Pricing',
    'Start free and upgrade as your hiring grows.',
    '{"plans":[{"name":"Starter","price":"$0","period":"/month","description":"For small teams hiring occasionally","features":["Up to 3 active jobs","Basic candidate pipeline","Email support"],"highlighted":false},{"name":"Growth","price":"$79","period":"/month","description":"For growing companies hiring regularly","features":["Unlimited active jobs","AI resume screening","Custom scorecards","Priority support"],"highlighted":true},{"name":"Enterprise","price":"Custom","period":"","description":"For large organizations with custom needs","features":["SSO & SAML","Dedicated account manager","Custom SLA & API access"],"highlighted":false}]}'::jsonb,
    TRUE
  ),
  (
    'testimonials',
    'Loved by Talent Teams Worldwide',
    'See how fast-growing companies hire with Hire Sense.',
    '{"items":[{"quote":"Hire Sense cut our time-to-hire in half within the first month.","author":"Nadia Rahman","role":"Head of People, FinPulse"},{"quote":"The AI screening is remarkably accurate and saves our recruiters hours every day.","author":"Tariq Hasan","role":"CTO, CloudCraft"}]}'::jsonb,
    TRUE
  ),
  (
    'footer',
    'Hire Sense',
    'Modern recruiting software for high-performing teams.',
    '{"copyright":"© 2026 Hire Sense Inc. All rights reserved.","contactEmail":"hello@hiresense.io","social":{"twitter":"https://twitter.com/hiresense","linkedin":"https://linkedin.com/company/hiresense"}}'::jsonb,
    TRUE
  )
ON CONFLICT (section_key) DO NOTHING;
