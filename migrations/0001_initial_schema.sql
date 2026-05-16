-- Migration 0001: Initial schema
-- Creates the core tables for Vaultgift

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Users ─────────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_hash    TEXT NOT NULL UNIQUE,   -- SHA-256 of E.164 phone number
  display_name  TEXT,
  stellar_address TEXT,                 -- optional linked Stellar public key
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_phone_hash ON users (phone_hash);

-- ── Gifts ─────────────────────────────────────────────────────────────────────
CREATE TYPE gift_status AS ENUM (
  'pending_payment',   -- Paystack payment initiated
  'funded',            -- NGN received, USDC locked in escrow
  'unlocked',          -- Unlock date reached, ready to claim
  'claimed',           -- Recipient has claimed
  'refunded',          -- Sender cancelled before unlock
  'expired'            -- Unclaimed after expiry window
);

CREATE TABLE gifts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id           UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  recipient_phone_hash TEXT NOT NULL,              -- hashed recipient phone
  amount_ngn          NUMERIC(18, 2) NOT NULL,     -- NGN amount paid
  amount_usdc         NUMERIC(18, 7),              -- USDC locked in escrow
  message             TEXT,                        -- optional gift message
  unlock_at           TIMESTAMPTZ NOT NULL,        -- when gift becomes claimable
  expires_at          TIMESTAMPTZ NOT NULL,        -- auto-refund after this
  status              gift_status NOT NULL DEFAULT 'pending_payment',
  -- Stellar / Soroban
  escrow_contract_id  TEXT,                        -- Soroban contract address
  stellar_tx_hash     TEXT,                        -- funding tx hash
  claim_tx_hash       TEXT,                        -- claim tx hash
  -- Paystack
  paystack_reference  TEXT UNIQUE,
  paystack_tx_id      TEXT,
  -- Metadata
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_gifts_sender_id       ON gifts (sender_id);
CREATE INDEX idx_gifts_recipient_phone ON gifts (recipient_phone_hash);
CREATE INDEX idx_gifts_status          ON gifts (status);
CREATE INDEX idx_gifts_unlock_at       ON gifts (unlock_at) WHERE status = 'funded';

-- ── OTP Sessions ──────────────────────────────────────────────────────────────
CREATE TABLE otp_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_hash  TEXT NOT NULL,
  code_hash   TEXT NOT NULL,   -- bcrypt hash of 6-digit OTP
  attempts    INT NOT NULL DEFAULT 0,
  expires_at  TIMESTAMPTZ NOT NULL,
  used        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_otp_phone_hash ON otp_sessions (phone_hash, expires_at);

-- ── Auto-update updated_at ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_gifts_updated_at
  BEFORE UPDATE ON gifts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
