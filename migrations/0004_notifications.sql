-- Migration 0004: Notification log

CREATE TYPE notification_channel AS ENUM ('sms', 'in_app');
CREATE TYPE notification_event AS ENUM (
  'gift_created',
  'gift_funded',
  'gift_unlocked',
  'gift_claimed',
  'gift_refunded',
  'otp_sent'
);

CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  gift_id     UUID REFERENCES gifts(id) ON DELETE SET NULL,
  channel     notification_channel NOT NULL,
  event       notification_event NOT NULL,
  payload     JSONB,
  sent_at     TIMESTAMPTZ,
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications (user_id);
CREATE INDEX idx_notifications_gift_id ON notifications (gift_id);
