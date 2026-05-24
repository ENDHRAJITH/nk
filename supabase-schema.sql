-- ================================================
-- NKCOMMERCEBOOKS - Supabase SQL Schema
-- Run this in Supabase SQL Editor
-- ================================================

-- Table 1: Verification Tokens
-- Stores email, name, token, expiry, verified status
CREATE TABLE IF NOT EXISTS verification_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  token UUID NOT NULL UNIQUE,
  verified BOOLEAN DEFAULT FALSE,
  download_count INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  verified_at TIMESTAMPTZ,
  last_downloaded_at TIMESTAMPTZ
);

-- Index for fast token lookup
CREATE INDEX IF NOT EXISTS idx_verification_token ON verification_tokens(token);
CREATE INDEX IF NOT EXISTS idx_verification_email ON verification_tokens(email);

-- Table 2: Download Logs
-- Every download click is logged here
CREATE TABLE IF NOT EXISTS download_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  token UUID NOT NULL,
  downloaded_at TIMESTAMPTZ DEFAULT NOW(),
  ip TEXT
);

-- Index for fast queries
CREATE INDEX IF NOT EXISTS idx_download_email ON download_logs(email);
CREATE INDEX IF NOT EXISTS idx_download_at ON download_logs(downloaded_at DESC);

-- ================================================
-- Row Level Security (RLS) - Optional but recommended
-- Disable RLS for server-side access via anon key
-- Or use service_role key in production
-- ================================================

-- Disable RLS (since we're using server-side with anon key)
ALTER TABLE verification_tokens DISABLE ROW LEVEL SECURITY;
ALTER TABLE download_logs DISABLE ROW LEVEL SECURITY;

-- ================================================
-- To view data in Supabase dashboard:
-- Table Editor → verification_tokens / download_logs
-- ================================================
