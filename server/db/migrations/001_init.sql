-- Startup Validator — simplified schema
-- Plain SQL, no ORM. Run via: npm run db:migrate

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- VALIDATIONS
CREATE TABLE IF NOT EXISTS validations (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_text         TEXT NOT NULL,
  target_market     TEXT,
  status            TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','researching','synthesizing','completed','failed')),
  error_message     TEXT,
  overall_score     SMALLINT CHECK (overall_score BETWEEN 0 AND 100),
  verdict           TEXT CHECK (verdict IN ('GO','CONDITIONAL_GO','NO_GO')),
  verdict_summary   TEXT,
  market_result     JSONB,
  competition_result JSONB,
  monetization_result JSONB,
  risk_result       JSONB,
  sources           JSONB DEFAULT '[]'::jsonb,
  share_slug        TEXT UNIQUE,
  is_public         BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at      TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_validations_user ON validations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_validations_share_slug ON validations(share_slug);

-- AGENT JOBS
CREATE TABLE IF NOT EXISTS agent_jobs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  validation_id   UUID NOT NULL REFERENCES validations(id) ON DELETE CASCADE,
  agent_type      TEXT NOT NULL CHECK (agent_type IN ('market','competition','monetization','risk')),
  status          TEXT NOT NULL DEFAULT 'queued'
                    CHECK (status IN ('queued','running','completed','failed')),
  error_message   TEXT,
  started_at      TIMESTAMPTZ,
  finished_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_agent_jobs_validation ON agent_jobs(validation_id);

-- IDEA BATTLES
CREATE TABLE IF NOT EXISTS battles (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  validation_a_id     UUID NOT NULL REFERENCES validations(id) ON DELETE CASCADE,
  validation_b_id     UUID NOT NULL REFERENCES validations(id) ON DELETE CASCADE,
  status              TEXT NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','running','completed','failed')),
  winner_validation_id UUID REFERENCES validations(id),
  reasoning           TEXT,
  comparison          JSONB,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at        TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_battles_user ON battles(user_id, created_at DESC);
