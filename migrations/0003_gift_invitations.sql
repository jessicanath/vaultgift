-- Migration 0003: Gift invitation links
-- Allows sharing a claim link without exposing the recipient phone

ALTER TABLE gifts
  ADD COLUMN claim_token TEXT UNIQUE,
  ADD COLUMN claim_token_expires_at TIMESTAMPTZ;

-- Generate a secure claim token for each existing gift
UPDATE gifts SET claim_token = encode(gen_random_bytes(32), 'hex');

ALTER TABLE gifts ALTER COLUMN claim_token SET NOT NULL;

CREATE INDEX idx_gifts_claim_token ON gifts (claim_token);
