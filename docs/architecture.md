# Architecture

## Overview

Vaultgift is a Next.js 14 full-stack application. All server logic lives in API Route Handlers and server services. The Soroban escrow contract is deployed separately and interacted with via the Stellar SDK.

## Data Flow

### Sending a Gift

```
Sender fills form
  → POST /api/gifts
    → createGift() validates input, inserts DB record, calls Paystack initializeTransaction
    → Returns Paystack checkout URL
  → Sender completes NGN payment on Paystack
  → Paystack redirects to GET /api/payments/callback
    → verifyTransaction() confirms payment
    → updateGiftStatus(id, 'funded')
  → (async) Platform converts NGN → USDC and calls escrow.fund() on Soroban
```

### Unlocking

```
Cron job (every 5 min) → POST /api/cron/unlock
  → processUnlocks(): UPDATE gifts SET status='unlocked' WHERE unlock_at <= NOW()
  → processExpirations(): UPDATE gifts SET status='expired' WHERE expires_at <= NOW()
```

### Claiming a Gift

```
Recipient opens /claim/[token]
  → POST /api/gifts/claim { claimToken, recipientStellarAddress }
    → getGiftByClaimToken() looks up gift
    → claimGift() calls escrow.claim() on Soroban via platform keypair
    → updateGiftStatus(id, 'claimed', { claimTxHash })
    → USDC transferred to recipient's Stellar address
```

## Database Schema

```
users
  id, phone_hash, display_name, stellar_address, created_at, updated_at

gifts
  id, sender_id → users, recipient_phone_hash, amount_ngn, amount_usdc,
  message, unlock_at, expires_at, status, escrow_contract_id,
  stellar_tx_hash, claim_tx_hash, paystack_reference, paystack_tx_id,
  claim_token, claim_token_expires_at, created_at, updated_at

otp_sessions
  id, phone_hash, code_hash, attempts, expires_at, used, created_at

user_devices
  id, user_id → users, device_hash, last_seen, created_at

notifications
  id, user_id, gift_id, channel, event, payload, sent_at, error, created_at
```

## Soroban Escrow Contract

The contract (`contracts/escrow/src/lib.rs`) stores:

| Key | Type | Description |
|-----|------|-------------|
| `Sender` | Address | Gift sender |
| `Recipient` | Address | Gift recipient |
| `Token` | Address | USDC contract |
| `Amount` | i128 | USDC in stroops |
| `UnlockTime` | u64 | Unix timestamp |
| `Funded` | bool | Has been funded |
| `Claimed` | bool | Has been claimed |
| `Refunded` | bool | Has been refunded |

**Entry points:** `initialize`, `fund`, `claim`, `refund`

**Events emitted:** `funded`, `claimed`, `refunded`

## Security Considerations

- Phone numbers are stored as SHA-256 hashes — never in plaintext.
- OTP codes are bcrypt-hashed before storage.
- Claim tokens are 32-byte cryptographically random hex strings.
- The platform secret key is server-side only and never exposed to the client.
- Paystack webhooks are verified via HMAC-SHA512.
- All API inputs are validated with Zod before processing.
- SQL queries use parameterized statements throughout.

## Environment Variables

See [.env.example](../.env.example) for the full reference with descriptions.

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `REDIS_URL` | ✅ | Redis connection string |
| `NEXTAUTH_SECRET` | ✅ | JWT signing secret (≥32 chars) |
| `STELLAR_PLATFORM_SECRET_KEY` | ✅ | Platform Stellar keypair secret |
| `NEXT_PUBLIC_ESCROW_CONTRACT_ID` | ✅ | Deployed Soroban contract ID |
| `PAYSTACK_SECRET_KEY` | ✅ | Paystack server-side key |
| `TERMII_API_KEY` | ✅ | Termii SMS API key |
| `CRON_SECRET` | ✅ | Cron endpoint auth secret |
